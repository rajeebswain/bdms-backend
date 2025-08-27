// FILE: src/index.ts
// [APP-1] Entrypoint: starts server
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

const app = createApp(); // [APP-2]
const server = createServer(app);

const port = env.PORT;

server.listen(port, () => {
  logger.info(`[APP-3] BDMS server listening on http://localhost:${port}`);
});
