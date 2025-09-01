// FILE: src/plugins/bus/service.ts
// [BUS-SVC-1] Bus CRUD + query
import { DI } from "../../core/di.ts";
import { BusStatus } from "@prisma/client";

export async function createBus(di: DI, data: any) {
  return di.repos.bus.create({ id: crypto.randomUUID(), ...data });
}

export async function getBus(di: DI, id: string) {
  return di.repos.bus.findById(id);
}

export async function listBus(
  di: DI,
  filter: { tenantId: string; q?: string; status?: string; locationId?: string }
) {
  return di.repos.bus.list(filter);
}

export async function updateBus(di: DI, id: string, data: any) {
  return di.repos.bus.update(id, data);
}

export async function deleteBus(di: DI, id: string) {
  await di.repos.bus.delete(id);
}

export async function upsertBusByReg(
  di: DI,
  tenantId: string,
  regNumber: string,
  data: any
) {
  return di.repos.bus.upsertByReg(tenantId, regNumber, data);
}
