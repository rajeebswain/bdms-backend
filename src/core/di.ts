// FILE: src/core/di.ts
// [CORE-4] DI and repository abstraction to allow in-memory repos during tests
import { PrismaClient, Role, BusStatus } from "@prisma/client";
import { Logger } from "../config/logger.ts";

export type Repos = {
  user: {
    findByUserId(userId: string): Promise<any | null>;
    findById(id: string): Promise<any | null>;
    create(data: any): Promise<any>;
    listByTenant(tenantId: string): Promise<any[]>;
    update(id: string, data: any): Promise<any>;
    setLocations(userId: string, locationIds: string[]): Promise<void>;
    getLocations(userId: string): Promise<any[]>;
  };
  location: {
    findById(id: string): Promise<any | null>;
    listByIds(ids: string[]): Promise<any[]>;
    listByTenant(tenantId: string): Promise<any[]>;
    listForUser(userId: string): Promise<any[]>;
  };
  bus: {
    create(data: any): Promise<any>;
    findById(id: string): Promise<any | null>;
    list(filter: any): Promise<{ items: any[]; total: number }>;
    update(id: string, data: any): Promise<any>;
    delete(id: string): Promise<void>;
    upsertByReg(
      tenantId: string,
      regNumber: string,
      data: any
    ): Promise<{ created: boolean; record: any }>;
  };
};

export type DI = {
  prisma: PrismaClient;
  logger: Logger;
  repos: Repos;
};

// [CORE-5] In-memory repositories for tests
function buildMemoryRepos(): Repos {
  const users: any[] = [];
  const locations: any[] = [];
  const userLocations: any[] = [];
  const buses: any[] = [];

  return {
    user: {
      async findByUserId(userId) {
        return users.find((u) => u.userId === userId) ?? null;
      },
      async findById(id) {
        return users.find((u) => u.id === id) ?? null;
      },
      async create(data) {
        users.push(data);
        return data;
      },
      async listByTenant(tenantId) {
        return users.filter((u) => u.tenantId === tenantId);
      },
      async update(id, data) {
        const i = users.findIndex((u) => u.id === id);
        if (i >= 0) users[i] = { ...users[i], ...data };
        return users[i];
      },
      async setLocations(userId, locationIds) {
        for (let i = userLocations.length - 1; i >= 0; i--)
          if (userLocations[i].userId === userId) userLocations.splice(i, 1);
        for (const lid of locationIds)
          userLocations.push({
            id: `${userId}-${lid}`,
            userId,
            locationId: lid,
          });
      },
      async getLocations(userId) {
        return userLocations
          .filter((ul) => ul.userId === userId)
          .map((ul) => locations.find((l) => l.id === ul.locationId));
      },
    },
    location: {
      async findById(id) {
        return locations.find((l) => l.id === id) ?? null;
      },
      async listByIds(ids) {
        return locations.filter((l) => ids.includes(l.id));
      },
      async listByTenant(tenantId) {
        return locations.filter((l) => l.tenantId === tenantId);
      },
      async listForUser(userId) {
        const ids = userLocations
          .filter((ul) => ul.userId === userId)
          .map((ul) => ul.locationId);
        return locations.filter((l) => ids.includes(l.id));
      },
    },
    bus: {
      async create(data) {
        buses.push(data);
        return data;
      },
      async findById(id) {
        return buses.find((b) => b.id === id) ?? null;
      },
      async list(filter) {
        let arr = buses.filter((b) => b.tenantId === filter.tenantId);
        if (filter.q) arr = arr.filter((b) => b.regNumber.includes(filter.q));
        if (filter.status) arr = arr.filter((b) => b.status === filter.status);
        if (filter.locationId)
          arr = arr.filter((b) => b.baseLocationId === filter.locationId);
        return { items: arr, total: arr.length };
      },
      async update(id, data) {
        const i = buses.findIndex((b) => b.id === id);
        if (i >= 0) buses[i] = { ...buses[i], ...data };
        return buses[i];
      },
      async delete(id) {
        const i = buses.findIndex((b) => b.id === id);
        if (i >= 0) buses.splice(i, 1);
      },
      async upsertByReg(tenantId, regNumber, data) {
        const idx = buses.findIndex(
          (b) => b.tenantId === tenantId && b.regNumber === regNumber
        );
        if (idx === -1) {
          const record = {
            id: crypto.randomUUID(),
            tenantId,
            regNumber,
            ...data,
          };
          buses.push(record);
          return { created: true, record };
        } else {
          buses[idx] = { ...buses[idx], ...data };
          return { created: false, record: buses[idx] };
        }
      },
    },
  };
}

// [CORE-6] Prisma-backed repositories for runtime
function buildPrismaRepos(prisma: PrismaClient): Repos {
  return {
    user: {
      async findByUserId(userId) {
        return prisma.user.findUnique({
          where: { userId },
          include: { locations: { include: { location: true } } },
        });
      },
      async findById(id) {
        return prisma.user.findUnique({
          where: { id },
          include: { locations: { include: { location: true } } },
        });
      },
      async create(data) {
        return prisma.user.create({ data });
      },
      async listByTenant(tenantId) {
        return prisma.user.findMany({
          where: { tenantId },
          include: { locations: { include: { location: true } } },
        });
      },
      async update(id, data) {
        return prisma.user.update({ where: { id }, data });
      },
      async setLocations(userId, locationIds) {
        await prisma.userLocation.deleteMany({ where: { userId } });
        await prisma.userLocation.createMany({
          data: locationIds.map((locationId: string) => ({
            userId,
            locationId,
          })),
        });
      },
      async getLocations(userId) {
        const links = await prisma.userLocation.findMany({
          where: { userId },
          include: { location: true },
        });
        return links.map((l) => l.location);
      },
    },
    location: {
      async findById(id) {
        return prisma.location.findUnique({ where: { id } });
      },
      async listByIds(ids) {
        return prisma.location.findMany({ where: { id: { in: ids } } });
      },
      async listByTenant(tenantId) {
        return prisma.location.findMany({ where: { tenantId } });
      },
      async listForUser(userId) {
        const links = await prisma.userLocation.findMany({
          where: { userId },
          include: { location: true },
        });
        return links.map((l) => l.location);
      },
    },
    bus: {
      async create(data) {
        return prisma.bus.create({ data });
      },
      async findById(id) {
        return prisma.bus.findUnique({ where: { id } });
      },
      async list(filter) {
        const where: any = { tenantId: filter.tenantId };
        if (filter.q)
          where.OR = [
            { regNumber: { contains: filter.q, mode: "insensitive" } },
          ];
        if (filter.status) where.status = filter.status;
        if (filter.locationId) where.baseLocationId = filter.locationId;
        const [items, total] = await Promise.all([
          prisma.bus.findMany({ where, orderBy: { createdAt: "desc" } }),
          prisma.bus.count({ where }),
        ]);
        return { items, total };
      },
      async update(id, data) {
        return prisma.bus.update({ where: { id }, data });
      },
      async delete(id) {
        await prisma.bus.delete({ where: { id } });
      },
      async upsertByReg(tenantId, regNumber, data) {
        const existing = await prisma.bus.findUnique({
          where: { tenantId_regNumber: { tenantId, regNumber } },
        });
        if (!existing) {
          const record = await prisma.bus.create({
            data: { tenantId, regNumber, ...data },
          });
          return { created: true, record };
        } else {
          const record = await prisma.bus.update({
            where: { id: existing.id },
            data,
          });
          return { created: false, record };
        }
      },
    },
  };
}

export async function buildDI({
  prisma,
  logger,
}: {
  prisma: PrismaClient;
  logger: Logger;
}): Promise<DI> {
  const useMemory = process.env.NODE_ENV === "test";
  const repos = useMemory ? buildMemoryRepos() : buildPrismaRepos(prisma);
  return { prisma, logger, repos };
}
