// FILE: src/routes/index.ts
// [RT-1] Base API routes
import { Router } from 'express';
import { ok } from '../utils/responder.js';

export const router = Router();

router.get('/health', (_req, res) => {
  // [RT-2]
  return ok(res, { up: true });
});
