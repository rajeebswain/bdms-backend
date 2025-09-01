// FILE: scripts/seed.ts
import "dotenv/config"; // [SEED-1]
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // [SEED-2] Create a default Tenant, Locations, and Admin user
  const tenant = await prisma.tenant.upsert({
    where: { code: "TENANT1" },
    update: {},
    create: { code: "TENANT1", name: "Demo Transport Corp" },
  });

  const [locA, locB] = await Promise.all([
    prisma.location.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: "DEPOT1" } },
      update: {},
      create: { tenantId: tenant.id, code: "DEPOT1", name: "Main Depot" },
    }),
    prisma.location.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: "LOC-B" } },
      update: {},
      create: { tenantId: tenant.id, code: "LOC-B", name: "West Yard" },
    }),
  ]);

  const passwordHash = await bcrypt.hash("Admin@1234", 10);

  const admin = await prisma.user.upsert({
    where: { userId: "admin1" },
    update: {},
    create: {
      userId: "admin1",
      passwordHash,
      role: "ADMIN",
      tenantId: tenant.id,
      isActive: true,
    },
  });

  await prisma.userLocation.upsert({
    where: { userId_locationId: { userId: admin.id, locationId: locA.id } },
    update: {},
    create: { userId: admin.id, locationId: locA.id },
  });

  console.log("Seed complete:", {
    tenant: tenant.code,
    admin: admin.userId,
    locations: [locA.code, locB.code],
  });
}

main().finally(() => prisma.$disconnect());
