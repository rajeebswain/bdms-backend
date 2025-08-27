// FILE: src/core/plugin-loader.ts
// [PLUG-2] Auto-discover & mount plugins
import type { Express, Router } from 'express';
import express from 'express';
import fg from 'fast-glob';
import { di } from './di.js';
import type { BDMSPlugin, PluginContext } from './plugin-contract.js';
import { logger } from '../config/logger.js';

export async function loadPlugins(app: Express) {
  const pattern = 'src/plugins/*/plugin.ts'; // [PLUG-3]
  const entries = await fg(pattern, { dot: false });

  const loaded: BDMSPlugin[] = [];

  for (const entry of entries) {
    const mod = (await import(`../../${entry}`)) as { default: BDMSPlugin };
    const plugin = mod.default;

    if (!plugin?.name || !plugin?.version || typeof plugin.registerRoutes !== 'function') {
      logger.warn({ entry }, '[PLUG-4] Skipping invalid plugin module');
      continue;
    }

    const router: Router = express.Router();
    const ctx: PluginContext = {
      prisma: di.prisma,
      logger: di.logger,
      env: di.env,
      events: di.events
    };

    await plugin.registerRoutes(router, ctx);
    if (typeof plugin.registerEvents === 'function') {
      await plugin.registerEvents(ctx);
    }

    app.use(`/api/${plugin.name}`, router);
    logger.info(`[PLUG-5] Loaded plugin: ${plugin.name}@${plugin.version}`);
    loaded.push(plugin);
  }

  return loaded;
}
