# Contributor Guide (Slick CSS)

Technical conventions for working in this repository.

## Structure

- `src/*.css` — modular source stylesheets concatenated by `build.mjs` into `dist/slick.css` and `dist/slick.min.css`.
- `src/slick.js` — core interactive runtime (vanilla ES2018 IIFE, global `document` event delegation, exposes `window.SlickCSS`).
- `src/slick-table.js`, `src/slick-chart.js` — optional add-ons built into `dist/`.
- `scripts/theme-derive.mjs` — pure ES module (zero dependencies, zero Node or DOM APIs so it runs identically in Node and browsers).
- `scripts/theme.mjs` — zero-dependency CLI for generating `[data-sc-theme="..."]` stylesheets.
- `test/` — HTML contract fixtures, Playwright suites (`verify`, `forms`, `shell`, `data`, `fixes`, `theme`), and `budgets.json`.
- `docs/REFERENCE.md` — user-facing class, token, attribute, theming, and JS API documentation.

## Commands

```bash
npm run build
npm test
PLAYWRIGHT_BROWSER=webkit npm test
npm run release:check
```

## Rules

- **Public contract:** `sc-*` classes, `--sc-*` tokens, and `data-sc-*` attributes follow SemVer. Do not rename or remove them casually.
- **No `@layer`:** keep element defaults in `:where(...)` in `src/base.css`.
- **No runtime dependencies:** keep `dist/` dependency-free (Chart.js 4 is a peer dependency only, never bundled).
- **No unsafe DOM/JS:** never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, storage, or network requests in `src/`.
- **Version sync:** `package.json` `"version"` and `version:` in `src/slick.js` must match (`build.mjs` enforces this).
- **Budgets:** never weaken tests or raise `test/budgets.json` to make a check pass.
- **Always rebuild `dist/`:** `npm run release:check` must exit 0 before committing.
