// FILE: src/plugins/bus/routes.ts
// [BUS-ROUTE-1]

import { Express, Request, Response } from "express";
import multer from "multer";
import { responder } from "../../utils/responder.ts";
import { auth } from "../../middlewares/auth.ts";
import { rbac } from "../../middlewares/rbac.ts";
import { locationGuard } from "../../middlewares/location.ts";
import {
  createBus,
  deleteBus,
  getBus,
  listBus,
  updateBus,
  upsertBusByReg,
} from "./service.ts";
import { parseImport } from "./exports/import.ts";
import { toCSV } from "./exports/csv.ts";

const upload = multer();

export async function registerBusRoutes(app: Express, di: any, base: string) {
  // Create
  app.post(
    base,
    auth,
    rbac("ADMIN"),
    locationGuard(),
    async (req: Request, res: Response) => {
      try {
        const user = req.user!;
        const body = req.body || {};
        const data = await createBus(di, {
          tenantId: user.tenantId,
          regNumber: body.regNumber,
          make: body.make,
          model: body.model,
          year: body.year,
          status: body.status ?? "ACTIVE",
          baseLocationId: body.baseLocationId,
        });
        return responder(res, 201, { success: true, data });
      } catch (e: any) {
        return responder(res, 400, { success: false, message: e.message });
      }
    }
  );

  // List with filters
  app.get(base, auth, locationGuard(), async (req: Request, res: Response) => {
    try {
      const user = req.user!;
      const q = (req.query.q as string) || undefined;
      const status = (req.query.status as string) || undefined;
      let locationId = (req.query.locationId as string) || undefined;

      if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
        // non-admins restricted to header location
        locationId = (req as any).effectiveLocationId;
      }

      const result = await listBus(di, {
        tenantId: user.tenantId,
        q,
        status,
        locationId,
      });
      return responder(res, 200, {
        success: true,
        data: result.items,
        meta: { total: result.total },
      });
    } catch (e: any) {
      return responder(res, 400, { success: false, message: e.message });
    }
  });

  // Get by id
  app.get(
    `${base}/:id`,
    auth,
    locationGuard(),
    async (req: Request, res: Response) => {
      try {
        const data = await getBus(di, req.params.id);
        if (!data)
          return responder(res, 404, { success: false, message: "Not found" });
        return responder(res, 200, { success: true, data });
      } catch (e: any) {
        return responder(res, 400, { success: false, message: e.message });
      }
    }
  );

  // Update
  app.patch(
    `${base}/:id`,
    auth,
    rbac("ADMIN"),
    locationGuard(),
    async (req: Request, res: Response) => {
      try {
        const data = await updateBus(di, req.params.id, req.body || {});
        return responder(res, 200, { success: true, data });
      } catch (e: any) {
        return responder(res, 400, { success: false, message: e.message });
      }
    }
  );

  // Delete
  app.delete(
    `${base}/:id`,
    auth,
    rbac("ADMIN"),
    locationGuard(),
    async (req: Request, res: Response) => {
      try {
        await deleteBus(di, req.params.id);
        return responder(res, 200, { success: true, message: "Deleted" });
      } catch (e: any) {
        return responder(res, 400, { success: false, message: e.message });
      }
    }
  );

  // Import (CSV/XLSX) — upsert by (tenantId, regNumber)
  app.post(
    `${base}/import`,
    auth,
    rbac("ADMIN"),
    upload.single("file"),
    async (req: Request, res: Response) => {
      try {
        if (!req.file)
          return responder(res, 400, {
            success: false,
            message: "file required",
          });
        const rows = await parseImport(req.file.buffer, req.file.originalname);
        const user = req.user!;
        let created = 0,
          updated = 0;
        const errors: string[] = [];

        for (const [idx, r] of rows.entries()) {
          const regNumber = (
            r.regNumber ||
            r.RegNumber ||
            r.REGNUMBER ||
            r["regNumber"]
          )
            .toString()
            .trim();
          if (!regNumber) {
            errors.push(`Row ${idx + 1}: regNumber missing`);
            continue;
          }
          const baseLocationId = r.baseLocationId || r.locationId || undefined;
          try {
            const { created: c } = await upsertBusByReg(
              di,
              user.tenantId,
              regNumber,
              {
                make: r.make || r.Make || undefined,
                model: r.model || r.Model || undefined,
                year: r.year ? Number(r.year) : undefined,
                status: r.status || "ACTIVE",
                baseLocationId: baseLocationId || undefined,
              }
            );
            if (c) created++;
            else updated++;
          } catch (e: any) {
            errors.push(`Row ${idx + 1}: ${e.message}`);
          }
        }

        return responder(res, 200, {
          success: true,
          data: { created, updated, errors },
        });
      } catch (e: any) {
        return responder(res, 400, { success: false, message: e.message });
      }
    }
  );

  // Export CSV
  app.get(
    `${base}/exports/csv`,
    auth,
    locationGuard(),
    async (req: Request, res: Response) => {
      try {
        const user = req.user!;
        const from = req.query.from
          ? new Date(String(req.query.from))
          : undefined;
        const to = req.query.to ? new Date(String(req.query.to)) : undefined;
        const locParam = String(req.query.locationId || "").trim();

        let locationIds: string[] | undefined;
        if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
          locationIds = locParam ? locParam.split(",") : undefined; // admins can select many
        } else {
          locationIds = [(req as any).effectiveLocationId]; // non-admin restricted
        }

        const { items } = await listBus(di, {
          tenantId: user.tenantId,
          q: undefined,
          status: undefined,
          locationId: undefined,
        });

        let filtered = items.filter(
          (b) => !locationIds || locationIds.includes(b.baseLocationId || "")
        );
        if (from)
          filtered = filtered.filter((b) => new Date(b.createdAt) >= from);
        if (to) filtered = filtered.filter((b) => new Date(b.createdAt) <= to);

        const rows = filtered.map((b) => ({
          id: b.id,
          regNumber: b.regNumber,
          make: b.make,
          model: b.model,
          year: b.year,
          status: b.status,
          baseLocationId: b.baseLocationId,
          createdAt: b.createdAt,
        }));

        const csv = toCSV(rows);
        res.setHeader("Content-Type", "text/csv");
        res.setHeader(
          "Content-Disposition",
          "attachment; filename=bus_export.csv"
        );
        return res.status(200).send(csv);
      } catch (e: any) {
        return responder(res, 400, { success: false, message: e.message });
      }
    }
  );
}
