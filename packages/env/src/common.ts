import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const commonVars = {
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
};

export const createCommonEnv = (
  runtimeEnv: Record<string, string | undefined> = process.env,
) =>
  createEnv({
    server: commonVars,
    runtimeEnv: { ...runtimeEnv },
    emptyStringAsUndefined: true,
  });

export type CommonEnv = ReturnType<typeof createCommonEnv>;
