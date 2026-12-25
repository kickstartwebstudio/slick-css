# Slick CSS — Reference Documentation

> **Applies to:** Slick CSS v0.6.0 — `dist/slick.css`, `dist/slick.js`, `dist/slick-table.js`, `dist/slick-chart.js`.

Slick CSS is a lightweight, zero-build, plain-HTML CSS framework combining **predictable flexbox layout classes** (`sc-grid`, `sc-width-1-3@m`, `sc-flex`) with **crisp neutral components** (`sc-card`, `sc-button`, `sc-field`, `sc-listbox`, `sc-sidebar`).

---

## 1. Architecture & Ground Rules

1. **One class = a finished component.** `<div class="sc-card">` or `<button class="sc-button">` looks complete on its own. No utility soup required.
2. **Modifiers only change things.** `.sc-button-outline`, `.sc-button-small`, `.sc-grid-small`.
3. **Strict namespace.** Every framework class starts with `sc-`; every CSS variable starts with `--sc-`; every JS hook attribute starts with `data-sc-`.
4. **No `@layer`, zero-specificity resets.** Element defaults in `base.css` use `:where(...)` so Slick CSS can coexist safely alongside existing stylesheets during page-by-page migrations.
5. **No build step for consumers.** Drop `<link>` in `<head>` and optional `<script>` tags before `</body>`.
6. **Dependency-free core.** Pure modern CSS + vanilla ES2018 JS with global `document` event delegation (markup inserted dynamically after page load works automatically, except Data Table which needs `SlickCSS.table(el).refresh()`). Chart.js 4 (MIT) is the only optional peer dependency and is never bundled.

### Shipped Files (`dist/`)

| File | Purpose | Required? |
|---|---|---|
| `dist/slick.min.css` | Tokens, base reset, layout utilities, all component styles (~7.9 KB gzip) | Always |
| `dist/slick.min.js` | Tabs, Dropdown, Select, Combobox, Dialog, Toast, Sidebar (~5.4 KB gzip) | Only for interactive components |
| `dist/slick-table.min.js` | Client-side Data Table (filter, sort, select, pagination) (~3.0 KB gzip) | Optional add-on (load after `slick.js`) |
| `dist/slick-chart.min.js` | Chart.js 4 theming & live dark-mode sync (~1.9 KB gzip) | Optional add-on (load after `chart.js` and `slick.js`) |

### Boilerplate

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My Page</title>
  <link rel="stylesheet" href="../dist/slick.min.css">
</head>
<body>
  <!-- Page content -->

  <!-- Optional: load Chart.js 4 only if using charts -->
  <script src="../node_modules/chart.js/dist/chart.umd.js"></script>
  <!-- Core interactive components -->
  <script src="../dist/slick.min.js"></script>
  <!-- Optional add-ons -->
  <script src="../dist/slick-table.min.js"></script>
  <script src="../dist/slick-chart.min.js"></script>
</body>
</html>
```

---

## 2. Design Tokens, Breakpoints & Dark Mode

### Dark Mode

Add `.sc-dark` to `<html>`, `<body>`, or **any ancestor container**. `.sc-dark` automatically sets `color-scheme: dark`, `background-color: var(--sc-background)`, and `color: var(--sc-foreground)`.

```js
document.documentElement.classList.toggle("sc-dark");
```

### CSS Custom Properties (`--sc-*`)

| Group | Tokens |
|---|---|
| Surfaces | `--sc-background`, `--sc-foreground`, `--sc-card`, `--sc-card-foreground`, `--sc-popover`, `--sc-popover-foreground` |
| Semantic | `--sc-primary`, `--sc-primary-foreground`, `--sc-highlight`, `--sc-highlight-foreground`, `--sc-highlight-text`, `--sc-secondary`, `--sc-secondary-foreground`, `--sc-muted`, `--sc-muted-foreground`, `--sc-accent`, `--sc-accent-foreground`, `--sc-info`, `--sc-success`, `--sc-warning`, `--sc-destructive` |
| Borders & Focus | `--sc-border`, `--sc-input`, `--sc-ring`, `--sc-ring-width` (`3px`) |
| Sidebar & Shell | `--sc-sidebar`, `--sc-sidebar-foreground`, `--sc-sidebar-accent`, `--sc-sidebar-accent-foreground`, `--sc-sidebar-border`, `--sc-sidebar-width` (`16rem`), `--sc-header-height` (`56px`) |
| Charts | `--sc-chart-1`, `--sc-chart-2`, `--sc-chart-3`, `--sc-chart-4`, `--sc-chart-5` |
| Radius | `--sc-radius` (`0.625rem`), `--sc-radius-sm`, `--sc-radius-md`, `--sc-radius-lg`, `--sc-radius-xl` |
| Shadows | `--sc-shadow-xs`, `--sc-shadow-sm`, `--sc-shadow-md`, `--sc-shadow-lg` |

### Breakpoints (min-width, mobile-first)

| Suffix | Viewport |
|---|---|
| *(none)* | All widths (0 px and up) |
| `@s` | `>= 640px` |
| `@m` | `>= 960px` |
| `@l` | `>= 1200px` |
| `@xl` | `>= 1600px` |

### Z-Index Scale

| Layer | z-index |
|---|---|
| `.sc-app-header` | `20` |
| `.sc-sidebar-overlay` | `30` |
| `.sc-sidebar` | `40` |
| `.sc-dropdown-menu`, `.sc-listbox-menu` | `50` |
| `.sc-toaster` | `100` |
| `dialog.sc-dialog` | Native browser top layer |

### Theming

Core Slick CSS ships with a clean neutral palette. To apply brand colors without modifying `dist/slick.min.css`, generate a standalone theme CSS file with `scripts/theme.mjs` and load it after `slick.min.css`.

**Generate a theme (invented example `ocean`):**

```bash
node scripts/theme.mjs \
  --name ocean \
  --primary "#12274d" \
  --highlight "#f97316" \
  --tint 0.5 \
  --sidebar brand \
  --out ocean.css
```

To regenerate or tweak an existing theme later, use `--from`:

```bash
node scripts/theme.mjs --from ocean.css --tint 0.25 --out ocean.css
```

**Apply in HTML:**

```html
<link rel="stylesheet" href="../dist/slick.min.css">
<link rel="stylesheet" href="ocean.css">
<html data-sc-theme="ocean">
```

**Selector contract:** A generated theme declares all 34 color tokens (plus optional `--sc-radius*` when `--radius` is passed) in both modes:

- Light: `[data-sc-theme="ocean"]`
- Dark: `.sc-dark[data-sc-theme="ocean"], .sc-dark [data-sc-theme="ocean"], [data-sc-theme="ocean"] .sc-dark:not([data-sc-theme])`

Themes can be placed on `<html>`, `<body>`, or any section, nested with `.sc-dark`, or placed side by side. `slick-chart.js` observes both `class` and `data-sc-theme` and updates charts automatically.

---

## 3. Layout & Utilities

### Container

Centered page container with responsive horizontal padding (`16px` mobile, `32px` at `@s`, `40px` at `@m`).

| Class | Max width |
|---|---|
| `.sc-container` | `1200px` |
| `.sc-container-xsmall` | `750px` |
| `.sc-container-small` | `900px` |
| `.sc-container-large` | `1400px` |

### Section

Vertical section padding (`40px` mobile, `70px` at `@m`) and optional muted surface.

| Class | Behavior |
|---|---|
| `.sc-section` | `padding-block: 40px` (`70px` at `>= 960px`) |
| `.sc-section-small` | `padding-block: 24px` |
| `.sc-section-large` | `padding-block: 70px` (`100px` at `>= 960px`) |
| `.sc-section-muted` | `background-color: var(--sc-muted)` |

### Grid

Pure CSS flexbox grid. **No `sc-grid` attribute is needed.**

| Class | Gap (< 1200px) | Gap (>= 1200px) |
|---|---|---|
| `.sc-grid` | `30px` | `40px` |
| `.sc-grid-small` | `15px` | `15px` |
| `.sc-grid-medium` | `30px` | `30px` |
| `.sc-grid-large` | `40px` | `70px` |
| `.sc-grid-collapse` | `0px` | `0px` |
| `.sc-grid-match` | Stretches direct non-width cell children to equal height | Equal height |

```html
<div class="sc-grid sc-grid-small">
  <div class="sc-width-2-3@l">Main column</div>
  <div class="sc-width-1-3@l">Side column</div>
</div>
```

### Width & Child Width

All support `@s`, `@m`, `@l`, `@xl` suffixes. Responsive classes (`sc-width-*@m`, `sc-child-width-*@m`) automatically default to `100%` width on mobile (`max-width: 100%`), so explicit `sc-width-1-1` / `sc-child-width-1-1` is optional. Direct `.sc-width-*` on a child always overrides `.sc-child-width-*` on the parent.

- **Fractions** (both `sc-width-*` and `sc-child-width-*`): `1-1`, `1-2`, `1-3`, `2-3`, `1-4`, `3-4`, `1-5`, `2-5`, `3-5`, `4-5`, `1-6`, `5-6`.
- **Flexible** (both): `auto`, `expand` (`width: 1px; flex: 1; min-width: 1px;`).
- **Fixed** (`sc-width-*` only): `small` (150px), `medium` (300px), `large` (450px), `xlarge` (600px), `2xlarge` (750px).

```html
<div class="sc-grid sc-grid-small sc-child-width-1-2@s sc-child-width-1-4@l">
  <div>Card 1</div>
  <div>Card 2</div>
  <div>Card 3</div>
  <div>Card 4</div>
</div>
```

### Flex & Gap

| Class | CSS | Responsive `@s/@m/@l/@xl`? |
|---|---|---|
| `.sc-flex`, `.sc-flex-inline` | `display: flex / inline-flex` | No |
| `.sc-flex-left`, `.sc-flex-center`, `.sc-flex-right`, `.sc-flex-between` | `justify-content: flex-start / center / flex-end / space-between` | Yes |
| `.sc-flex-around` | `justify-content: space-around` | No |
| `.sc-flex-top`, `.sc-flex-middle`, `.sc-flex-bottom` | `align-items: flex-start / center / flex-end` | No |
| `.sc-flex-row`, `.sc-flex-column` | `flex-direction: row / column` | Yes |
| `.sc-flex-wrap`, `.sc-flex-nowrap` | `flex-wrap: wrap / nowrap` | No |
| `.sc-flex-1`, `.sc-flex-auto`, `.sc-flex-none` | `flex: 1 / auto / none` | No |
| `.sc-gap-small`, `.sc-gap`, `.sc-gap-medium`, `.sc-gap-large` | `gap: 8px / 16px / 24px / 32px` | No |

### Margin

| Class | Spacing |
|---|---|
| `.sc-margin` | `20px` bottom (`20px` top after sibling; `0` on `:last-child`) |
| `.sc-margin-small` | `10px` |
| `.sc-margin-medium` | `40px` |
| `.sc-margin-large` | `40px` (`70px` at `>= 1200px`) |
| `.sc-margin-top`, `.sc-margin-bottom`, `.sc-margin-left`, `.sc-margin-right` | `20px` on that side only |
| `.sc-margin-small-top`, `.sc-margin-small-bottom`, `.sc-margin-small-left`, `.sc-margin-small-right` | `10px` on that side only |
| `.sc-margin-medium-top`, `.sc-margin-medium-bottom` | `40px` on that side only |
| `.sc-margin-large-top`, `.sc-margin-large-bottom` | `40px` (`70px` at `>= 1200px`) on that side only |
| `.sc-margin-remove`, `.sc-margin-remove-top`, `.sc-margin-remove-bottom` | `0 !important` |

### Text

- Alignment (with `@s/@m/@l/@xl`): `.sc-text-left`, `.sc-text-center`, `.sc-text-right`
- Tone, weight & wrapping: `.sc-text-muted`, `.sc-text-small` (`0.875rem`), `.sc-text-bold` (`600`), `.sc-text-nowrap`, `.sc-text-truncate`
- Links: `.sc-link` (works on `<a>` and `<button>`; colored with `--sc-highlight-text`, underlined on hover)

### Visibility, Overflow & Viewport Height

- Show from breakpoint (`display: none !important` below): `.sc-visible@s`, `.sc-visible@m`, `.sc-visible@l`, `.sc-visible@xl`
- Hide from breakpoint (`display: none !important` at/above): `.sc-hidden@s`, `.sc-hidden@m`, `.sc-hidden@l`, `.sc-hidden@xl`
- Overflow & height: `.sc-overflow-auto` (`overflow: auto`), `.sc-height-viewport` (`min-height: 100dvh`)

*Layout pattern note:* Combine `.sc-section`, `.sc-container`, `.sc-grid`, `.sc-flex`, and `.sc-gap` directly in plain HTML for marketing pages, dashboards, and split panels without custom wrapper CSS.

---

## 4. Components (Classic 36 px Scale)

All form controls and default buttons use the classic **36 px** height.

### Button

Works on `<button>` and `<a>`. `.sc-button` alone renders the primary look.

- **Variants:** `.sc-button` (primary, alias `.sc-button-primary`), `.sc-button-highlight` (brand accent), `.sc-button-secondary`, `.sc-button-destructive`, `.sc-button-outline`, `.sc-button-ghost`, `.sc-button-link`.
- **Sizes:** default (36px), `.sc-button-small` (32px), `.sc-button-large` (40px), `.sc-button-icon` (36×36; composes with `-small` 32×32 and `-large` 40×40).
- Child `<svg>` is auto-sized to `16×16`.

```html
<button class="sc-button">Save changes</button>
<button class="sc-button sc-button-outline sc-button-small">Cancel</button>
<button class="sc-button sc-button-destructive">Delete</button>
<a class="sc-button sc-button-ghost" href="#docs">Learn more</a>
<button class="sc-button sc-button-outline sc-button-icon" aria-label="Add">+</button>
```

### Field System, Inputs, Textarea & Native Select

- Containers: `.sc-field-group` (vertical stack, 28px gap; resets `.sc-margin` on direct children so flex gap never double-spaces), `.sc-field` (12px gap), `.sc-field-horizontal` (row), `.sc-field-between` (label+description on left, control on right). Both `.sc-field` and `.sc-field-group` use zero-specificity `:where()` for their default `width: 100%`, so they can be placed directly inside `.sc-grid.sc-child-width-*` rows without extra wrapper `<div>`s.
- Grouping: `<fieldset class="sc-fieldset">` + `<legend class="sc-legend">`.
- Text parts: `.sc-label`, `.sc-field-description`, `.sc-field-error`.
- Controls: `.sc-input` (text, email, password, number, search, date, file), `.sc-textarea`, `.sc-select` (native OS `<select>`), `.sc-input-group` + `.sc-input-group-addon` + `.sc-input-group-input`.
- Error state: put `aria-invalid="true"` on the control (turns border and ring destructive).
- Disabled state: `disabled` on a control dims the sibling `.sc-label` automatically via `:has(:disabled)`.

```html
<form class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="title">Post Title</label>
    <input class="sc-input" id="title" name="title" type="text" placeholder="Hello world" required>
    <p class="sc-field-description">Displayed as the H1 and SEO title.</p>
  </div>

  <div class="sc-field">
    <label class="sc-label" for="slug">Permalink</label>
    <div class="sc-input-group">
      <span class="sc-input-group-addon">https://site.com/</span>
      <input class="sc-input-group-input" id="slug" name="slug" type="text" placeholder="hello-world">
    </div>
  </div>

  <div class="sc-field">
    <label class="sc-label" for="summary">Summary</label>
    <textarea class="sc-textarea" id="summary" name="summary" rows="3"></textarea>
  </div>

  <div class="sc-field">
    <label class="sc-label" for="tz">Timezone (Native Select)</label>
    <select class="sc-select" id="tz" name="tz">
      <option value="wib">Asia/Jakarta (WIB)</option>
      <option value="utc">UTC</option>
    </select>
  </div>
</form>
```

### Checkbox, Radio & Switch

Pure CSS on native `<input>`.

```html
<div class="sc-field sc-field-horizontal">
  <input class="sc-checkbox" type="checkbox" id="pub" checked>
  <label class="sc-label" for="pub">Publish immediately</label>
</div>

<fieldset class="sc-fieldset">
  <legend class="sc-legend">Visibility</legend>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-radio" type="radio" name="vis" id="v-pub" value="public" checked>
    <label class="sc-label" for="v-pub">Public</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-radio" type="radio" name="vis" id="v-priv" value="private">
    <label class="sc-label" for="v-priv">Private</label>
  </div>
</fieldset>

<div class="sc-field sc-field-horizontal sc-field-between">
  <div>
    <label class="sc-label" for="comments">Allow comments</label>
    <p class="sc-field-description">Readers can post replies below the article.</p>
  </div>
  <input class="sc-switch" type="checkbox" role="switch" id="comments">
</div>
```

### Custom Select & Combobox (`sc-listbox`, requires `slick.js`)

Preferred over `.sc-select` when you want a custom themed popover. Submits via `<input type="hidden">`, dispatches bubbling `change`, supports form `reset`, groups (`.sc-listbox-group` + `.sc-listbox-group-label`), disabled options (`aria-disabled="true"`), and native `required` validation (just add `required` to the hidden input).

**Select (`data-sc-select`):**
```html
<div class="sc-field">
  <label class="sc-label" id="col-label">Collection</label>
  <div class="sc-listbox" data-sc-select>
    <button class="sc-listbox-trigger" type="button" id="col-btn" aria-labelledby="col-label col-btn">
      <span class="sc-listbox-value" data-placeholder="Choose collection">Choose collection</span>
    </button>
    <input type="hidden" name="collection" value="posts">
    <div class="sc-listbox-menu" role="listbox" aria-labelledby="col-label">
      <div class="sc-listbox-option" role="option" data-value="posts" aria-selected="true">Posts</div>
      <div class="sc-listbox-option" role="option" data-value="pages">Pages</div>
      <div class="sc-listbox-option" role="option" data-value="docs">Documentation</div>
    </div>
  </div>
</div>
```

**Combobox (`data-sc-combobox`)** — adds `.sc-listbox-search`, `.sc-listbox-options`, and `.sc-listbox-empty`:
```html
<div class="sc-listbox" data-sc-combobox>
  <button class="sc-listbox-trigger" type="button" id="tag-btn">
    <span class="sc-listbox-value" data-placeholder="Search category…">Search category…</span>
  </button>
  <input type="hidden" name="category" value="">
  <div class="sc-listbox-menu" role="listbox">
    <input class="sc-listbox-search" type="text" placeholder="Search…" aria-label="Search category" autocomplete="off">
    <div class="sc-listbox-options">
      <div class="sc-listbox-option" role="option" data-value="design">Design</div>
      <div class="sc-listbox-option" role="option" data-value="engineering">Engineering</div>
    </div>
    <div class="sc-listbox-empty" hidden>No category found.</div>
  </div>
</div>
```

### Card & Badge

- **Card parts:** `.sc-card`, `.sc-card-header` (2-column grid: column 1 title/description, column 2 `.sc-card-action`), `.sc-card-title`, `.sc-card-description`, `.sc-card-action`, `.sc-card-content`, `.sc-card-footer`.
- **Stat-card pattern:** Put `.sc-card-description` *before* `.sc-card-title` inside `.sc-card-header` — `.sc-card-title` automatically enlarges to `1.5rem`!
- **Cards in a grid:** A sole `.sc-card` child (`:only-child`) inside an `.sc-grid > *` cell stretches to `height: 100%`; multiple stacked cards inside one column keep natural height without overflowing. `.sc-card` uses `padding-block: 24px` and `.sc-card-header`/`.sc-card-content`/`.sc-card-footer` use `padding-inline: 24px`, so `.sc-card.sc-card-content` can also be combined on a single element.
- **Badge variants:** `.sc-badge` (primary), `.sc-badge-highlight` (brand accent), `.sc-badge-secondary` (neutral), `.sc-badge-outline`, and soft-tinted status badges: `.sc-badge-info` (blue), `.sc-badge-success` (green), `.sc-badge-warning` (orange), `.sc-badge-destructive` (red).

```html
<div class="sc-card">
  <div class="sc-card-header">
    <div class="sc-card-description">Published Posts</div>
    <div class="sc-card-title">128</div>
    <div class="sc-card-action"><span class="sc-badge sc-badge-outline">+14%</span></div>
  </div>
  <div class="sc-card-footer">
    <span class="sc-card-description">12 added this month</span>
  </div>
</div>
```

### Table, Pagination & Data Table

- **Plain Table (CSS only):** Wrap `<table class="sc-table">` in `<div class="sc-table-wrap">`. Add `.sc-table-top` (`<table>` modifier) to top-align `th` and `td` cells for multi-line rows (default is `vertical-align: middle`). Optional `<caption class="sc-table-caption">`. Highlight selected rows with `<tr aria-selected="true">`.
- **Pagination (CSS only):** `<nav class="sc-pagination"><ul class="sc-pagination-list"><li><a class="sc-pagination-link" aria-current="page">1</a></li>…</ul></nav>`.
- **Data Table (`slick-table.js`):** Wrap in `<div class="sc-datatable" data-sc-table data-sc-page-size="10">`:
  - Filter input: `<input class="sc-input" type="search" data-sc-table-filter>`
  - Sortable header: `<th aria-sort="none"><button class="sc-table-sort" type="button" data-sc-sort="text|number|date">Label</button></th>` (put raw values in `data-sort-value="..."` for exact sorting)
  - Row selection: `input[data-sc-table-select-all]` in `thead`, `input[data-sc-table-select]` per row
  - Empty row: `<tr class="sc-datatable-empty" hidden><td colspan="N" class="sc-text-center sc-text-muted">No results.</td></tr>`
  - Footer: `.sc-datatable-footer` with `<span data-sc-table-count>` and `<nav class="sc-pagination" data-sc-table-pages></nav>`
  - After adding/removing rows via JS: call `SlickCSS.table("#my-table").refresh()`.

### Description list

Opt-in metadata list styling for `<dl>` (bare `<dl>` and `<dd>` keep browser defaults). Use `.sc-description-list` for uppercase muted `<dt>` labels, flush-left `<dd>` values, and `20px` bottom margin (`0` on `:last-child`); add `.sc-description-list-divider` to separate flat rows with a hairline border.

```html
<dl class="sc-description-list sc-description-list-divider">
  <dt>Environment</dt>
  <dd>Production</dd>
  <dt>Region</dt>
  <dd>us-west-2</dd>
</dl>
```

### Tabs (requires `slick.js`)

```html
<div class="sc-tabs" data-sc-tabs>
  <div class="sc-tabs-list" role="tablist" aria-label="View">
    <button class="sc-tabs-trigger" role="tab" id="t-1" aria-controls="p-1" aria-selected="true" type="button">Overview</button>
    <button class="sc-tabs-trigger" role="tab" id="t-2" aria-controls="p-2" aria-selected="false" type="button">Settings</button>
  </div>
  <div class="sc-tabs-content" role="tabpanel" id="p-1" aria-labelledby="t-1">Overview content</div>
  <div class="sc-tabs-content" role="tabpanel" id="p-2" aria-labelledby="t-2" hidden>Settings content</div>
</div>
```

### Dropdown Menu (requires `slick.js`)

Modifiers on `.sc-dropdown`: `.sc-dropdown-end` (right-aligned), `.sc-dropdown-top` (opens upward).

```html
<div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
  <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
  <div class="sc-dropdown-menu" role="menu">
    <div class="sc-dropdown-label">Entry</div>
    <button class="sc-dropdown-item" role="menuitem" type="button">Edit</button>
    <button class="sc-dropdown-item" role="menuitem" type="button">Duplicate</button>
    <div class="sc-dropdown-separator" role="separator"></div>
    <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button">Delete</button>
  </div>
</div>
```

### Dialog (native `<dialog>`, requires `slick.js`)

```html
<button class="sc-button" type="button" data-sc-open="#new-entry">New Entry</button>

<dialog class="sc-dialog" id="new-entry" aria-labelledby="ne-title" aria-describedby="ne-desc">
  <button class="sc-dialog-close" type="button" data-sc-close aria-label="Close">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
  </button>
  <div class="sc-dialog-header">
    <h2 class="sc-dialog-title" id="ne-title">Create Entry</h2>
    <p class="sc-dialog-description" id="ne-desc">Add a new post or page.</p>
  </div>
  <!-- Body / fields -->
  <div class="sc-dialog-footer">
    <button class="sc-button sc-button-outline" type="button" data-sc-close>Cancel</button>
    <button class="sc-button" type="button" data-sc-close data-sc-toast="Entry created">Create</button>
  </div>
</dialog>
```

### Toast (requires `slick.js`)

- **Declarative:** `<button class="sc-button" data-sc-toast="Saved" data-sc-toast-description="All changes stored." data-sc-toast-variant="default|destructive">Save</button>`
- **Programmatic:** `SlickCSS.toast({ title: "Saved", description: "Draft updated.", variant: "default", duration: 4000 })` (`duration: 0` = sticky; max 3 visible; text inserted via `textContent`).

### App Shell & Collapsible Sidebar (requires `slick.js`)

Open by default at `>= 960px`, collapsible drawer at every width, dimmed overlay below `960px`.

- Shell: `.sc-app` → `<aside class="sc-sidebar" id="sidebar">` + `<div class="sc-sidebar-overlay" data-sc-sidebar-toggle></div>` + `<div class="sc-app-main">` (`.sc-app-header` with `.sc-app-title` and `.sc-app-header-actions`, plus `<main class="sc-app-content">`).
- Sidebar parts: `.sc-sidebar-header` (`.sc-sidebar-brand`, `.sc-sidebar-logo`), `.sc-sidebar-content` (`.sc-sidebar-group`, `.sc-sidebar-group-label`, `.sc-sidebar-menu`, `.sc-sidebar-item` with `aria-current="page"`, `.sc-sidebar-item-badge`, collapsible `<details class="sc-sidebar-sub">` with `.sc-sidebar-chevron`, `.sc-sidebar-submenu`, `.sc-sidebar-subitem`), `.sc-sidebar-footer` (`.sc-sidebar-user`, `.sc-sidebar-avatar`, `.sc-sidebar-user-text`).

### Charts (`chart.js` + `slick-chart.js`)

Wrappers: `.sc-chart` (300px), `.sc-chart-small` (200px), `.sc-chart-large` (400px).

```html
<!-- Declarative -->
<div class="sc-chart">
  <canvas data-sc-chart='{"type":"bar","data":{"labels":["Jan","Feb","Mar"],"datasets":[{"label":"Posts","data":[12,19,15]}]}}'></canvas>
</div>

<!-- Programmatic -->
<div class="sc-chart"><canvas id="views-chart"></canvas></div>
<script>
  SlickCSS.chart("#views-chart", {
    type: "line",
    data: { labels: ["Mon","Tue","Wed"], datasets: [{ label: "Views", data: [120, 210, 180] }] }
  });
</script>
```

---

### Navigation, Overlays & Dashboard Primitives

- **Navbar:** `.sc-navbar`, `.sc-navbar-sticky`, `.sc-navbar-center` (centers `<nav>` or `.sc-navbar-nav` mathematically on `>= 960px` via 3-column grid; wraps as flex below `960px`), `.sc-navbar-inner`, `.sc-navbar-brand`, `.sc-navbar-nav`, `.sc-navbar-link`, `.sc-navbar-actions`.
- **Navigation Menu (`data-sc-navmenu`, `data-sc-navmenu-item`, `data-sc-navmenu-toggle`):** Pure nested HTML mega-menu / dropdown navigation (`.sc-navmenu`, `.sc-navmenu-item`, `.sc-navmenu-trigger`, `.sc-navmenu-panel`, `.sc-navmenu-card`, `.sc-navmenu-title`, `.sc-navmenu-desc`). Opens on click/keyboard everywhere (`Escape`, `ArrowLeft`/`ArrowRight`, `ArrowDown`) and hover on fine-pointer desktop devices with a `150ms` close-intent delay.
- **Mobile Navigation:** Floating bottom-right toggle (`.sc-mobile-toggle`) and optional docked bottom bar (`.sc-mobile-bar`, `.sc-mobile-bar-item`), both hidden on `>= 960px`, launching a full-screen `dialog.sc-dialog.sc-mobile-overlay` (`.sc-mobile-overlay-head`, `.sc-mobile-overlay-body`, `.sc-mobile-overlay-footer`, `.sc-mobile-list`, `.sc-mobile-link`, `.sc-mobile-group`, `.sc-mobile-sub`, `.sc-mobile-close`) via existing `data-sc-open` / `data-sc-close`.
- **Menubar (`data-sc-menubar`):** `.sc-menubar` + `.sc-menubar-trigger` composing `.sc-dropdown` (`slick.js` handles hover-switch while open and `ArrowLeft`/`ArrowRight` menu switching).
- **Breadcrumb:** `.sc-breadcrumb`, `.sc-breadcrumb-list`, `.sc-breadcrumb-item`, `.sc-breadcrumb-separator`, `.sc-breadcrumb-current`.
- **Alert:** `.sc-alert`, `.sc-alert-destructive`, `.sc-alert-title`, `.sc-alert-description`.
- **Alert Dialog (`data-sc-alert-dialog`):** Add `data-sc-alert-dialog` and `role="alertdialog"` to `dialog.sc-dialog` to require an explicit button click (ignores backdrop click and `Escape`).
- **Sheet:** `.sc-sheet`, `.sc-sheet-right` (default), `.sc-sheet-left`, `.sc-sheet-bottom` on `dialog.sc-dialog`.
- **Popover (`data-sc-popover`, `data-sc-popover-toggle`):** `.sc-popover` + `.sc-popover-content`.
- **Tooltip (`data-sc-tooltip`):** Pure CSS attribute tooltip + `.sc-tooltip-bottom`, `.sc-tooltip-left`, `.sc-tooltip-right`.
- **Accordion:** `.sc-accordion`, `.sc-accordion-item` (`<details>`), `.sc-accordion-trigger` (`<summary>`), `.sc-accordion-content`.
- **Avatar:** `.sc-avatar`, `.sc-avatar-small`, `.sc-avatar-large`, `.sc-avatar-fallback`.
- **Feedback & Dividers:** `.sc-separator`, `.sc-separator-vertical`, `.sc-empty`, `.sc-empty-icon`, `.sc-empty-title`, `.sc-empty-description`, `.sc-empty-actions`, `.sc-progress`, `.sc-progress-bar`, `.sc-skeleton`, `.sc-spinner`, `.sc-spinner-small`, `.sc-spinner-large`.

## 5. JavaScript API (`window.SlickCSS`)

| Call | Script | Description |
|---|---|---|
| `SlickCSS.version` | `slick.js` | Version string |
| `SlickCSS.toast({ title, description, variant, duration })` | `slick.js` | Show toast notification; returns element |
| `SlickCSS.openDialog(idOrEl)` / `closeDialog(idOrEl)` | `slick.js` | Open/close `<dialog class="sc-dialog">` |
| `SlickCSS.setValue(rootOrSelector, value)` | `slick.js` | Set `.sc-listbox` value programmatically (`""` clears) |
| `SlickCSS.table(rootOrSelector)` | `slick-table.js` | Returns `{ refresh(), getSelected(), clearSelection(), setPage(n) }`; emits `sc-table-change` |
| `SlickCSS.chart(target, config)` | `slick-chart.js` | Create themed Chart.js instance; auto-updates on `.sc-dark` change |
| `SlickCSS.chartPalette(el?)` | `slick-chart.js` | Returns the 5 resolved chart palette colors |

---

## 6. What Does NOT Exist Yet (Do Not Invent!)

The following classes **do not exist** in `dist/slick.css` today. Never write them as `sc-*` classes:

- Layout & spacing: `sc-padding-*`, `sc-position-*`, `sc-grid-divider`
- Typography & links: `sc-text-large`, `sc-text-lead`, `sc-heading-*`, `sc-link-*`, `sc-list`, `sc-divider`, `sc-code`
- Components (planned): `sc-calendar`, `sc-date-picker`, `sc-drawer`, `sc-slider`, `sc-toggle`, `sc-kbd`

If a page needs a layout wrapper or pattern not listed above (such as a marketing page max-width container or footer), style it with a clearly prefixed local class (e.g. `.page-*` or `.demo-*`) using `--sc-*` tokens — **never** with a fake `sc-*` name.

---

## 7. Do's and Don'ts

### DO
- **Verify every `sc-*` class against `dist/slick.css`** before finishing.
- **Use one base class** (`sc-card`, `sc-button`, `sc-input`) and compose only documented modifiers.
- **Use `--sc-*` CSS variables** if you write minimal page-level layout CSS, so light and `.sc-dark` work automatically with zero hardcoded hex colors.
- **Keep interactive markup accessible:** pair `<label for>` with inputs, `aria-labelledby` on `.sc-listbox-trigger` / `.sc-listbox-menu`, `aria-label` on icon-only buttons, `aria-current="page"` on active nav items.
- **Use `textContent`**, never `innerHTML`, when rendering user-entered strings in page scripts.
- **Call `SlickCSS.table(el).refresh()`** whenever your script adds or deletes `<tr>` rows in a Data Table.
- **Keep SVG icons inline** (`viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2"`, `aria-hidden="true"`).

### DON'T
- **Never invent `sc-*` class names** that are not in `dist/slick.css`.
- **Never override Slick component internals** (`.sc-card`, `.sc-button`, `.sc-input`, `.sc-table`, `.sc-sidebar`, etc.) with custom CSS or `!important`.
- **Avoid mixing multiple CSS frameworks or heavy icon/JS libraries** on a Slick-only page.
- **Never hardcode light-only colors** (`#fff`, `#000`, `#f5f5f5`) in custom page CSS; always use `var(--sc-background)`, `var(--sc-muted)`, `var(--sc-border)`, `var(--sc-foreground)`, `var(--sc-muted-foreground)`.
- **Never put `uk-*` attributes** like `sc-grid` attribute on `<div class="sc-grid">`; the class alone activates the grid.
