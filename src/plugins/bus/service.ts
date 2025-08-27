// FILE: src/plugins/bus/service.ts
// [BUS-SVC-1] Service helpers
import type { PluginContext } from '../../core/plugin-contract.js';

export async function listBuses(ctx: PluginContext, limit = 100) {
  // [BUS-SVC-2] Minimal select for CSV/export
  const rows = await ctx.prisma.bus.findMany({
    take: limit,
    orderBy: { createdAt: 'desc' },
    select: {
      regNumber: true,
      status: true,
      createdAt: true,
      baseLocation: {
        select: { code: true, type: true }
      },
      tenant: {
        select: { code: true }
      }
    }
  });

  // [BUS-SVC-3] Adapt shape for export
  return rows.map((r) => ({
    regNumber: r.regNumber,
    status: r.status,
    tenantCode: r.tenant?.code ?? '',
    baseLocationCode: r.baseLocation?.code ?? '',
    baseLocationType: r.baseLocation?.type ?? '',
    createdAt: r.createdAt
  }));
}
