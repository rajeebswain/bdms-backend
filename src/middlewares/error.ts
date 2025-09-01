// FILE: src/middlewares/error.ts
// [ERR-1] Global error handler
import { Request, Response, NextFunction } from "express";
import { responder } from "../utils/responder.ts";

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  return responder(res, status, { success: false, message });
}
