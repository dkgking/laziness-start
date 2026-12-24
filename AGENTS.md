# AGENTS.md

Guide for coding agents working in this repository. Read it, and `.claude/rules/`, before changing code.

## What this is

A server-rendered web app:

- **TanStack Start** (React 19, SSR, file-based routing, server functions) with the **React Compiler**
- **Nitro** builds the server (`.output/`), run with Node
- **Lingui** for every visible string, through `@dkgking/lingui-start` (language in the URL); **English only** until the user asks for more
- **Tailwind CSS v4**, **zod**, **Biome**, **bun**

## The starter page

`src/routes/{-$locale}/index.tsx` is the template's **starter page**: a note to the app's owner, marked `laziness:starter` at its top. It is not part of the app. **In the first round that builds the user's app, replace the whole file** with the app's own home screen (keep the route, `/`), and set `siteName` in `src/libs/site.ts`. `bun run verify` fails while any file still holds the marker, outside `*.md` and the tool and build folders (`bun run check:starter`), and Studio runs the same check when you end: it hands the result back to you until the marker is gone.

Nothing else in the template is an example: the header, footer, `NotFound`, `ErrorPage`, and the tokens in `src/styles.css` are the frame every app keeps.

## The pages of an app

Build the screens the request needs, never a page the user did not ask for and the app does not need. Name every one in the first round's plan before you start.

| Page | Route file | When |
| --- | --- | --- |
| Home: the app's main screen or a short front page | `src/routes/{-$locale}/index.tsx` | always (it replaces the starter) |
| One screen per task the user names | `src/routes/{-$locale}/<task>.tsx` | always |
| A list of records | `src/routes/{-$locale}/<things>/index.tsx` | when the app keeps records |
| A record's detail | `src/routes/{-$locale}/<things>/$id.tsx` | when a record has more than a row shows |
| A form for each thing it saves | on the list page, or `<things>/new.tsx` | when users add or change data |
| Settings | `src/routes/{-$locale}/settings.tsx` | when the app has preferences |
| Not found, error | `src/components/NotFound.tsx`, `ErrorPage.tsx` | already there |

Every screen with data has its loading, empty, and error states, a title and description through `seo()`, and a link in `navItems` (`src/layouts/AppLayout.tsx`) when it is a top-level page. A complete list page with a form and server functions, to copy: `.claude/skills/add-server-function/SKILL.md` ("A complete list page").

## The look

The tokens in `src/styles.css` (`@theme`) are the app's colours, fonts, and radii, light and dark: `bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-subtle`, `border-border`, `bg-primary` / `text-primary-foreground`, `text-primary-strong`, `text-danger`, `rounded-card`, `rounded-field`. Use them, never raw colours. Buttons: `buttonClass("primary" | "strong" | "quiet")` and cards: `Card`, both in `src/components/ui.tsx`. Inputs, selects, and textareas already have one field style, with their own border token (`border-field-border`, strong enough to see). Change the look by changing the tokens (the user's colours, fonts), not class by class. The footer's "Made with Laziness" line stays unless the user asks to take it away; then set `MADE_WITH_LAZINESS = false` in `src/libs/site.ts`.

## Working in Web Studio

- The project is in `/workspace`. Change it in place; never start a second project beside it or start the app over.
- Never commit, push, or touch `.git`: Studio commits each round itself.
- `.laziness/preview.json` says how Studio shows the app: when you end it runs `bun run build` and opens the production server (`start`, what the user gets), and while you work it runs the `live` dev server on `$PORT`, which follows your edits as you save them and is paused while you install, build, or check. Keep `bun run dev` and `bun run build` working.
- Studio starts and stops these servers itself. Never start another dev server (`bun dev`, `vite dev`) or the production server (`bun run start`, `node .output/server/index.mjs`, on any port), and never wait for one: each holds hundreds of MB beside it.
- Never open a browser (Playwright, Chromium) to look at the app: Studio opens it when you end, takes its screenshots, and tells you what failed on the page.
- `/workspace/.cache` holds the package managers' caches: never format, lint, search, or delete it.
- The sandbox's memory is small and shared by everything running in it: you, the preview, and the build. Run one heavy command at a time (install, typecheck, build, verify), never in the background or side by side.
- English only, unless the user asks for other languages or a multilingual app: then follow `.claude/skills/add-locale/SKILL.md`.

## Commands

| Task | Command |
|---|---|
| Dev server (port 3000; not in Web Studio) | `bun dev` |
| Type check | `bun run typecheck` |
| Lint + format check | `bun run check` (`bun run check:fix` to fix) |
| Extract UI strings into catalogs | `bun run i18n:extract` |
| Fail if any translation is missing | `bun run i18n:check` |
| Production build | `bun run build` |
| Run the production build (not in Web Studio) | `PORT=3000 bun run start` |
| Fail while the starter page is still here | `bun run check:starter` |
| The starter check, the build (it writes `src/routeTree.gen.ts`, which the type check reads), then every check above | `bun run verify` |

**Before you say a change is done**, run `bun run verify` once, at the end (not after every file), and fix what it reports.

## Layout

```
src/
  routes/
    __root.tsx            # html shell, head
    {-$locale}/           # every page lives here (optional locale prefix)
      route.tsx           # validates the locale, puts it in context
      index.tsx           # home: the starter page until the first round replaces it
  server/                 # server functions (createServerFn), one file per feature; made with the first one
  layouts/AppLayout.tsx   # header, nav, language switcher (shown with 2+ locales), footer
  components/             # NotFound and ErrorPage (the router's defaults), ui.tsx (buttons, Card), LazinessMark (the footer's mark)
  libs/
    locales.ts            # locale list (framework-free)
    i18n.ts               # Lingui + router integration (LocalizedLink, useLocale, …)
    intl.ts               # number and date formatting
    seo.ts, site.ts       # seo() for each page's head; site name, address (VITE_SITE_URL), MADE_WITH_LAZINESS
  locales/<locale>.json   # Lingui catalogs (en.json is the source)
  server.tsx              # server entry: /en/... → / redirects
  start.ts                # request middleware (CSRF for server functions, locale cookie)
  styles.css              # Tailwind and the design tokens (light and dark)
public/                   # static files (favicon.svg)
.laziness/                # Web Studio: preview command, template card, check-starter.sh
```

## Rules

The must-follow rules are in `.claude/rules/`: `routing.md`, `server-functions.md`, `i18n.md`, `style.md`. In short:

- Pages under `src/routes/{-$locale}/`, linked with `LocalizedLink`.
- Data only through server functions in `src/server/`, input checked with zod; secrets only in server code.
- Every visible string through `i18n._()`; dates and numbers through `#/libs/intl`.
- `src/routeTree.gen.ts` is generated: never edit it.

## Task guides

Step-by-step guides in `.claude/skills/` (also at `.agents/skills/`, the same folder); read the one that matches the task before starting it:

| Task | Guide |
|---|---|
| Add a page / route | `.claude/skills/add-page/SKILL.md` |
| Read or change data on the server | `.claude/skills/add-server-function/SKILL.md` |
| Add or remove a language | `.claude/skills/add-locale/SKILL.md` |
| UI text and translations (house rules) | `.claude/skills/i18n-lingui/SKILL.md` |
| Client-side global state (Zustand) | `.claude/skills/zustand-store/SKILL.md` |
| Deploy (Node, Vercel, Netlify, Cloudflare) | `.claude/skills/deploy/SKILL.md` |
| Review the UI (accessibility, forms, focus, motion) | `.claude/skills/web-design-guidelines/SKILL.md` |

## React

- The React Compiler memoizes: never write `useMemo`, `useCallback`, or `memo`; never write to a ref (`ref.current`) or read `Date.now()` / `Math.random()` during render.
- Load a page's data in its `loader`, never in `useEffect`. Start independent reads together (`Promise.all`), not one after another.
- Keep state where it is used; derive what can be derived instead of storing it. Server data lives in the loader, never copied into state or a store.
- A component takes plain props; split one that does two jobs. Pass a variant as a prop (`look="quiet"`), not a boolean per style.
- Import from the file that defines a thing, not from a barrel. Add no library the project does not have unless the task needs it.
