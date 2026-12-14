import type { HealthStatus } from "@puttu/shared";
import { Hono } from "hono";

export const healthRoutes = new Hono();

healthRoutes.get("/", (c) => {
  const payload: HealthStatus = {
    service: "puttu-api",
    status: "ok",
  };
  return c.json(payload);
});
