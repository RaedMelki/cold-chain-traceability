import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, doublePrecision, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const batches = pgTable("batches", {
  id: varchar("id").primaryKey(),
  productionDate: timestamp("production_date").notNull(),
  expirationDate: timestamp("expiration_date").notNull(),
  status: text("status").notNull().default("Compliant"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  blockHash: text("block_hash"),
  previousHash: text("previous_hash").default("0"),
  blockIndex: integer("block_index").notNull().default(0),
});

export const temperatureLogs = pgTable("temperature_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  batchId: varchar("batch_id").notNull().references(() => batches.id),
  temperature: doublePrecision("temperature").notNull(),
  recordedAt: timestamp("recorded_at").notNull().default(sql`now()`),
  compliant: boolean("compliant").notNull(),
  blockHash: text("block_hash"),
  previousHash: text("previous_hash"),
  blockIndex: integer("block_index").notNull(),
});

export const insertBatchSchema = z.object({
  id: z.string().min(1),
  productionDate: z.string(),
  expirationDate: z.string(),
  initialTemperature: z.number(),
});

export const insertTemperatureSchema = z.object({
  temperature: z.number(),
});

export type InsertBatch = z.infer<typeof insertBatchSchema>;
export type Batch = typeof batches.$inferSelect;
export type TemperatureLog = typeof temperatureLogs.$inferSelect;
