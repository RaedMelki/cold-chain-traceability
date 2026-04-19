import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBatchSchema, insertTemperatureSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // POST /api/batch — Create a new batch
  app.post("/api/batch", async (req: Request, res: Response) => {
    const parsed = insertBatchSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body", details: parsed.error.flatten() });
    }
    try {
      const batch = await storage.createBatch(parsed.data);
      return res.status(201).json(batch);
    } catch (err: any) {
      if (err.message?.includes("already exists")) {
        return res.status(409).json({ error: err.message });
      }
      throw err;
    }
  });

  // POST /api/batch/:id/temperature — Add a temperature reading to a batch
  app.post("/api/batch/:id/temperature", async (req: Request, res: Response) => {
    const batchId = req.params.id;
    const parsed = insertTemperatureSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request body", details: parsed.error.flatten() });
    }
    try {
      const result = await storage.addTemperature(batchId, parsed.data.temperature);
      return res.status(201).json(result);
    } catch (err: any) {
      if (err.message?.includes("not found")) {
        return res.status(404).json({ error: err.message });
      }
      throw err;
    }
  });

  // GET /api/batch/:id — Get batch with temperature history and status
  app.get("/api/batch/:id", async (req: Request, res: Response) => {
    const batchId = req.params.id;
    const result = await storage.getBatch(batchId);
    if (!result) {
      return res.status(404).json({ error: `Batch ${batchId} not found` });
    }
    return res.json(result);
  });

  // GET /api/batches — List all batches
  app.get("/api/batches", async (_req: Request, res: Response) => {
    const result = await storage.getAllBatches();
    return res.json(result);
  });

  return httpServer;
}
