import { createDbEnv } from "@puttu/env/db";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema/index.js";

export type PuttuDb = ReturnType<typeof createDb>;

export function createDb(databaseUrl: string) {
  const client = postgres(databaseUrl, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  return drizzle(client, { schema });
}

let cachedDb: PuttuDb | null = null;

export function getDb(): PuttuDb {
  if (!cachedDb) {
    cachedDb = createDb(createDbEnv().DATABASE_URL);
  }
  return cachedDb;
}
