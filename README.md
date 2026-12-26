# Slick CSS

A lightweight, zero-build CSS framework with a flexible flexbox grid and clean neutral components, in plain HTML.

**Version:** 0.6.1 · Zero build step · Plain HTML · MIT License

## Ground rules

1. One class on a plain element gives a finished component (`<div class="sc-card">`).
2. Modifiers only change things (`sc-button-destructive`).
3. Every class is prefixed `sc-`; every CSS variable `--sc-`.
4. Predictable flexbox layout classes (`sc-grid`, `sc-width-1-3@s`) paired with crisp neutral component styling.
5. Users need no build step: one `<link>`, plus one optional `<script>` for interactive components.
6. Only permissively licensed (MIT, Apache-2.0) dependencies.

## Usage

### Install (jsDelivr)

**Pinned release (recommended for production):**
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/kickstartwebstudio/slick-css@0.6.1/dist/slick.min.css">
<script src="https://cdn.jsdelivr.net/gh/kickstartwebstudio/slick-css@0.6.1/dist/slick.min.js"></script>
```

**Optional add-ons** (load after `slick.min.js`):
```html
<!-- Data Table -->
<script src="https://cdn.jsdelivr.net/gh/kickstartwebstudio/slick-css@0.6.1/dist/slick-table.min.js"></script>

<!-- Charts (load Chart.js 4 first; never bundled) -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js"></script>
<script src="https://cdn.jsdelivr.net/gh/kickstartwebstudio/slick-css@0.6.1/dist/slick-chart.min.js"></script>
```

**For experiments only:** omit `@0.6.1` for the latest release, or use `@main` (cached up to 12 hours on jsDelivr). Always pin an exact version in production.

**npm:**
```bash
npm install slick-css
```

**Dark mode:** add `.sc-dark` to `<html>`, `<body>`, or **any ancestor container** — including around charts (`slick-chart.js` observes ancestor class changes and re-themes each chart in its own container scope).

### Theming

Core Slick CSS stays neutral by default. Generate a standalone brand theme CSS file with the zero-dependency CLI and load it after `slick.min.css`:

```bash
node scripts/theme.mjs --name ocean --primary "#12274d" --highlight "#f97316" --sidebar brand --out ocean.css
```

```html
<link rel="stylesheet" href="dist/slick.min.css">
<link rel="stylesheet" href="ocean.css">
<html data-sc-theme="ocean">
```

Use `.sc-button-highlight`, `.sc-badge-highlight`, and `.sc-link` for brand-accent actions and links (in the neutral default they match primary/foreground). See [Theming in Reference](docs/REFERENCE.md) for selector scoping, dark mode, and `--from` regeneration.

### Component examples

**Grid**
```html
<div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-3@m">
  <div>Column 1</div>
  <div>Column 2</div>
  <div>Column 3</div>
</div>
```

**Button**
```html
<button class="sc-button">Save</button>
<button class="sc-button sc-button-outline sc-button-small">Cancel</button>
<button class="sc-button sc-button-destructive">Delete</button>
```

**Field**
```html
<div class="sc-field">
  <label class="sc-label" for="email">Email</label>
  <input class="sc-input" id="email" type="email" placeholder="you@example.com">
  <p class="sc-field-description">We never share your email.</p>
</div>
```

**Select vs Native Select**
- **Select (`sc-listbox` + `data-sc-select`)** — preferred for forms. Renders a custom themed popover (requires `slick.js`).
- **Native Select (`<select class="sc-select">`)** — zero-JS fallback that opens the OS popup (themed via `color-scheme`).

```html
<div class="sc-listbox" data-sc-select>
  <button class="sc-listbox-trigger" type="button">
    <span class="sc-listbox-value" data-placeholder="Choose…">Choose…</span>
  </button>
  <input type="hidden" name="role" value="">
  <div class="sc-listbox-menu" role="listbox">
    <div class="sc-listbox-option" role="option" data-value="admin">Admin</div>
    <div class="sc-listbox-option" role="option" data-value="editor">Editor</div>
  </div>
</div>
```

**Card**
```html
<div class="sc-card">
  <div class="sc-card-header">
    <div class="sc-card-title">Revenue</div>
    <div class="sc-card-description">Monthly recurring revenue.</div>
  </div>
  <div class="sc-card-content">$45,231.89</div>
</div>
```

**Dropdown**
```html
<div class="sc-dropdown" data-sc-dropdown>
  <button class="sc-button sc-button-outline" type="button" data-sc-dropdown-toggle>Actions</button>
  <div class="sc-dropdown-menu" role="menu">
    <button class="sc-dropdown-item" role="menuitem" type="button">Edit</button>
    <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button">Delete</button>
  </div>
</div>
```

**Dialog**
```html
<button class="sc-button" type="button" data-sc-open="#demo-dialog">Open</button>
<dialog class="sc-dialog" id="demo-dialog">
  <div class="sc-dialog-header"><h2 class="sc-dialog-title">Confirm</h2></div>
  <div class="sc-dialog-footer">
    <button class="sc-button sc-button-outline" type="button" data-sc-close>Close</button>
  </div>
</dialog>
```

**Toast**
```html
<button class="sc-button" type="button" data-sc-toast="Saved!">Notify</button>
<script>SlickCSS.toast({ title: "Saved", description: "Changes stored." });</script>
```

**Data Table** (`slick-table.min.js`)
Use `data-sort-value` on cells for the most reliable sorting of formatted numbers and dates. If you add or remove rows dynamically with JS, call `SlickCSS.table(el).refresh()`.
```html
<div class="sc-datatable" data-sc-table data-sc-page-size="5">
  <input class="sc-input" type="search" placeholder="Filter…" data-sc-table-filter>
  <div class="sc-table-wrap"><table class="sc-table">...</table></div>
  <div class="sc-datatable-footer">
    <span class="sc-text-small sc-text-muted" data-sc-table-count></span>
    <nav class="sc-pagination" data-sc-table-pages></nav>
  </div>
</div>
```

**Chart** (`chart.js` + `slick-chart.min.js`)
```html
<div class="sc-chart">
  <canvas data-sc-chart='{"type":"bar","data":{"labels":["Jan","Feb"],"datasets":[{"label":"Sales","data":[120,180]}]}}'></canvas>
</div>
```

### Dashboard recipes

**1. Row actions dropdown inside `.sc-table-wrap`**
Menus use viewport-fixed positioning so they never clip inside scrollable tables or dialogs:
```html
<td class="sc-text-right">
  <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
    <div class="sc-dropdown-menu" role="menu">
      <button class="sc-dropdown-item" role="menuitem" type="button">Edit</button>
      <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button">Delete</button>
    </div>
  </div>
</td>
```

**2. Required `sc-listbox` select in a form**
Add `required` directly to the hidden input; Slick handles native constraint validation, `aria-invalid`, and focus:
```html
<div class="sc-listbox" data-sc-select>
  <button class="sc-listbox-trigger" type="button">
    <span class="sc-listbox-value" data-placeholder="Select department">Select department</span>
  </button>
  <input type="hidden" name="department" value="" required>
  <div class="sc-listbox-menu" role="listbox">
    <div class="sc-listbox-option" role="option" data-value="eng">Engineering</div>
    <div class="sc-listbox-option" role="option" data-value="ops">Operations</div>
  </div>
</div>
```

**3. Indonesian currency in a sortable column**
Formatted values like `Rp 1.500.000` and `Rp 1.500.000,50` parse automatically, and emitting `data-sort-value` (e.g. from Laravel Blade) is recommended for exact numeric sorting:
```html
<td class="sc-text-right" data-sort-value="{{ $invoice->amount }}">
  Rp {{ number_format($invoice->amount, 0, ',', '.') }}
</td>
```

## Documents

- [Reference (classes, tokens, JS API, theming)](docs/REFERENCE.md)
- [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

## License

MIT © 2026 Kickstart Web Studio — see [LICENSE](LICENSE).
