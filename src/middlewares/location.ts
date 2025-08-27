// FILE: src/middlewares/location.ts
// [LOC-1] Location middleware (prepared for Phase-2; not used yet)
import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

/**
 * Reads `x-location-id` and (in Phase-2) validates user assignment via Prisma.
 * For Phase-1, this is a placeholder and NO enforcement is performed. [LOC-2]
 */
export async function locationContext(req: Request, _res: Response, next: NextFunction) {
  const locationId = req.header('x-location-id') ?? null;
  (req as any).locationId = locationId;

  // Phase-2 idea:
  // const userId = (req as any).user?.id;
  // if (userId && locationId) {
  //   const assigned = await prisma.userLocation.findUnique({
  //     where: { userId_locationId: { userId, locationId } }
  //   });
  //   if (!assigned) return next({ status: 403, message: 'Location access denied' });
  // }

  next();
}
