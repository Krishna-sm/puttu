# Puttu

An open-source, centralized file management and storage authorization platform. Connect external storage providers once, organize access with folder-confined and expiry-enforced API keys, and manage file lifecycles through a clean, zero-leak control plane and API.

## Why Puttu?

- **One Control Plane, Multiple Providers**: Connect object storage, media platforms, and managed buckets under a single authorization model.
- **Scoped Organization & Expiry**: Issue API keys bound to specific folders/prefixes, file size and MIME constraints, permission scopes, and automatic TTL expiration.
- **Zero-Leak Security**: Provider credentials stay encrypted at rest and never leave server boundaries; callers only hold scoped Puttu API keys.
- **Open Source & Modular**: Structured for clear boundaries, strict typing, and high testability so anyone can contribute features, adapters, or tests.

## Documentation

- [`docs/product.md`](docs/product.md) — Product problem, ideations, and expected outcomes
- [`docs/glossary.md`](docs/glossary.md) — Shared domain terminology
- [`docs/design.md`](docs/design.md) — System concepts, security invariants, and testability goals

## Repository Layout

- `apps/web` — Web control plane (Next.js 16)
- `apps/api` — HTTP API server (Hono)
- `packages/*` — Shared building blocks (database connection, contracts, UI, tooling configs)
- `agents/` — Engineering conventions and architectural rules for contributors and AI agents

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (`>= 1.4`)

### Local Setup

```bash
cp .env.example .env
bun install
docker compose up -d postgres
bun run dev
```

### Common Commands

```bash
bun run dev           # Start apps and packages in Turborepo TUI
bun run build         # Build all apps and packages
bun run typecheck     # Type-check all workspaces (via bun check)
bun run lint          # Check formatting & import order (via bun fmt --check)
bun fmt               # Format & organize imports across the repository
```

## Contributing

Contributions are welcome! Before adding features, routes, UI components, or database changes:

1. Read [`docs/product.md`](docs/product.md) and [`docs/design.md`](docs/design.md) to align on expected behavior.
2. Follow the repository conventions in [`AGENTS.md`](AGENTS.md) and [`agents/README.md`](agents/README.md).
3. Ensure `bun run typecheck`, `bun run lint`, and `bun run build` pass cleanly before opening a pull request.
