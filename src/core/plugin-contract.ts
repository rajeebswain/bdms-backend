// FILE: src/core/plugin-contract.ts
// [PLUG-1] Plugin contract & context
import type { Router } from 'express';
import type { prisma as PrismaSingleton } from '../config/prisma.js';
import type { logger as Logger } from '../config/logger.js';
import { EventBus } from './event-bus.js';
import { env } from '../config/env.js';

export interface PluginContext {
  prisma: typeof PrismaSingleton;
  logger: typeof Logger;
  env: typeof env;
  events: EventBus;
}

export interface BDMSPlugin {
  name: string;
  version: string;
  roles?: string[];
  registerRoutes: (router: Router, ctx: PluginContext) => void | Promise<void>;
  registerEvents?: (ctx: PluginContext) => void | Promise<void>;
}
