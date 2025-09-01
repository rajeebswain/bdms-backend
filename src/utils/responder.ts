// FILE: src/utils/responder.ts
// [UTIL-1] Standard response shape helper
import { Response } from "express";

export function responder(
  res: Response,
  status: number,
  body: { success: boolean; data?: any; message?: string; meta?: any }
) {
  return res.status(status).json(body);
}
