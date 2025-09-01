// FILE: src/middlewares/auth.ts
// [AUTH-1] JWT verification, sets req.user
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.ts";
import { responder } from "../utils/responder.ts";

export type JWTUser = {
  id: string;
  userId: string;
  role: string;
  tenantId: string;
  locations: { id: string; code: string; name: string }[];
};

declare global {
  namespace Express {
    interface Request {
      user?: JWTUser;
    }
  }
}

export function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers["authorization"] || "";
  const token = header.toString().startsWith("Bearer ")
    ? header.toString().slice(7)
    : "";
  if (!token)
    return responder(res, 401, {
      success: false,
      message: "Missing Bearer token",
    });
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as any; // [AUTH-2]
    req.user = payload;
    next();
  } catch {
    return responder(res, 401, {
      success: false,
      message: "Invalid or expired token",
    });
  }
}
