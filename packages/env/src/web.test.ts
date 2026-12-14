import { describe, expect, it } from "bun:test";

import { createWebEnv } from "./web.js";

const valid = {
  NODE_ENV: "production",
  NEXT_PUBLIC_API_URL: "https://api.puttu.dev",
};

describe("createWebEnv", () => {
  it("parses a complete web environment", () => {
    const env = createWebEnv(valid);

    expect(env.NODE_ENV).toBe("production");
    expect(env.NEXT_PUBLIC_API_URL).toBe(valid.NEXT_PUBLIC_API_URL);
  });

  it("defaults NODE_ENV to development when unset or empty", () => {
    const env = createWebEnv({
      NODE_ENV: "",
      NEXT_PUBLIC_API_URL: valid.NEXT_PUBLIC_API_URL,
    });

    expect(env.NODE_ENV).toBe("development");
  });

  it.each([undefined, "", "not-a-url", "ftp://api.puttu.dev"])(
    "throws when NEXT_PUBLIC_API_URL is invalid (%s)",
    (NEXT_PUBLIC_API_URL) => {
      expect(() => createWebEnv({ ...valid, NEXT_PUBLIC_API_URL })).toThrow();
    },
  );
});
