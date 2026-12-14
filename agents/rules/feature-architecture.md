# Feature-Based Architecture (`krew` Pattern)

Business logic lives inside self-contained feature packages (`packages/features/<name>/`), never in `apps/api` controllers or `apps/web` route components.

## Feature Directory Layout

```text
packages/features/<name>/
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── server/
    ├── dtos/           # Request/response/domain DTO types & mappers
    ├── repositories/   # <Name>Repository interface + Drizzle<Name>Repository
    ├── services/       # <Name>Service class (pure business rules)
    └── index.ts        # create<Name>Module(db) factory wiring repo + service
```

Optional client exports (UI hooks or permission-gated helpers) live under `client/` when needed by `apps/web`, with zero server/DB imports.

## Rules

1. **Repository Interface + Drizzle Implementation**:
   - Define a clean `<Name>Repository` interface in `server/repositories/` and implement `Drizzle<Name>Repository` against `Database` from `@puttu/db`.
   - Services depend on the repository interface, making business rules unit-testable with in-memory fakes without a live database.
2. **Module Factory (`create<Name>Module(db)`)**:
   - Export `create<Name>Module(db)` from `server/index.ts` so `apps/api/src/services.ts` wires all feature modules in one place.
3. **Contracts Own Shapes & Enums**:
   - Request, response, and domain enums live in shared contract schemas (`@puttu/shared`), never coupled to Drizzle `pgEnum` internals. Only `@puttu/db` maintains `pgEnum` definitions matching those contracts.
4. **No Cross-Feature Table Coupling**:
   - Features communicate through public service methods or module boundaries, never by importing another feature's internal Drizzle repository directly.
5. **Typed & Testable by Default**:
   - Every feature ships unit tests for `<Name>Service` (mock/in-memory repo) and typed boundary tests without relying on `as any`.
