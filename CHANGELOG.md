# Changelog

All notable changes to Slick CSS are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before `1.0.0`, minor releases may introduce breaking changes; patch releases never do.

## [0.6.1] - 2026-12-26

### Fixed
- **Core `[hidden]` attribute (`src/base.css`):** added `[hidden]:not([hidden="until-found"]) { display: none !important; }` so native `hidden` reliably hides components and flex/grid utilities (`.sc-field-group`, `.sc-badge`, `.sc-flex`, `.sc-grid`, `.sc-button`, `.sc-card`, etc.) and removed redundant per-component `[hidden]` rules (`-11 B` gzipped).

### Added
- **Theme Builder v2 (`site/theme-builder/` & `scripts/theme-derive.mjs`):**
  - Added **Basic / Advanced** mode toggle: Advanced mode lets users fine-tune all 34 `--sc-*` color tokens across 5 collapsible groups with per-token reset, `Reset all`, live WCAG AA contrast warnings (`Fail` badges), and lossless `Import CSS` / Share URL round-tripping.
  - Added **`Full (34) | Brand only (6)`** export scope toggle (`scope: "brand"` in `deriveTheme`) to emit a minimal 6-token light+dark brand override while leaving neutral surfaces untouched.

## [0.6.0] - 2026-12-25

### Added
- **Navigation Menu (`.sc-navmenu`):** pure nested-HTML desktop dropdown and multi-column mega-menu (`data-sc-navmenu`, `data-sc-navmenu-item`, `data-sc-navmenu-toggle`) with zero per-item IDs, pointer-safe hover with close-intent delay, keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`, `ArrowDown`), and viewport-clamped panels.
- **Mobile Navigation:**
  - Floating bottom-right thumb-zone toggle (`.sc-mobile-toggle`, safe-area aware, hidden at `>= 960px`).
  - Full-screen native `<dialog>` overlay (`dialog.sc-dialog.sc-mobile-overlay`) with pure nested-HTML expandable `<details class="sc-mobile-group">` submenus and a same-spot bottom-right `.sc-mobile-close` button.
  - Optional native-app bottom navigation bar (`.sc-mobile-bar`, `.sc-mobile-bar-item`) that can also launch the full-screen overlay via `data-sc-open`.

## [0.5.2] - 2026-12-25

### Added
- **Centered navbar modifier:** `.sc-navbar-center` mathematically centers `.sc-navbar-nav` (with or without a `<nav>` wrapper) on viewports `>= 960px` using a `1fr auto 1fr` grid while keeping brand left, actions right, and wrapping flex on smaller screens.
- **Interactive Theme Builder:** static offline-ready Theme Builder in the documentation site (`site/theme-builder/`) with live WCAG contrast reporting, light/dark preview, Copy/Download/Import CSS, and shareable URL hash state.

### Changed
- **Description list rhythm:** `.sc-description-list` now applies `20px` bottom margin (`0` on `:last-child`) so stacked metadata lists space cleanly by default.

## [0.5.1] - 2026-12-24

### Added
- **Table alignment modifier:** `.sc-table-top` top-aligns `th` and `td` cells for multi-line rows while keeping `vertical-align: middle` as the default.
- **Description list:** opt-in `.sc-description-list` and `.sc-description-list-divider` styling for `<dl>` metadata lists (uppercase muted `<dt>` labels, flush-left `<dd>` values, optional hairline row dividers, and `.sc-grid` compatibility; bare `<dl>`/`<dd>` defaults remain untouched).

### Fixed
- **Field grid width specificity:** moved `width: 100%` on `.sc-field` and `.sc-field-group` into zero-specificity `:where(.sc-field, .sc-field-group)` so direct children of `.sc-grid.sc-child-width-*` take grid column widths without extra wrapper `<div>` elements.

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
