# api (`apps/api`)

Hono API server. Read [agents/rules/api.md](../../agents/rules/api.md) and [agents/rules/feature-architecture.md](../../agents/rules/feature-architecture.md) before writing routes, validation, or database queries.

## Layout

| Path                | What it is                                                                                          |
| :------------------ | :-------------------------------------------------------------------------------------------------- |
| `src/app.ts`        | `createApp`: middleware, public routes (`/health`) and guarded `/v1/*` routes                       |
| `src/services.ts`   | `createServices({ db })`: builds each feature module via `create<Name>Module(db)`                   |
| `src/controllers/*` | Route factories (`create<Resource>Routes(services)`) that call feature services and return JSON     |
| `src/middleware/*`  | Auth / API-key loader, `withPolicy`, `validate`, redacted request logging, and global error handler |
| `src/types.ts`      | `PublicEnv` and `AuthenticatedEnv` Hono context variables                                           |

Business logic lives inside `packages/features/<name>/server`, never in this app: a `<Name>Repository` interface, a `Drizzle<Name>Repository`, a `<Name>Service` class, and `create<Name>Module(db)` wiring them.

## Rules

- Validate every input with `validate(target, schema)` and read it with `c.req.valid(target)`. Never call `parse`/`safeParse` in a controller or a feature service.
- Guard every protected route with `withPolicy(resource, action)` (or scoped API-key scope checks). Never compare role names directly.
- Pin each route's request and response types with a `.test-d.ts` file beside the controller and parse controller test responses against `@puttu/shared` schemas.
- Throw typed `DomainError` subclasses (`NotFoundError`, `ValidationError`, `ConflictError`, `AuthenticationError`, `AuthorizationError`) and map them via `mapDomainErrorToHttp`. Never return ad-hoc error shapes.
- Use `buildRowPatch(before, after)` for Drizzle `.set(patch)` updates and structured redacted logging (never raw `console.log` with secrets).
