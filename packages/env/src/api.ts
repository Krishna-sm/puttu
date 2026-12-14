import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { commonVars } from "./common.js";

export const createApiEnv = (
  runtimeEnv: Record<string, string | undefined> = process.env,
) =>
  createEnv({
    server: {
      ...commonVars,
      API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
      DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
      LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
    },
    runtimeEnv: { ...runtimeEnv },
    emptyStringAsUndefined: true,
  });

export type ApiEnv = ReturnType<typeof createApiEnv>;
