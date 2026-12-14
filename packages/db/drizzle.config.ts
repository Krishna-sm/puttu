import { createDbEnv } from "@puttu/env/db";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: createDbEnv().DATABASE_URL,
  },
  strict: true,
});
