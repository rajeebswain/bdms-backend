// FILE: src/utils/responder.ts
// [UTIL-1] Response helpers
import type { Response } from 'express';

export function ok(res: Response, data: unknown, meta?: Record<string, unknown>) {
  return res.json({ ok: true, data, meta });
}

export function fail(res: Response, message: string, status = 400, details?: unknown) {
  return res.status(status).json({ ok: false, error: message, status, details });
}
