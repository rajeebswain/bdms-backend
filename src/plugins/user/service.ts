// FILE: src/plugins/user/service.ts
// [USER-SVC-1] User service
import { DI } from "../../core/di.ts";
import bcrypt from "bcrypt";

export async function createUser(
  di: DI,
  input: {
    userId: string;
    password: string;
    role: string;
    tenantId: string;
    locationIds?: string[];
    isActive?: boolean;
  }
) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await di.repos.user.create({
    id: crypto.randomUUID(),
    userId: input.userId,
    passwordHash,
    role: input.role,
    tenantId: input.tenantId,
    isActive: input.isActive ?? true,
  });
  if (input.locationIds?.length)
    await di.repos.user.setLocations(user.id, input.locationIds);
  const locations = await di.repos.user.getLocations(user.id);
  return { ...user, locations };
}

export async function listUsers(di: DI, tenantId: string) {
  return di.repos.user.listByTenant(tenantId);
}

export async function updateUser(
  di: DI,
  id: string,
  input: {
    role?: string;
    isActive?: boolean;
    password?: string;
    locationIds?: string[];
  }
) {
  const data: any = {};
  if (input.role) data.role = input.role;
  if (typeof input.isActive === "boolean") data.isActive = input.isActive;
  if (input.password) data.passwordHash = await bcrypt.hash(input.password, 10);
  const user = await di.repos.user.update(id, data);
  if (input.locationIds)
    await di.repos.user.setLocations(id, input.locationIds);
  const locations = await di.repos.user.getLocations(id);
  return { ...user, locations };
}
