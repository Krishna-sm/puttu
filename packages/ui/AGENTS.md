# @puttu/ui (`packages/ui`)

Web components. Read [agents/rules/ui.md](../../agents/rules/ui.md) before using, changing, or adding a component.

Each component lives in `src/components/<name>/`, with `<name>.tsx`, `<name>.stories.tsx` (including a `play` test on every story), `<name>.mdx`, `<name>.test.tsx`, and an `index.ts` re-export. Hooks follow the same pattern in `src/hooks/<name>/`. A new or changed component or hook ships all of these together in the same PR.
