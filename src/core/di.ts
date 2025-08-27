// FILE: src/core/di.ts
// [DI-1] Simple DI container
import { prisma } from '../config/prisma.js';
import { logger } from '../config/logger.js';
import { env } from '../config/env.js';
import { EventBus } from './event-bus.js';

export const di = {
  prisma,
  logger,
  env,
  events: new EventBus()
};

export type DI = typeof di;
