// FILE: src/plugins/user/routes.ts
// [USER-ROUTE-1]
import { Express, Request, Response } from "express";
import { responder } from "../../utils/responder.ts";
import { auth } from "../../middlewares/auth.ts";
import { rbac } from "../../middlewares/rbac.ts";
import { createUser, listUsers, updateUser } from "./service.ts";

export async function registerUserRoutes(app: Express, di: any, base: string) {
  app.post(base, auth, rbac("ADMIN"), async (req: Request, res: Response) => {
    try {
      const { userId, password, role, tenantId, locationIds, isActive } =
        req.body || {};
      if (!userId || !password || !role || !tenantId)
        return responder(res, 400, {
          success: false,
          message: "userId, password, role, tenantId required",
        });
      const data = await createUser(di, {
        userId,
        password,
        role,
        tenantId,
        locationIds,
        isActive,
      });
      return responder(res, 201, { success: true, data });
    } catch (e: any) {
      return responder(res, 400, { success: false, message: e.message });
    }
  });

  app.get(base, auth, rbac("ADMIN"), async (req: Request, res: Response) => {
    try {
      const tenantId = req.user!.tenantId;
      const data = await listUsers(di, tenantId);
      return responder(res, 200, { success: true, data });
    } catch (e: any) {
      return responder(res, 400, { success: false, message: e.message });
    }
  });

  app.patch(
    `${base}/:id`,
    auth,
    rbac("ADMIN"),
    async (req: Request, res: Response) => {
      try {
        const data = await updateUser(di, req.params.id, req.body || {});
        return responder(res, 200, { success: true, data });
      } catch (e: any) {
        return responder(res, 400, { success: false, message: e.message });
      }
    }
  );
}
