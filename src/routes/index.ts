// FILE: src/routes/index.ts
// [ROUTE-1] Base routes
import { Express, Request, Response } from "express";

export function registerBaseRoutes(app: Express) {
  app.get("/", (_req: Request, res: Response) =>
    res.json({ success: true, data: { name: "BDMS", version: "0.2.0" } })
  );
  app.get("/health", (_req, res) =>
    res.json({ success: true, data: { status: "ok" } })
  );
}
