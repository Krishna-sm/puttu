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
  if (normalized === "packages/env" || normalized.startsWith("packages/env/")) {
    return true;
  }
  if (normalized.endsWith("/next-env.d.ts") || normalized === "next-env.d.ts") {
    return true;
  }
  return false;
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
  if (node.type === "MemberExpression") {
    const prop = getStaticPropertyName(node);
    return (
      prop === "process" &&
      node.object.type === "Identifier" &&
      (node.object.name === "globalThis" || node.object.name === "global")
    );
  }
  return false;
}

export function findEnvViolations(
  filePath: string,
  sourceText: string,
): EnvViolation[] {
  const result = parseSync(filePath, sourceText);
  const violations: EnvViolation[] = [];

  for (const span of result.module.importMetas) {
    const { line, column } = getLineAndColumn(sourceText, span.start);
    violations.push({
      filePath,
      line,
      column,
      rule: "no-direct-import-meta",
      message:
        "Direct use of `import.meta` is forbidden; import validated env vars from `@puttu/env/*` instead.",
    });
  }

  const visitor = new Visitor({
    MemberExpression(node) {
      if (
        isProcessReference(node.object) &&
        getStaticPropertyName(node) === "env"
      ) {
        const { line, column } = getLineAndColumn(sourceText, node.start);
        violations.push({
          filePath,
          line,
          column,
          rule: "no-direct-process-env",
          message:
            "Direct use of `process.env` is forbidden; import validated env vars from `@puttu/env/*` instead.",
        });
      }
    },
    VariableDeclarator(node) {
      if (node.id.type === "ObjectPattern" && isProcessReference(node.init)) {
        for (const prop of node.id.properties) {
          if (prop.type === "Property") {
            const keyName =
              prop.key.type === "Identifier"
                ? prop.key.name
                : prop.key.type === "Literal" &&
                    typeof prop.key.value === "string"
                  ? prop.key.value
                  : null;
            if (keyName === "env") {
              const { line, column } = getLineAndColumn(sourceText, prop.start);
              violations.push({
                filePath,
                line,
                column,
                rule: "no-direct-process-env",
                message:
                  "Destructuring `env` from `process` is forbidden; import validated env vars from `@puttu/env/*` instead.",
              });
            }
          } else if (prop.type === "RestElement") {
            const { line, column } = getLineAndColumn(sourceText, prop.start);
            violations.push({
              filePath,
              line,
              column,
              rule: "no-direct-process-env",
              message:
                "Spreading `process` is forbidden; import validated env vars from `@puttu/env/*` instead.",
            });
          }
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
        if (IGNORED_DIRS.has(entry.name) || isIgnoredRelativePath(relPath)) {
          continue;
        }
        walk(fullPath);
      } else if (entry.isFile()) {
        if (
          SCANNED_EXTENSIONS.has(path.extname(entry.name)) &&
          !isIgnoredRelativePath(relPath)
        ) {
          files.push(fullPath);
        }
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
  const rootDir = process.cwd();
  const violations = lintWorkspaceEnv(rootDir);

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
