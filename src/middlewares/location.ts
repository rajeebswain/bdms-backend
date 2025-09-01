// FILE: src/middlewares/location.ts
// [LOC-1] Location enforcement per requirements
import { Request, Response, NextFunction } from "express";
import { responder } from "../utils/responder.ts";

export function locationGuard() {
  return function (req: Request, res: Response, next: NextFunction) {
    const user = req.user!;
    if (!user)
      return responder(res, 401, { success: false, message: "Unauthorized" });

    if (user.role === "SUPER_ADMIN") return next();

    if (user.role === "ADMIN") {
      // Admin: optional x-location-id; may also filter via ?locationId; no hard requirement
      return next();
    }

    // Non-admins must send x-location-id assigned to them
    const headerLoc = req.header("x-location-id");
    if (!headerLoc)
      return responder(res, 400, {
        success: false,
        message: "x-location-id header required",
      });

    const allowed = user.locations?.map((l) => l.id) ?? [];
    if (!allowed.includes(headerLoc))
      return responder(res, 403, {
        success: false,
        message: "Location not assigned",
      });

    // attach for downstream usage
    (req as any).effectiveLocationId = headerLoc; // [LOC-2]
    next();
  };
}
