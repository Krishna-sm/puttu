# puttu

Bun + Turborepo monorepo for Puttu, a centralized multi-provider file management and storage authorization platform. Product ideation, glossary, and design live in [docs/](docs/product.md).

## Layout

| Path                         | What it is                                                                                  |
| :--------------------------- | :------------------------------------------------------------------------------------------ |
| `apps/api`                   | Hono API server (read `apps/api/AGENTS.md` first)                                           |
| `apps/web`                   | Next.js 16 web console with `proxy.ts` (read `apps/web/AGENTS.md` first)                    |
| `packages/db`                | `@puttu/db`: Drizzle schema and Postgres client (`agents/rules/db.md`)                      |
| `packages/ui`                | `@puttu/ui`: web UI components (read `packages/ui/AGENTS.md` first)                         |
| `packages/features/*`        | Feature modules (`packages/features/<name>/server`, `agents/rules/feature-architecture.md`) |
| `packages/shared`            | `@puttu/shared`: shared contracts, DTO schemas, and types                                   |
| `packages/crypto`            | `@puttu/crypto`: encryption, key hashing, path canonicalization, log redaction              |
| `packages/storage`           | `@puttu/storage`: storage provider adapters                                                 |
| `packages/sdk`               | `@puttu/sdk`: developer REST client                                                         |
| `packages/typescript-config` | `@puttu/typescript-config`: shared tsconfig bases                                           |

## Commands

Run from the repo root. Use `bun`/`bunx`, never npm or yarn.

```sh
bun install
bun fmt               # format and organize imports (only formatter/linter: bun fmt)
bun run lint          # verify formatting & import organization via bun fmt --check
bun run typecheck     # type-check all workspaces via bun check
bun run build
bun run dev           # starts Turborepo TUI across apps and packages
bun run db:generate
bun run db:migrate
bun run db:push
```

Run `lint`, `typecheck`, and `build` before considering any change complete.

## Rules

- **Feature-based architecture ([agents/rules/feature-architecture.md](agents/rules/feature-architecture.md))**: Business logic lives inside `packages/features/<name>/server` (repository interface, `Drizzle<Name>Repository`, `<Name>Service`, `create<Name>Module(db)`), never inside `apps/api` controllers or `apps/web` pages.
- **API rules ([agents/rules/api.md](agents/rules/api.md) & [apps/api/AGENTS.md](apps/api/AGENTS.md))**: Validate inputs with `validate(target, schema)` and read via `c.req.valid(target)`. Never call `parse`/`safeParse` inside controllers or feature services. Guard routes with `withPolicy(resource, action)`—never compare role names directly. Throw typed `DomainError` subclasses and map with `mapDomainErrorToHttp`.
- **UI rules ([agents/rules/ui.md](agents/rules/ui.md) & [packages/ui/AGENTS.md](packages/ui/AGENTS.md))**: Reuse existing `@puttu/ui` components before writing custom markup. Each component in `packages/ui/src/components/<name>/` ships `<name>.tsx`, `<name>.stories.tsx` (with a `play` test), `<name>.mdx`, `<name>.test.tsx`, and `index.ts`.
- **Database rules ([agents/rules/db.md](agents/rules/db.md))**: Each feature owns its schema file (`packages/db/src/schema/<feature>.ts`) re-exported from `packages/db/src/schema/index.ts`. Use `buildRowPatch(before, after)` for updates, SQL-first migrations, and explicit projections on tables holding secrets.
- **Zero data leak ([agents/rules/security-zero-leak.md](agents/rules/security-zero-leak.md))**: Never expose raw provider credentials, unhashed API keys, or cross-tenant data in DTOs, responses, client bundles, or logs.

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
