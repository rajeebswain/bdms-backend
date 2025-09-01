// FILE: src/app.ts
import express from "express"; // [APP-1]
import "dotenv/config";
import { createLogger } from "./config/logger.ts";
import { createPrisma } from "./config/prisma.ts";
import { buildDI } from "./core/di.ts";
import { loadPlugins } from "./core/plugin-loader.ts";
import { errorHandler } from "./middlewares/error.ts";
import { registerBaseRoutes } from "./routes/index.ts";

export async function start() {
  // [APP-2] Compose app
  const app = express();
  app.use(express.json());

  const logger = createLogger();
  const prisma = createPrisma();
  const di = await buildDI({ prisma, logger });

  registerBaseRoutes(app); // health, root
  await loadPlugins(app, di);

  app.use(errorHandler);

  const port = Number(process.env.PORT || 4000);
  app.listen(port, () =>
    logger.info(`[APP-START] BDMS listening on http://localhost:${port}`)
  );
}
