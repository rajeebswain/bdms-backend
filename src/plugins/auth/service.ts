// FILE: src/plugins/auth/service.ts
// [AUTH-SVC-1] Auth service
import { DI } from "../../core/di.ts";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.ts";

export async function login(di: DI, userId: string, password: string) {
  const user = await di.repos.user.findByUserId(userId);
  if (!user || !user.isActive) throw new Error("Invalid credentials"); // [AUTH-SVC-2]
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new Error("Invalid credentials");

  const locations = (user.locations ?? []).map((ul: any) => ({
    id: ul.location?.id ?? ul.id,
    code: ul.location?.code ?? ul.code,
    name: ul.location?.name ?? ul.name,
  }));

  const payload = {
    id: user.id,
    userId: user.userId,
    role: user.role,
    tenantId: user.tenantId,
    locations,
  };
  const accessToken = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_TTL,
  }); // [AUTH-SVC-3]
  return { accessToken, user: payload };
}

export async function me(di: DI, id: string) {
  const user = await di.repos.user.findById(id);
  if (!user) throw new Error("User not found");
  const locations = (user.locations ?? []).map((ul: any) => ({
    id: ul.location?.id ?? ul.id,
    code: ul.location?.code ?? ul.code,
    name: ul.location?.name ?? ul.name,
  }));
  return {
    id: user.id,
    userId: user.userId,
    role: user.role,
    tenantId: user.tenantId,
    locations,
  };
}
