// FILE: scripts/seed.ts
// [SEED-1] Seed script for Phase-1
import 'dotenv/config';
import { PrismaClient, Role, LocationType, BusStatus } from '@prisma/client';
import { randomBytes, pbkdf2Sync } from 'node:crypto';

const prisma = new PrismaClient(); // [SEED-2]

function hashPassword(plain: string): string {
  // [SEED-3] Light-weight PBKDF2 (no extra deps). Format: salt:hash:iterations
  const iterations = 100_000;
  const salt = randomBytes(16).toString('hex');
  const hash = pbkdf2Sync(plain, salt, iterations, 32, 'sha256').toString('hex');
  return `${salt}:${hash}:${iterations}`;
}

async function main() {
  console.log('[SEED] Starting seed...'); // [SEED-4]

  // [SEED-5] Create Tenant DEPOT1
  const tenant = await prisma.tenant.upsert({
    where: { code: 'DEPOT1' },
    update: {},
    create: {
      code: 'DEPOT1',
      name: 'Depot 1'
    }
  });

  // [SEED-6] Create 6 locations LOC-A ... LOC-F (DEPOT)
  const locCodes = ['LOC-A', 'LOC-B', 'LOC-C', 'LOC-D', 'LOC-E', 'LOC-F'] as const;
  const locations = await Promise.all(
    locCodes.map((code) =>
      prisma.location.upsert({
        where: { tenantId_code: { tenantId: tenant.id, code } },
        update: {},
        create: {
          tenantId: tenant.id,
          code,
          type: LocationType.DEPOT
        }
      })
    )
  );

  const locA = locations.find((l) => l.code === 'LOC-A')!;
  const locB = locations.find((l) => l.code === 'LOC-B')!;

  // [SEED-7] Users
  const superAdmin = await prisma.user.upsert({
    where: { userId: 'superadmin' },
    update: {},
    create: {
      userId: 'superadmin',
      passwordHash: hashPassword('Super@1234'),
      role: Role.SUPER_ADMIN,
      isActive: true
    }
  });

  const admin1 = await prisma.user.upsert({
    where: { userId: 'admin1' },
    update: {},
    create: {
      userId: 'admin1',
      passwordHash: hashPassword('Admin@1234'),
      role: Role.ADMIN,
      tenantId: tenant.id,
      isActive: true
    }
  });

  const securityA = await prisma.user.upsert({
    where: { userId: 'securityA' },
    update: {},
    create: {
      userId: 'securityA',
      passwordHash: hashPassword('Sec@1234'),
      role: Role.SECURITY,
      tenantId: tenant.id,
      isActive: true
    }
  });

  // [SEED-8] Assign locations
  // ADMIN assigned to all 6
  await prisma.$transaction(
    locations.map((loc) =>
      prisma.userLocation.upsert({
        where: { userId_locationId: { userId: admin1.id, locationId: loc.id } },
        update: {},
        create: { userId: admin1.id, locationId: loc.id }
      })
    )
  );

  // SECURITY assigned only LOC-A
  await prisma.userLocation.upsert({
    where: { userId_locationId: { userId: securityA.id, locationId: locA.id } },
    update: {},
    create: { userId: securityA.id, locationId: locA.id }
  });

  // [SEED-9] Sample buses
  await prisma.bus.upsert({
    where: { tenantId_regNumber: { tenantId: tenant.id, regNumber: 'OD-01-AB-1234' } },
    update: {},
    create: {
      tenantId: tenant.id,
      regNumber: 'OD-01-AB-1234',
      baseLocationId: locA.id,
      status: BusStatus.ACTIVE
    }
  });

  await prisma.bus.upsert({
    where: { tenantId_regNumber: { tenantId: tenant.id, regNumber: 'OD-01-AB-5678' } },
    update: {},
    create: {
      tenantId: tenant.id,
      regNumber: 'OD-01-AB-5678',
      baseLocationId: locB.id,
      status: BusStatus.ACTIVE
    }
  });

  // [SEED-10] Log dev credentials
  console.log('\n[SEED] Dev credentials (Phase-1 demo only):');
  console.log('  SUPER_ADMIN -> userId: superadmin / pass: Super@1234');
  console.log('  ADMIN       -> userId: admin1     / pass: Admin@1234  (DEPOT1, all 6 locations)');
  console.log('  SECURITY    -> userId: securityA  / pass: Sec@1234    (LOC-A only)\n');
  console.log('[SEED] Done.');
}

main()
  .catch((e) => {
    console.error('[SEED] Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
