# API Rules (`apps/api` — `krew` Pattern)

`apps/api` is a thin Hono HTTP server. See [apps/api/AGENTS.md](../../apps/api/AGENTS.md) alongside this rule.

## Layout

```text
apps/api/src/
├── app.ts            # createApp(): middleware, /health, public auth routes, /v1/* guarded routes
├── services.ts       # createServices({ db }): builds each feature module via create<Name>Module(db)
├── types.ts          # PublicEnv and AuthenticatedEnv Hono context variables
├── controllers/      # Route factories: create<Resource>Routes(services) + <resource>.test-d.ts
├── middleware/       # Auth/API-key loader, withPolicy(resource, action), validate(target, schema), logger, error handler
└── index.ts          # Server entrypoint
```

## Mandatory Rules

1. **Thin Controllers Only**:
   - Controllers (`src/controllers/*`) only extract validated input, invoke `services.<feature>.<method>(...)`, and return JSON. Never place business logic or DB queries in controllers.
2. **Centralized `validate(target, schema)`**:
   - Validate `json`, `query`, `param`, `header`, and `form` at the route boundary using `validate(target, schema)` and read with `c.req.valid(target)`.
   - **Never** call `.parse()` or `.safeParse()` inside controllers or feature services.
3. **Policy Middleware (`withPolicy`)**:
   - Guard every protected route with `withPolicy(resource, action)` (or scoped API-key scope middleware for `/v1/*`). Never compare role names directly in route handlers.
4. **Strict Contract Typing & `.test-d.ts`**:
   - Every route's request and response shape comes from a strict Zod schema in `@puttu/shared`.
   - Maintain a `<resource>.test-d.ts` file beside each controller pinning request/response types to the contract, and parse responses against schemas in controller tests.
5. **Typed `DomainError` + `mapDomainErrorToHttp`**:
   - Throw `DomainError` subclasses (`ValidationError`, `AuthenticationError`, `AuthorizationError`, `NotFoundError`, `ConflictError`) in feature services.
   - Map them in `app.onError` via `mapDomainErrorToHttp` to a standardized `{ code, message, details? }` payload. Never return ad-hoc error shapes or raw `Error` messages.
6. **Structured Logging**:
   - Use a structured logger with secret redaction—never `console.log`.
7. **Export `AppType`**:
   - Export `type AppType = ReturnType<typeof createApp>` so `apps/web` and SDK clients can leverage Hono RPC (`hc<AppType>`) when needed.
