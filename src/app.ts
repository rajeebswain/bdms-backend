// FILE: src/app.ts
// [APP-4] Express app setup
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { router as baseRouter } from './routes/index.js';
import { errorHandler } from './middlewares/error.js';
import { loadPlugins } from './core/plugin-loader.js';
import { logger } from './config/logger.js';

export function createApp() {
  const app = express();

  // [APP-5] Security & basics
  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  // [APP-6] Base routes
  app.use('/api', baseRouter);

  // [APP-7] Plugin loader
  loadPlugins(app)
    .then((loaded) => logger.info(`[APP-8] Plugins loaded: ${loaded.map((p) => p.name).join(', ')}`))
    .catch((err) => logger.error({ err }, '[APP-9] Failed to load plugins'));

  // [APP-10] Error handler (must be last)
  app.use(errorHandler);

  return app;
}
