import { Hono } from "hono";

import { healthRoutes } from "./routes/health.js";

export function createApp() {
  const app = new Hono();

  app.route("/health", healthRoutes);

  return app;
}
