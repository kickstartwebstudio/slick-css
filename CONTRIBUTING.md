# Contributing to Slick CSS

Thank you for your interest in contributing to Slick CSS.

## Setup

```bash
npm ci
npx playwright install --with-deps chromium webkit
```

## Build & test

```bash
npm run build                        # rebuild dist/ from src/
npm test                             # build + all Playwright suites (Chromium)
PLAYWRIGHT_BROWSER=webkit npm test   # run all suites in WebKit
npm run release:check                # verify dist/ matches src/
```

All tests must pass in both Chromium and WebKit, and `dist/` must be rebuilt and committed alongside any `src/` change.

## Design principles

1. **One class = a finished component.** `<div class="sc-card">` should look complete without extra helper classes.
2. **Strict naming.** Classes start with `sc-`, CSS variables with `--sc-`, and JS hooks with `data-sc-`.
3. **No `@layer` and zero-specificity resets.** Element defaults stay in `:where(...)` inside `src/base.css` so Slick CSS coexists cleanly with other stylesheets.
4. **Zero runtime dependencies.** Core CSS and JS have no external runtime dependencies. Chart.js 4 (MIT) is the only optional peer dependency and is never bundled.
5. **Security & accessibility.** Never use `innerHTML`, `eval`, or inline event handlers with user data; insert dynamic text via `textContent`. Maintain keyboard navigation and ARIA attributes on interactive controls.
6. **Size discipline.** Respect the gzip budgets in `test/budgets.json`.
7. **Permissive licenses only.** Any development dependency must use MIT or Apache-2.0.

## Pull requests

- Keep changes focused and include automated tests for new behaviour or bug fixes.
- Use clear, self-contained commit messages describing the change.
- Update `docs/REFERENCE.md` and `CHANGELOG.md` for any new public token, class, or attribute.
