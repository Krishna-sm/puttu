import { describe, expect, test } from "bun:test";
import path from "node:path";

import { findEnvViolations, lintWorkspaceEnv } from "./lint-env.js";

describe("lint-env rule", () => {
  test("flags direct process.env access patterns", () => {
    const sample = [
      "const a = process.env.DATABASE_URL;",
      'const b = process["env"].API_PORT;',
      "const c = process?.env?.NODE_ENV;",
      "const d = globalThis.process.env.LOG_LEVEL;",
      "const { env } = process;",
    ].join("\n");

    const violations = findEnvViolations("apps/api/src/sample.ts", sample);
    expect(violations).toHaveLength(5);
    expect(violations.every((v) => v.rule === "no-direct-process-env")).toBe(
      true,
    );
  });

  test("flags direct import.meta usage patterns", () => {
    const sample = [
      "const a = import.meta.env.VITE_API;",
      "const b = import.meta.url;",
      "const { env } = import.meta;",
    ].join("\n");

    const violations = findEnvViolations("apps/web/src/sample.ts", sample);
    expect(violations).toHaveLength(3);
    expect(violations.every((v) => v.rule === "no-direct-import-meta")).toBe(
      true,
    );
  });

  test("ignores comments, string literals, and @puttu/env imports", () => {
    const sample = [
      "// Do not use process.env or import.meta directly",
      'import { env } from "@puttu/env/api";',
      'const msg = "Never read process.env or import.meta.env";',
      "export const port = env.API_PORT;",
    ].join("\n");

    const violations = findEnvViolations("apps/api/src/clean.ts", sample);
    expect(violations).toHaveLength(0);
  });

  test("passes across the current Puttu workspace", () => {
    const rootDir = path.resolve(__dirname, "..");
    const violations = lintWorkspaceEnv(rootDir);
    expect(violations).toEqual([]);
  });
});
