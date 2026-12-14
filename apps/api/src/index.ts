import { serve } from "@hono/node-server";
import { createApiEnv } from "@puttu/env/api";

import { createApp } from "./app.js";

const env = createApiEnv();
const app = createApp();

serve({
  fetch: app.fetch,
  port: env.API_PORT,
});

console.info(`Puttu API listening on http://localhost:${env.API_PORT}`);
