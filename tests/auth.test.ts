// FILE: tests/auth.test.ts
// [TEST-AUTH-1]
import { describe, it, expect } from "vitest";
import request from "supertest";
import express from "express";
import { registerBaseRoutes } from "../src/routes/index.ts";
import { buildDI } from "../src/core/di.ts";
import { createLogger } from "../src/config/logger.ts";
import { loadPlugins } from "../src/core/plugin-loader.ts";
// import { PrismaClient } from "@prisma/client";

async function makeApp() {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "testsecret";
  const app = express();
  app.use(express.json());
  registerBaseRoutes(app);
  // const di = await buildDI({
  //   prisma: new PrismaClient(),
  //   logger: createLogger(),
  //  });
  const di = await buildDI({
    prisma: null as any,
    logger: createLogger(),
  });

  // seed memory repos
  const tenantId = "t1";
  const locId = "l1";
  (di as any).repos.user.create({
    id: "u1",
    userId: "admin1",
    passwordHash: await (await import("bcrypt")).default.hash("Admin@1234", 10),
    role: "ADMIN",
    isActive: true,
    tenantId,
  });
  (di as any).repos.user.create({
    id: "u2",
    userId: "guard1",
    passwordHash: await (await import("bcrypt")).default.hash("Guard@123", 10),
    role: "SECURITY",
    isActive: true,
    tenantId,
  });
  (di as any).repos.locationId = locId;
  await (di as any).repos.user.setLocations("u1", [locId]);
  await (di as any).repos.user.setLocations("u2", [locId]);

  await loadPlugins(app, di);
  return { app };
}

describe("Auth", () => {
  it("login ok/fail", async () => {
    const { app } = await makeApp();

    const ok = await request(app)
      .post("/api/auth/login")
      .send({ userId: "admin1", password: "Admin@1234" });
    expect(ok.status).toBe(200);
    expect(ok.body.success).toBe(true);
    expect(ok.body.data.accessToken).toBeTruthy();

    const fail = await request(app)
      .post("/api/auth/login")
      .send({ userId: "admin1", password: "bad" });
    expect(fail.status).toBe(401);
  });
});
