# Changelog

All notable changes to Slick CSS are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before `1.0.0`, minor releases may introduce breaking changes; patch releases never do.

## [0.5.0] - 2026-12-19

First public release of Slick CSS.

### Added
- **Foundation & layout:** OKLCH design tokens (`--sc-*`), `.sc-dark` theming on any ancestor, zero-specificity `:where()` resets (safe alongside existing stylesheets), responsive flexbox grid (`sc-grid`, `sc-width-*`, `sc-child-width-*`, responsive `@s/@m/@l/@xl`), flex, margin, and text utilities.
- **Forms:** classic 36 px buttons, field layout system, inputs, input groups, textareas, native selects (`color-scheme` themed), checkboxes, radios, switches, and accessible custom Select & Combobox (`sc-listbox`) with native `required` validation and `disabled` handling.
- **Dashboard shell & overlays:** collapsible app shell & sidebar (`sc-app`, `sc-sidebar`), cards, badges, tables, pagination, tabs, viewport-fixed floating dropdowns & listboxes (unclipped inside scroll containers and dialogs), native `<dialog>` with backdrop drag protection, and toasts (`dist/slick.min.js`, ~5.4 KB gzip).
- **Optional add-ons:**
  - `dist/slick-table.min.js` (~3.0 KB gzip): client-side Data Table with accent-insensitive filtering, stable text/date/number sorting (including Indonesian currency and accounting formats plus `data-sort-value`), selection, and pagination.
  - `dist/slick-chart.min.js` (~1.9 KB gzip): Chart.js 4 theming with automatic dark-mode and `data-sc-theme` synchronization.
- **Brand theming engine & CLI:** `--sc-highlight`, `--sc-highlight-foreground`, and `--sc-highlight-text` tokens, `.sc-button-highlight`, `.sc-badge-highlight`, `.sc-link`, zero-dependency OKLCH derivation module (`scripts/theme-derive.mjs`), and CLI (`scripts/theme.mjs`) with WCAG contrast checks and `--from` regeneration.
- **Documentation & CI:** complete class/token/JS reference (`docs/REFERENCE.md`), Chromium and WebKit Playwright test suites, and gzip size budgets.
