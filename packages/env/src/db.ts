import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

import { commonVars } from "./common.js";

export const createDbEnv = (
  runtimeEnv: Record<string, string | undefined> = process.env,
) =>
  createEnv({
    server: {
      ...commonVars,
      DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    },
    runtimeEnv: { ...runtimeEnv },
    emptyStringAsUndefined: true,
  });

export type DbEnv = ReturnType<typeof createDbEnv>;
