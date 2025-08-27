// FILE: src/plugins/bus/plugin.ts
// [BUS-PLUG-1] Bus plugin manifest
import type { BDMSPlugin } from '../../core/plugin-contract.js';
import { buildRoutes } from './routes.js';

const plugin: BDMSPlugin = {
  name: 'bus',
  version: '0.0.1',
  roles: ['ADMIN', 'SECURITY', 'MAINTENANCE', 'CCC'],
  async registerRoutes(router, ctx) {
    buildRoutes(router, ctx); // [BUS-PLUG-2]
  }
  // registerEvents(ctx) { /* optional for Phase-1 */ }
};

export default plugin;
