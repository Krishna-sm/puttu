import { describe, expect, it } from "bun:test";

import { createApiEnv } from "./api.js";

const valid = {
  NODE_ENV: "production",
  API_PORT: "4100",
  DATABASE_URL: "postgresql://puttu:puttu@localhost:5432/puttu",
  LOG_LEVEL: "warn",
};

describe("createApiEnv", () => {
  it("parses a complete environment", () => {
    const env = createApiEnv(valid);

    expect(env.NODE_ENV).toBe("production");
    expect(env.API_PORT).toBe(4100);
    expect(env.DATABASE_URL).toBe(valid.DATABASE_URL);
    expect(env.LOG_LEVEL).toBe("warn");
  });

  it("applies defaults when optional vars are unset or empty", () => {
    const env = createApiEnv({
      DATABASE_URL: valid.DATABASE_URL,
      API_PORT: "",
      LOG_LEVEL: "",
    });

    expect(env.NODE_ENV).toBe("development");
    expect(env.API_PORT).toBe(4000);
    expect(env.LOG_LEVEL).toBe("info");
  });

  it("throws when DATABASE_URL is missing", () => {
    expect(() => createApiEnv({ ...valid, DATABASE_URL: undefined })).toThrow();
  });

  it.each(["0", "-1", "65536", "abc"])(
    "throws when API_PORT is invalid (%s)",
    (API_PORT) => {
      expect(() => createApiEnv({ ...valid, API_PORT })).toThrow();
    },
  );

  it.each(["debug", "info", "warn", "error"])(
    "accepts LOG_LEVEL=%s",
    (LOG_LEVEL) => {
      expect(createApiEnv({ ...valid, LOG_LEVEL }).LOG_LEVEL).toBe(
        LOG_LEVEL as "debug" | "info" | "warn" | "error",
      );
    },
  );

  it("throws on invalid LOG_LEVEL or NODE_ENV", () => {
    expect(() => createApiEnv({ ...valid, LOG_LEVEL: "trace" })).toThrow();
    expect(() => createApiEnv({ ...valid, NODE_ENV: "staging" })).toThrow();
  });
});
