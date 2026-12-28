# Style

- TypeScript, React 19 with the React Compiler: no `useMemo`/`useCallback`/`memo` in new code, no ref writes or impure reads (`Date.now()`, `Math.random()`) during render.
- Tailwind CSS v4 utility classes on the design tokens of `src/styles.css` (`bg-card`, `text-subtle`, `border-border`, `rounded-card`), never raw colours; buttons through `buttonClass()` and cards through `Card` (`#/components/ui`). Shared styles in `src/styles.css` only when a class list repeats.
- Biome: tabs, double quotes, sorted imports (`bunx biome check --write`). Import app code through `#/` (`#/server/<feature>`).
- Match the surrounding code; comment only the non-obvious why.
- A dropdown is the native `<select>`: `src/styles.css` gives it the fields' look, a thin caret, and, where the browser lets it be styled, its list. Never add a caret icon of its own, set `appearance` or a `background` on it, or wrap it to draw one (the caret would be lost or doubled); a list of your own (`role="listbox"`) only when an option needs more than words, and then it works by keyboard.
