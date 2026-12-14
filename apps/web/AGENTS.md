# web (`apps/web`)

Next.js 16 web console using `proxy.ts`. Read [agents/rules/ui.md](../../agents/rules/ui.md) before adding pages, components, or API calls.

## Rules

- Use `apps/web/proxy.ts` (`export function proxy(request: NextRequest)`) for security headers and edge session gates; never use legacy `middleware.ts`.
- Verify authentication and permissions at each protected Server Component `page.tsx` / Server Action in addition to `proxy.ts`.
- Reuse `@puttu/ui` components before writing custom markup, and talk to the backend through typed API contracts—never import `@puttu/db` or `@puttu/crypto` in client components.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
