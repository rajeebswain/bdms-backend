// FILE: src/config/prisma.ts
// [PRISMA-2] Prisma client factory
import { PrismaClient } from "@prisma/client";

export function createPrisma() {
  return new PrismaClient();
}
