import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

import { commonVars } from "./common.js";

export type WebRuntimeEnv = Record<
  "NODE_ENV" | "NEXT_PUBLIC_API_URL",
  string | undefined
>;

export const createWebEnv = (
  runtimeEnv: Partial<WebRuntimeEnv> = {
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
) =>
  createEnv({
    shared: commonVars,
    client: {
      NEXT_PUBLIC_API_URL: z.url({ protocol: /^https?$/ }),
    },
    runtimeEnv: {
      NODE_ENV: runtimeEnv.NODE_ENV,
      NEXT_PUBLIC_API_URL: runtimeEnv.NEXT_PUBLIC_API_URL,
    },
    emptyStringAsUndefined: true,
  });

export type WebEnv = ReturnType<typeof createWebEnv>;
