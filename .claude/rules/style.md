# Style

- TypeScript, React 19 with the React Compiler: no `useMemo`/`useCallback`/`memo` in new code, no ref writes or impure reads (`Date.now()`, `Math.random()`) during render.
- Tailwind CSS v4 utility classes on the design tokens of `src/styles.css` (`bg-card`, `text-subtle`, `border-border`, `rounded-card`), never raw colours; buttons through `buttonClass()` and cards through `Card` (`#/components/ui`). Shared styles in `src/styles.css` only when a class list repeats.
- Biome: tabs, double quotes, sorted imports (`bunx biome check --write`). Import app code through `#/` (`#/server/<feature>`).
- Match the surrounding code; comment only the non-obvious why.
