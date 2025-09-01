// FILE: src/middlewares/rbac.ts
// [RBAC-1] Role guard
import { Request, Response, NextFunction } from "express";
import { responder } from "../utils/responder.ts";

export function rbac(...allowed: string[]) {
  return function (req: Request, res: Response, next: NextFunction) {
    const role = req.user?.role;
    if (!role)
      return responder(res, 403, { success: false, message: "Forbidden" });
    if (!allowed.includes(role))
      return responder(res, 403, {
        success: false,
        message: "Insufficient role",
      });
    next();
  };
}
