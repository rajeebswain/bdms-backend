// FILE: src/plugins/bus/routes.ts
// [BUS-ROUTES-1] HTTP routes for bus plugin
import type { Router } from 'express';
import asyncHandler from 'express-async-handler';
import type { PluginContext } from '../../core/plugin-contract.js';
import { ok, fail } from '../../utils/responder.js';
import { listBuses } from './service.js';
import { streamCsv } from './exports/csv.js';

export function buildRoutes(router: Router, ctx: PluginContext) {
  // GET /ping -> sanity check
  router.get(
    '/ping',
    asyncHandler(async (_req, res) => {
      return ok(res, { success: true, plugin: 'bus', pong: true }); // [BUS-ROUTES-2]
    })
  );

  // GET /exports/csv -> stream last 100 buses as CSV
  router.get(
    '/exports/csv',
    asyncHandler(async (req, res) => {
      try {
        const buses = await listBuses(ctx, 100);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="buses.csv"');
        streamCsv(buses, res); // [BUS-ROUTES-3]
      } catch (err: any) {
        return fail(res, err?.message ?? 'Failed to export CSV', 500);
      }
    })
  );
}
