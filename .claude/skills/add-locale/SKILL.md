---
name: add-locale
description: Add, remove or change a language of this app (e.g. add Japanese "ja", drop one, change the default) across the locale list, the Lingui config and the translation catalogs. Use when the user asks for the app in another language, or for a multilingual app.
---

# Add or remove a locale

The app ships in English only. Add a language only when the user asks for it.

Locale codes must be **exactly two lowercase letters** (`ja`, `fr`, `de`). The URL prefix matcher in `@dkgking/lingui-start` only accepts `/[a-z]{2}/`, so `zh-TW` or `pt-BR` will not route. If two variants of one language are needed, that needs a library change first: stop and say so.

The default locale (`en`) has no URL prefix and its catalog is the Lingui source. Every other locale is served under its prefix (`/ja`, `/ja/about`).

## Add a locale (example: `ja`)

1. **`src/libs/locales.ts`**: add an entry. `nativeName` is shown in the language switcher.
   ```ts
   { code: "ja", name: "Japanese", nativeName: "日本語" },
   ```
2. **`lingui.config.ts`**: add `"ja"` to `locales`.
3. **Catalog**: run `bun run i18n:extract`. It creates `src/locales/ja.json` with empty values. Translate every entry (see the `i18n-lingui` skill).
4. The language switcher in `src/layouts/AppLayout.tsx` appears by itself once there are two locales. Nothing else to change.

## Remove a locale (example: `ja`)

1. Remove it from `src/libs/locales.ts` and `lingui.config.ts`.
2. Delete `src/locales/ja.json`.
3. `grep -rn '"ja"\|/ja/' src` to catch leftovers.

## Verify

```bash
bun run i18n:check        # every catalog complete
bun run verify
```

Then open `/ja` and another page under it (`/ja/about`): the text is translated, `<html lang>` is `ja`, and the language switcher moves between `/about` and `/ja/about`. `/en/about` redirects to `/about`.

Note: `Intl` formats dates per locale (`formatDate` in `src/libs/intl.ts`). For example, `th` uses the Buddhist calendar year by default. To force Gregorian, pass a locale such as `th-TH-u-ca-gregory`.
