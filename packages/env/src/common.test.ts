import { describe, expect, it } from "bun:test";

import { createCommonEnv } from "./common.js";

describe("createCommonEnv", () => {
  it("defaults NODE_ENV to development when unset or empty", () => {
    expect(createCommonEnv({}).NODE_ENV).toBe("development");
    expect(createCommonEnv({ NODE_ENV: "" }).NODE_ENV).toBe("development");
  });

  it.each(["development", "test", "production"])(
    "accepts NODE_ENV=%s",
    (NODE_ENV) => {
      expect(createCommonEnv({ NODE_ENV }).NODE_ENV).toBe(
        NODE_ENV as "development" | "test" | "production",
      );
    },
  );

  it("throws on invalid NODE_ENV", () => {
    expect(() => createCommonEnv({ NODE_ENV: "staging" })).toThrow();
  });
});
