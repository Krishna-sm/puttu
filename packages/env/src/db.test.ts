import { describe, expect, it } from "bun:test";

import { createDbEnv } from "./db.js";

describe("createDbEnv", () => {
  it("parses DATABASE_URL and defaults NODE_ENV", () => {
    const url = "postgresql://puttu:puttu@localhost:5432/puttu";
    const env = createDbEnv({ DATABASE_URL: url });

    expect(env.DATABASE_URL).toBe(url);
    expect(env.NODE_ENV).toBe("development");
  });

  it("accepts postgres:// scheme", () => {
    const url = "postgres://puttu:puttu@localhost:5432/puttu";
    expect(createDbEnv({ DATABASE_URL: url }).DATABASE_URL).toBe(url);
  });

  it("throws when DATABASE_URL is missing or empty", () => {
    expect(() => createDbEnv({})).toThrow();
    expect(() => createDbEnv({ DATABASE_URL: "" })).toThrow();
  });

  it.each([
    "not-a-url",
    "https://localhost:5432/puttu",
    "mysql://localhost/db",
  ])("throws when DATABASE_URL is invalid (%s)", (DATABASE_URL) => {
    expect(() => createDbEnv({ DATABASE_URL })).toThrow();
  });
});
