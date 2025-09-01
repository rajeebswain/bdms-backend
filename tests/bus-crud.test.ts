// FILE: tests/bus-crud.test.ts
// [TEST-BUS-1]
import { describe, it, expect } from "vitest";
import request from "supertest";
import express from "express";
import { registerBaseRoutes } from "../src/routes/index.ts";
import { buildDI } from "../src/core/di.ts";
import { createLogger } from "../src/config/logger.ts";
import { loadPlugins } from "../src/core/plugin-loader.ts";
// import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

async function makeApp() {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "testsecret";
  const app = express();
  app.use(express.json());
  registerBaseRoutes(app);
  // const di = await buildDI({
  //   prisma: new PrismaClient(),
  //   logger: createLogger(),
  // });
  const di = await buildDI({
    prisma: null as any,
    logger: createLogger(),
  });

  const tenantId = "t1";
  const locId = "l1";
  (di as any).repos.user.create({
    id: "admin",
    userId: "admin1",
    passwordHash: "x",
    role: "ADMIN",
    isActive: true,
    tenantId,
  });
  await (di as any).repos.user.setLocations("admin", [locId]);

  await loadPlugins(app, di);
  const adminToken = jwt.sign(
    {
      id: "admin",
      userId: "admin1",
      role: "ADMIN",
      tenantId,
      locations: [{ id: locId, code: "DEPOT1", name: "Main" }],
    },
    "testsecret",
    { expiresIn: "12h" }
  );
  return { app, adminToken, locId };
}

describe("Bus CRUD happy path", () => {
  it("create, list, get, update, delete", async () => {
    const { app, adminToken, locId } = await makeApp();

    // Create
    const c = await request(app)
      .post("/api/bus")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        regNumber: "OD-01-AB-5678",
        baseLocationId: locId,
        status: "ACTIVE",
      });
    expect(c.status).toBe(201);
    const busId = c.body.data.id;

    // List
    const l = await request(app)
      .get("/api/bus")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(l.status).toBe(200);
    expect(l.body.data.length).toBeGreaterThan(0);

    // Get
    const g = await request(app)
      .get(`/api/bus/${busId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(g.status).toBe(200);

    // Update
    const u = await request(app)
      .patch(`/api/bus/${busId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "MAINTENANCE" });
    expect(u.status).toBe(200);
    expect(u.body.data.status).toBe("MAINTENANCE");

    // Delete
    const d = await request(app)
      .delete(`/api/bus/${busId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(d.status).toBe(200);
  });
});
