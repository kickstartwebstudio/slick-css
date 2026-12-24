---
layout: layouts/docs.njk
title: Theming
summary: "Customize Slick CSS with 46 --sc-* CSS custom properties, the data-sc-theme contract, and the zero-dependency theme generator CLI."
requires:
  - css
includeThemes: true
classes:
  - name: sc-dark
    appliesTo: "html, body, or any ancestor container"
    description: "Activates dark mode tokens, color-scheme: dark, background-color, and foreground color for the element and its subtree."
tokens:
  - name: --sc-background
    group: Surfaces
    lightDefault: "oklch(1 0 0)"
    darkDefault: "oklch(0.145 0 0)"
    description: "Default page canvas background color."
  - name: --sc-foreground
    group: Surfaces
    lightDefault: "oklch(0.145 0 0)"
    darkDefault: "oklch(0.985 0 0)"
    description: "Default body text color on background."
  - name: --sc-card
    group: Surfaces
    lightDefault: "oklch(1 0 0)"
    darkDefault: "oklch(0.205 0 0)"
    description: "Card and dialog surface background."
  - name: --sc-card-foreground
    group: Surfaces
    lightDefault: "oklch(0.145 0 0)"
    darkDefault: "oklch(0.985 0 0)"
    description: "Text color inside cards and dialogs."
  - name: --sc-popover
    group: Surfaces
    lightDefault: "oklch(1 0 0)"
    darkDefault: "oklch(0.205 0 0)"
    description: "Floating popover, dropdown, and listbox menu background."
  - name: --sc-popover-foreground
    group: Surfaces
    lightDefault: "oklch(0.145 0 0)"
    darkDefault: "oklch(0.985 0 0)"
    description: "Text color inside floating menus and tooltips."
  - name: --sc-primary
    group: Semantic
    lightDefault: "oklch(0.205 0 0)"
    darkDefault: "oklch(0.922 0 0)"
    description: "Primary interactive surface (buttons, badges, active indicators)."
  - name: --sc-primary-foreground
    group: Semantic
    lightDefault: "oklch(0.985 0 0)"
    darkDefault: "oklch(0.205 0 0)"
    description: "Text color on primary surfaces."
  - name: --sc-highlight
    group: Semantic
    lightDefault: "oklch(0.205 0 0)"
    darkDefault: "oklch(0.922 0 0)"
    description: "Brand accent fill for .sc-button-highlight and .sc-badge-highlight."
  - name: --sc-highlight-foreground
    group: Semantic
    lightDefault: "oklch(0.985 0 0)"
    darkDefault: "oklch(0.205 0 0)"
    description: "Text color on --sc-highlight surfaces."
  - name: --sc-highlight-text
    group: Semantic
    lightDefault: "oklch(0.145 0 0)"
    darkDefault: "oklch(0.985 0 0)"
    description: "Contrast-checked brand accent text color used by .sc-link."
  - name: --sc-secondary
    group: Semantic
    lightDefault: "oklch(0.97 0 0)"
    darkDefault: "oklch(0.269 0 0)"
    description: "Secondary button and badge background."
  - name: --sc-secondary-foreground
    group: Semantic
    lightDefault: "oklch(0.205 0 0)"
    darkDefault: "oklch(0.985 0 0)"
    description: "Text color on secondary surfaces."
  - name: --sc-muted
    group: Semantic
    lightDefault: "oklch(0.97 0 0)"
    darkDefault: "oklch(0.269 0 0)"
    description: "Subtle muted surface (tabs list, selected table row, code wells)."
  - name: --sc-muted-foreground
    group: Semantic
    lightDefault: "oklch(0.556 0 0)"
    darkDefault: "oklch(0.708 0 0)"
    description: "Secondary descriptive text, placeholders, and chart axis ticks."
  - name: --sc-accent
    group: Semantic
    lightDefault: "oklch(0.97 0 0)"
    darkDefault: "oklch(0.371 0 0)"
    description: "Hover and active highlight surface for menu items and ghost buttons."
  - name: --sc-accent-foreground
    group: Semantic
    lightDefault: "oklch(0.205 0 0)"
    darkDefault: "oklch(0.985 0 0)"
    description: "Text color on --sc-accent hover surfaces."
  - name: --sc-info
    group: Semantic
    lightDefault: "oklch(0.5 0.17 255)"
    darkDefault: "oklch(0.74 0.15 255)"
    description: "Informational status color for soft-tinted .sc-badge-info."
  - name: --sc-success
    group: Semantic
    lightDefault: "oklch(0.48 0.14 163)"
    darkDefault: "oklch(0.75 0.15 163)"
    description: "Positive status color for soft-tinted .sc-badge-success."
  - name: --sc-warning
    group: Semantic
    lightDefault: "oklch(0.76 0.17 70)"
    darkDefault: "oklch(0.82 0.16 75)"
    description: "Caution status color for soft-tinted .sc-badge-warning."
  - name: --sc-destructive
    group: Semantic
    lightDefault: "oklch(0.577 0.245 27.325)"
    darkDefault: "oklch(0.704 0.191 22.216)"
    description: "Danger/error color for destructive actions, invalid fields, and error text."
  - name: --sc-border
    group: Borders & Focus
    lightDefault: "oklch(0.922 0 0)"
    darkDefault: "oklch(1 0 0 / 10%)"
    description: "Default border color for cards, tables, separators, and headers."
  - name: --sc-input
    group: Borders & Focus
    lightDefault: "oklch(0.922 0 0)"
    darkDefault: "oklch(1 0 0 / 15%)"
    description: "Border and dark-mode translucent surface tint for form inputs."
  - name: --sc-ring
    group: Borders & Focus
    lightDefault: "oklch(0.708 0 0)"
    darkDefault: "oklch(0.556 0 0)"
    description: "Keyboard focus ring color."
  - name: --sc-ring-width
    group: Borders & Focus
    lightDefault: "3px"
    darkDefault: "3px"
    description: "Focus ring spread width."
  - name: --sc-radius
    group: Radius
    lightDefault: "0.625rem"
    darkDefault: "0.625rem"
    description: "Base border radius from which smaller and larger radii derive."
  - name: --sc-radius-sm
    group: Radius
    lightDefault: "calc(var(--sc-radius) * 0.6)"
    darkDefault: "calc(var(--sc-radius) * 0.6)"
    description: "Small radius (menu items, checkboxes, inline code)."
  - name: --sc-radius-md
    group: Radius
    lightDefault: "calc(var(--sc-radius) * 0.8)"
    darkDefault: "calc(var(--sc-radius) * 0.8)"
    description: "Medium radius (buttons, inputs, popovers, sidebar items)."
  - name: --sc-radius-lg
    group: Radius
    lightDefault: "var(--sc-radius)"
    darkDefault: "var(--sc-radius)"
    description: "Large radius (cards, dialogs, toasts)."
  - name: --sc-radius-xl
    group: Radius
    lightDefault: "calc(var(--sc-radius) * 1.4)"
    darkDefault: "calc(var(--sc-radius) * 1.4)"
    description: "Extra-large radius for prominent containers."
  - name: --sc-shadow-xs
    group: Shadows
    lightDefault: "0 1px 2px 0 rgb(0 0 0 / 0.05)"
    darkDefault: "0 1px 2px 0 rgb(0 0 0 / 0.05)"
    description: "Subtle elevation shadow for inputs and buttons."
  - name: --sc-shadow-sm
    group: Shadows
    lightDefault: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)"
    darkDefault: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)"
    description: "Card surface elevation shadow."
  - name: --sc-shadow-md
    group: Shadows
    lightDefault: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)"
    darkDefault: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)"
    description: "Dropdown and listbox menu shadow."
  - name: --sc-shadow-lg
    group: Shadows
    lightDefault: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)"
    darkDefault: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)"
    description: "Modal dialog, toast, and mobile sidebar drawer shadow."
  - name: --sc-sidebar
    group: Sidebar & Shell
    lightDefault: "oklch(0.985 0 0)"
    darkDefault: "oklch(0.205 0 0)"
    description: "Sidebar panel background."
  - name: --sc-sidebar-foreground
    group: Sidebar & Shell
    lightDefault: "oklch(0.145 0 0)"
    darkDefault: "oklch(0.985 0 0)"
    description: "Sidebar text and icon color."
  - name: --sc-sidebar-accent
    group: Sidebar & Shell
    lightDefault: "oklch(0.97 0 0)"
    darkDefault: "oklch(0.269 0 0)"
    description: "Hover and active item background inside the sidebar."
  - name: --sc-sidebar-accent-foreground
    group: Sidebar & Shell
    lightDefault: "oklch(0.205 0 0)"
    darkDefault: "oklch(0.985 0 0)"
    description: "Text color for hovered or active sidebar items."
  - name: --sc-sidebar-border
    group: Sidebar & Shell
    lightDefault: "oklch(0.922 0 0)"
    darkDefault: "oklch(1 0 0 / 10%)"
    description: "Sidebar divider and right border color."
  - name: --sc-sidebar-width
    group: Sidebar & Shell
    lightDefault: "16rem"
    darkDefault: "16rem"
    description: "Width of the fixed sidebar drawer and desktop main offset."
  - name: --sc-header-height
    group: Sidebar & Shell
    lightDefault: "56px"
    darkDefault: "56px"
    description: "Sticky app header and sidebar header height."
  - name: --sc-chart-1
    group: Charts
    lightDefault: "oklch(0.646 0.222 41.116)"
    darkDefault: "oklch(0.488 0.243 264.376)"
    description: "Primary chart series color."
  - name: --sc-chart-2
    group: Charts
    lightDefault: "oklch(0.6 0.118 184.704)"
    darkDefault: "oklch(0.696 0.17 162.48)"
    description: "Second chart series color."
  - name: --sc-chart-3
    group: Charts
    lightDefault: "oklch(0.398 0.07 227.392)"
    darkDefault: "oklch(0.769 0.188 70.08)"
    description: "Third chart series color."
  - name: --sc-chart-4
    group: Charts
    lightDefault: "oklch(0.828 0.189 84.429)"
    darkDefault: "oklch(0.627 0.265 303.9)"
    description: "Fourth chart series color."
  - name: --sc-chart-5
    group: Charts
    lightDefault: "oklch(0.769 0.188 70.08)"
    darkDefault: "oklch(0.645 0.246 16.439)"
    description: "Fifth chart series color."
related:
  - title: Installation
    href: docs/installation.html
    note: Enable light and dark mode with .sc-dark.
  - title: Text
    href: docs/layout/text.html
    note: Use .sc-link with --sc-highlight-text.
---

## Neutral by default

Core Slick CSS ships with an achromatic neutral palette. Every component reads exclusively from `--sc-*` custom properties, so you can apply brand colors, tint neutrals, and change border radius without editing `dist/slick.min.css`.

> Want to preview and export a theme interactively in your browser? Open the [Theme builder]({{ 'theme-builder/index.html' | rel }}) — it runs completely offline using `scripts/theme-derive.mjs`.

## Highlight token and brand accents

Three dedicated tokens separate primary neutral/brand chrome from an accent color:

- `--sc-highlight` and `--sc-highlight-foreground` style `.sc-button-highlight` and `.sc-badge-highlight`.
- `--sc-highlight-text` is contrast-checked (`>= 4.5:1`) against `--sc-background` and styles `.sc-link`.

On unthemed pages, these tokens match `--sc-primary` and `--sc-foreground`, so default neutral pages remain completely monochrome until a theme is applied.

## The `data-sc-theme` selector contract

A generated theme CSS file defines all 34 color tokens (plus optional `--sc-radius*` overrides) across light mode, dark mode, and nested `.sc-dark` subtrees:

```css
/* Light mode */
[data-sc-theme="ocean"] { ... }

/* Dark mode (same element, inside .sc-dark, or nested .sc-dark inside themed host) */
.sc-dark[data-sc-theme="ocean"],
.sc-dark [data-sc-theme="ocean"],
[data-sc-theme="ocean"] .sc-dark:not([data-sc-theme]) { ... }
```

Place `data-sc-theme="ocean"` on `<html>`, `<body>`, or any section element. Themes can sit side by side on the same page, and `slick-chart.min.js` observes both `class` and `data-sc-theme` to re-theme charts automatically.

## Generating a theme with the CLI

Use the zero-dependency CLI in `slick-css` (`scripts/theme.mjs`) to derive WCAG AA contrast-verified light and dark palettes from your brand hex colors:

```bash
node scripts/theme.mjs \
  --name ocean \
  --primary "#12274d" \
  --highlight "#f97316" \
  --tint 0.5 \
  --sidebar brand \
  --out ocean.css
```

Every generated file starts with a machine-readable `/* slick-theme {...} */` header so you can tweak options later with `--from`:

```bash
node scripts/theme.mjs --from ocean.css --tint 0.25 --radius 0.5rem --out ocean.css
```

Then load the theme stylesheet after `slick.min.css` and set `data-sc-theme`:

```html
<link rel="stylesheet" href="{{ slick.cdnBase }}/slick.min.css">
<link rel="stylesheet" href="ocean.css">
<html lang="en" data-sc-theme="ocean">
```

{% if slick.hasThemeBuilder %}
You can also explore palettes interactively in the [Theme Builder]({{ 'theme-builder/index.html' | rel }}).
{% endif %}

## Side-by-side live themes

Both themes below (`ocean` and `forest`) were generated at build time directly by `scripts/theme-derive.mjs`. Toggle **Dark preview** to verify dark-mode tokens inside both themes simultaneously:

```html live label="Ocean vs Forest themes"
<div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-2@m">
  <div data-sc-theme="ocean">
    <div class="sc-card">
      <div class="sc-card-header">
        <div class="sc-card-title">Ocean</div>
        <div class="sc-card-description">Primary #12274d &middot; Highlight #f97316</div>
        <div class="sc-card-action"><span class="sc-badge sc-badge-highlight">Accent</span></div>
      </div>
      <div class="sc-card-content">
        <button class="sc-button" type="button">Primary</button>&nbsp;&nbsp;
        <button class="sc-button sc-button-highlight" type="button">Highlight</button>&nbsp;&nbsp;
        <button class="sc-button sc-button-secondary" type="button">Secondary</button>
      </div>
      <div class="sc-card-footer">
        <a class="sc-link sc-text-small" href="#token-reference">Inspect tokens</a>
      </div>
    </div>
  </div>
  <div data-sc-theme="forest">
    <div class="sc-card">
      <div class="sc-card-header">
        <div class="sc-card-title">Forest</div>
        <div class="sc-card-description">Primary #14532d &middot; Highlight #d97706</div>
        <div class="sc-card-action"><span class="sc-badge sc-badge-highlight">Accent</span></div>
      </div>
      <div class="sc-card-content">
        <button class="sc-button" type="button">Primary</button>&nbsp;&nbsp;
        <button class="sc-button sc-button-highlight" type="button">Highlight</button>&nbsp;&nbsp;
        <button class="sc-button sc-button-secondary" type="button">Secondary</button>
      </div>
      <div class="sc-card-footer">
        <a class="sc-link sc-text-small" href="#token-reference">Inspect tokens</a>
      </div>
    </div>
  </div>
</div>
```
