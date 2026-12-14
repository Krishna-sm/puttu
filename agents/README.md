# Puttu Agent Rules Index

Engineering rules following the `krishna-sm/krew` monorepo pattern for **API**, **UI**, **DB**, and **Feature-based Architecture**, plus Puttu's zero-leak security rules.

- **[../AGENTS.md](../AGENTS.md)** — Root layout, commands, and mandatory rules
- **[rules/feature-architecture.md](rules/feature-architecture.md)** — Feature module structure (`packages/features/<name>/server`)
- **[rules/api.md](rules/api.md)** — Hono API controllers, `services.ts`, `validate`, `withPolicy`, `DomainError`
- **[rules/ui.md](rules/ui.md)** — `@puttu/ui` component bundle & `apps/web` Next.js 16 conventions
- **[rules/db.md](rules/db.md)** — `@puttu/db` Drizzle schema-per-feature, `createDb`, `buildRowPatch`, migrations
- **[rules/security-zero-leak.md](rules/security-zero-leak.md)** — Zero data leak invariants across boundaries
