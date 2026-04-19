import { type User, type InsertUser, type Batch, type TemperatureLog } from "@shared/schema";
import { randomUUID, createHash } from "crypto";
import { db } from "./db";
import { batches, temperatureLogs } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createBatch(data: { id: string; productionDate: string; expirationDate: string; initialTemperature: number }): Promise<Batch>;
  addTemperature(batchId: string, temperature: number): Promise<{ log: TemperatureLog; batch: Batch }>;
  getBatch(id: string): Promise<{ batch: Batch; temperatureLogs: TemperatureLog[] } | null>;
  getAllBatches(): Promise<{ batch: Batch; temperatureLogs: TemperatureLog[] }[]>;
}

function computeBlockHash(index: number, previousHash: string, data: string, timestamp: string): string {
  const content = `${index}${previousHash}${data}${timestamp}`;
  return createHash("sha256").update(content).digest("hex");
}

export class DatabaseStorage implements IStorage {
  private users: Map<string, User> = new Map();

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((u) => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createBatch(data: { id: string; productionDate: string; expirationDate: string; initialTemperature: number }): Promise<Batch> {
    const { id, productionDate, expirationDate, initialTemperature } = data;

    const existing = await db.select().from(batches).where(eq(batches.id, id));
    if (existing.length > 0) throw new Error(`Batch ${id} already exists`);

    const now = new Date();
    const isCompliant = initialTemperature <= 6;
    const status = isCompliant ? "Compliant" : "Non-Compliant";
    const blockData = JSON.stringify({ id, productionDate, expirationDate, initialTemperature });
    const blockHash = computeBlockHash(0, "0", blockData, now.toISOString());

    const [batch] = await db.insert(batches).values({
      id,
      productionDate: new Date(productionDate),
      expirationDate: new Date(expirationDate),
      status,
      blockHash,
      previousHash: "0",
      blockIndex: 0,
    }).returning();

    const logData = JSON.stringify({ batchId: id, temperature: initialTemperature, recordedAt: now.toISOString() });
    const logHash = computeBlockHash(1, blockHash, logData, now.toISOString());

    await db.insert(temperatureLogs).values({
      id: randomUUID(),
      batchId: id,
      temperature: initialTemperature,
      recordedAt: now,
      compliant: isCompliant,
      blockHash: logHash,
      previousHash: blockHash,
      blockIndex: 1,
    });

    return batch;
  }

  async addTemperature(batchId: string, temperature: number): Promise<{ log: TemperatureLog; batch: Batch }> {
    const [batch] = await db.select().from(batches).where(eq(batches.id, batchId));
    if (!batch) throw new Error(`Batch ${batchId} not found`);

    const existingLogs = await db.select().from(temperatureLogs).where(eq(temperatureLogs.batchId, batchId));
    const sorted = existingLogs.sort((a, b) => b.blockIndex - a.blockIndex);
    const lastHash = sorted.length > 0 ? (sorted[0].blockHash ?? "0") : (batch.blockHash ?? "0");
    const nextIndex = sorted.length > 0 ? sorted[0].blockIndex + 1 : 1;

    const now = new Date();
    const isCompliant = temperature <= 6;
    const logData = JSON.stringify({ batchId, temperature, recordedAt: now.toISOString() });
    const logHash = computeBlockHash(nextIndex, lastHash, logData, now.toISOString());

    const [log] = await db.insert(temperatureLogs).values({
      id: randomUUID(),
      batchId,
      temperature,
      recordedAt: now,
      compliant: isCompliant,
      blockHash: logHash,
      previousHash: lastHash,
      blockIndex: nextIndex,
    }).returning();

    let updatedBatch = batch;
    if (!isCompliant && batch.status !== "Non-Compliant") {
      const [b] = await db.update(batches).set({ status: "Non-Compliant" }).where(eq(batches.id, batchId)).returning();
      updatedBatch = b;
    }

    return { log, batch: updatedBatch };
  }

  async getBatch(id: string): Promise<{ batch: Batch; temperatureLogs: TemperatureLog[] } | null> {
    const [batch] = await db.select().from(batches).where(eq(batches.id, id));
    if (!batch) return null;

    const logs = await db.select().from(temperatureLogs).where(eq(temperatureLogs.batchId, id));
    return { batch, temperatureLogs: logs.sort((a, b) => a.blockIndex - b.blockIndex) };
  }

  async getAllBatches(): Promise<{ batch: Batch; temperatureLogs: TemperatureLog[] }[]> {
    const allBatches = await db.select().from(batches);
    const allLogs = await db.select().from(temperatureLogs);

    return allBatches.map((batch) => ({
      batch,
      temperatureLogs: allLogs
        .filter((l) => l.batchId === batch.id)
        .sort((a, b) => a.blockIndex - b.blockIndex),
    }));
  }
}

export const storage = new DatabaseStorage();
