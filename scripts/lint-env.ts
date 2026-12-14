import fs from "node:fs";
import path from "node:path";

import { type Node, parseSync, Visitor } from "oxc-parser";

export interface EnvViolation {
  filePath: string;
  line: number;
  column: number;
  rule: "no-direct-process-env" | "no-direct-import-meta";
  message: string;
}

const SCANNED_ROOTS = ["apps", "packages"] as const;
const SCANNED_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
]);
const IGNORED_DIRS = new Set([
  "node_modules",
  "dist",
  ".next",
  ".turbo",
  "coverage",
  "drizzle",
]);

function isIgnoredRelativePath(relPath: string): boolean {
  const normalized = relPath.split(path.sep).join("/");
  return (
    normalized === "packages/env" ||
    normalized.startsWith("packages/env/") ||
    normalized === "next-env.d.ts" ||
    normalized.endsWith("/next-env.d.ts")
  );
}

function getLineAndColumn(
  sourceText: string,
  offset: number,
): { line: number; column: number } {
  let line = 1;
  let lastLineStart = 0;
  for (let i = 0; i < offset && i < sourceText.length; i += 1) {
    if (sourceText.charCodeAt(i) === 10) {
      line += 1;
      lastLineStart = i + 1;
    }
  }
  return { line, column: offset - lastLineStart + 1 };
}

function getStaticPropertyName(node: {
  computed?: boolean;
  property: Node;
}): string | null {
  if (!node.computed && node.property.type === "Identifier") {
    return node.property.name;
  }
  if (node.computed && node.property.type === "Literal") {
    return typeof node.property.value === "string" ? node.property.value : null;
  }
  return null;
}

function isProcessReference(node: Node | null | undefined): boolean {
  if (!node) return false;
  if (node.type === "Identifier") {
    return node.name === "process";
  }
  if (node.type !== "MemberExpression") {
    return false;
  }
  return (
    getStaticPropertyName(node) === "process" &&
    node.object.type === "Identifier" &&
    (node.object.name === "globalThis" || node.object.name === "global")
  );
}

export function findEnvViolations(
  filePath: string,
  sourceText: string,
): EnvViolation[] {
  const result = parseSync(filePath, sourceText);
  const violations: EnvViolation[] = [];

  const report = (
    offset: number,
    rule: EnvViolation["rule"],
    message: string,
  ) => {
    const { line, column } = getLineAndColumn(sourceText, offset);
    violations.push({ filePath, line, column, rule, message });
  };

  for (const span of result.module.importMetas) {
    report(
      span.start,
      "no-direct-import-meta",
      "Direct use of `import.meta` is forbidden; import validated env vars from `@puttu/env/*` instead.",
    );
  }

  const visitor = new Visitor({
    MemberExpression(node) {
      if (
        isProcessReference(node.object) &&
        getStaticPropertyName(node) === "env"
      ) {
        report(
          node.start,
          "no-direct-process-env",
          "Direct use of `process.env` is forbidden; import validated env vars from `@puttu/env/*` instead.",
        );
      }
    },
    VariableDeclarator(node) {
      if (node.id.type !== "ObjectPattern" || !isProcessReference(node.init)) {
        return;
      }
      for (const prop of node.id.properties) {
        if (prop.type === "RestElement") {
          report(
            prop.start,
            "no-direct-process-env",
            "Spreading `process` is forbidden; import validated env vars from `@puttu/env/*` instead.",
          );
          continue;
        }
        if (
          getStaticPropertyName({
            computed: prop.computed,
            property: prop.key,
          }) === "env"
        ) {
          report(
            prop.start,
            "no-direct-process-env",
            "Destructuring `env` from `process` is forbidden; import validated env vars from `@puttu/env/*` instead.",
          );
        }
      }
    },
  });

  visitor.visit(result.program);

  return violations.sort((a, b) =>
    a.line === b.line ? a.column - b.column : a.line - b.line,
  );
}

function collectSourceFiles(rootDir: string): string[] {
  const files: string[] = [];

  function walk(dir: string) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(rootDir, fullPath);

      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name) && !isIgnoredRelativePath(relPath)) {
          walk(fullPath);
        }
        continue;
      }
      if (
        entry.isFile() &&
        SCANNED_EXTENSIONS.has(path.extname(entry.name)) &&
        !isIgnoredRelativePath(relPath)
      ) {
        files.push(fullPath);
      }
    }
  }

  for (const root of SCANNED_ROOTS) {
    walk(path.join(rootDir, root));
  }

  return files;
}

export function lintWorkspaceEnv(rootDir: string): EnvViolation[] {
  const violations: EnvViolation[] = [];
  for (const filePath of collectSourceFiles(rootDir)) {
    const relPath = path.relative(rootDir, filePath);
    const sourceText = fs.readFileSync(filePath, "utf8");
    violations.push(...findEnvViolations(relPath, sourceText));
  }
  return violations;
}

if (process.argv[1]?.endsWith("lint-env.ts")) {
  const violations = lintWorkspaceEnv(process.cwd());

  if (violations.length > 0) {
    for (const v of violations) {
      console.error(
        `${v.filePath}:${v.line}:${v.column} [${v.rule}] ${v.message}`,
      );
    }
    console.error(
      `\nFound ${violations.length} direct environment access violation(s).`,
    );
    process.exit(1);
  }

  console.info("lint:env passed (no direct process.env or import.meta usage).");
}
