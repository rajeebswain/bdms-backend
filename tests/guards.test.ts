// FILE: tests/guards.test.ts
// [TEST-GUARD-1]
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
  (di as any).repos.user.create({
    id: "sec",
    userId: "guard1",
    passwordHash: "x",
    role: "SECURITY",
    isActive: true,
    tenantId,
  });
  await (di as any).repos.user.setLocations("admin", [locId]);
  await (di as any).repos.user.setLocations("sec", [locId]);
  await (di as any).repos.bus.create({
    id: "b1",
    tenantId,
    regNumber: "OD-01-AB-1234",
    status: "ACTIVE",
    baseLocationId: locId,
    createdAt: new Date(),
  });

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
  const secToken = jwt.sign(
    {
      id: "sec",
      userId: "guard1",
      role: "SECURITY",
      tenantId,
      locations: [{ id: locId, code: "DEPOT1", name: "Main" }],
    },
    "testsecret",
    { expiresIn: "12h" }
  );

  return { app, adminToken, secToken, locId };
}

describe("Guards", () => {
  it("RBAC guard blocks non-admin to create user", async () => {
    const { app, secToken } = await makeApp();
    const res = await request(app)
      .post("/api/user")
      .set("Authorization", `Bearer ${secToken}`)
      .send({});
    expect(res.status).toBe(403);
  });

  it("Location guard requires header for non-admin", async () => {
    const { app, secToken } = await makeApp();
    const res = await request(app)
      .get("/api/bus")
      .set("Authorization", `Bearer ${secToken}`);
    expect(res.status).toBe(400);
  });
});
