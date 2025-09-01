// FILE: src/plugins/auth/routes.ts
// [AUTH-ROUTE-1]
import { Express, Request, Response } from "express";
import { responder } from "../../utils/responder.ts";
import { login, me } from "./service.ts";
import { auth } from "../../middlewares/auth.ts";


// export async function registerAuthRoutes(app: Express, di: any, base: string) {
// app.post(`${base}/login`, async (req: Request, res: Response) => {
// try {
// const { userId, password } = req.body || {};
// if (!userId || !password) return responder(res, 400, { success: false, message: "userId and password required" });
// const data = await login(di, userId, password);
// return responder(res, 200, { success: true, data });
// } catch (e: any) {
// return responder(res, 401, { success: false, message: e.message });
// }
// });
// [AUTH-ROUTES-1] Register auth routes
export async function registerAuthRoutes(app: Express, di: any, base: string) {
  // [AUTH-1] Login route
  app.post(`${base}/login`, async (req: Request, res: Response) => {
    try {
      const { userId, password } = req.body || {};
      if (!userId || !password) {
        return responder(res, 400, {
          success: false,
          message: "userId and password required",
        });
      }
      const data = await login(di, userId, password);
      return responder(res, 200, { success: true, data });
    } catch (e: any) {
      return responder(res, 401, { success: false, message: e.message });
    }
  });
    
    
// app.get(`${base}/me', auth, async (req: Request, res: Response) => {
// try {
// const data = await me(di, req.user!.id);
// return responder(res, 200, { success: true, data });
// } catch (e: any) {
// return responder(res, 404, { success: false, message: e.message });
// }
// });
// }

// [AUTH-2] Current user info
  app.get(`${base}/me`, auth, async (req: Request, res: Response) => {
    try {
      const data = await me(di, req.user!.id);
      return responder(res, 200, { success: true, data });
    } catch (e: any) {
      return responder(res, 404, { success: false, message: e.message });
    }
  });
}