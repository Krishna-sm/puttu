# UI Rules (`packages/ui` & `apps/web` — `krew` Pattern)

Puttu separates reusable UI primitives (`packages/ui`) from Next.js 16 application routing (`apps/web`). See [packages/ui/AGENTS.md](../../packages/ui/AGENTS.md) and [apps/web/AGENTS.md](../../apps/web/AGENTS.md).

## Component Structure (`packages/ui`)

Every component lives in its own directory under `packages/ui/src/components/<name>/` and ships all five files together:

```text
packages/ui/src/components/<name>/
├── <name>.tsx           # Component implementation
├── <name>.stories.tsx   # Story with a `play` interaction test on every story
├── <name>.mdx           # Usage documentation
├── <name>.test.tsx      # Unit/render test
└── index.ts             # Clean re-export
```

Hooks follow the same co-located pattern under `packages/ui/src/hooks/<name>/`.

## Mandatory UI Rules

1. **Reuse Before Creating**:
   - Always check existing `@puttu/ui` components before writing custom markup in `apps/web`.
2. **Ship Complete Component Bundles**:
   - Any new or modified UI component or hook must update its `.tsx`, `.stories.tsx` (with `play` test), `.mdx`, and `.test.tsx` in the same change.
3. **App Talks Only to API**:
   - `apps/web` UI and client components must never import `@puttu/db`, `@puttu/crypto`, or connect directly to PostgreSQL. All mutations and reads cross typed API contracts.
4. **Permission Gating in UI**:
   - Gate privileged controls with explicit permission components (e.g. `<HasPermission>`), while enforcing real authorization server-side in `apps/api` and Next.js Server Components.
5. **Next.js 16 `proxy.ts`**:
   - Use `apps/web/proxy.ts` (`export function proxy(request: NextRequest)`) for security headers and edge session gates—never legacy `middleware.ts`.
   - Always verify authentication/permissions in each Server Component `page.tsx` or Server Action as defense-in-depth.
6. **Consistent Action Labels**:
   - Keep button labels concise and action-oriented (avoid embedding entity names or mutating labels during loading states; use disabled/spinner states instead).
