// FILE: src/middlewares/error.ts
// [ERR-1] Centralized error handler
import type { NextFunction, Request, Response } from 'express';
import { logger } from '../config/logger.js';

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  const status = typeof err?.status === 'number' ? err.status : 500;
  const message = err?.message ?? 'Internal Server Error';
  logger.error({ err, status }, '[ERR-2] Request failed');
  res.status(status).json({ ok: false, error: message, status }); // [ERR-3]
}
