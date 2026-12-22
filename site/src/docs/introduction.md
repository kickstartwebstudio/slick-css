---
layout: layouts/docs.njk
title: Introduction
summary: "A lightweight, zero-build CSS framework combining predictable flexbox layout classes with crisp neutral components in plain HTML."
requires:
  - css
related:
  - title: Installation
    href: docs/installation.html
    note: Load via pinned CDN or npm and enable dark mode.
  - title: Theming
    href: docs/theming.html
    note: Override tokens or generate a brand theme file.
  - title: Grid
    href: docs/layout/grid.html
    note: Start building responsive flexbox layouts.
---

## Philosophy

Slick CSS is built for developers who want clean interfaces directly in plain HTML—static sites, server-rendered apps, or interactive dashboards—without configuring a build pipeline or memorizing chains of utility classes.

- **One class, one finished component.** Adding `.sc-card`, `.sc-button`, or `.sc-input` renders a complete, styled component on its own.
- **Modifiers only change what differs.** Add `.sc-button-outline`, `.sc-button-small`, or `.sc-grid-small` only when you want a non-default variant.
- **Strict namespace.** Every class starts with `sc-`, every CSS custom property starts with `--sc-`, and every JavaScript hook attribute starts with `data-sc-`.
- **Zero-specificity base resets.** Element defaults in `base.css` are wrapped in `:where(...)` with no `@layer` declarations, so Slick CSS can coexist safely alongside legacy stylesheets during incremental migrations.
- **No build step required.** Drop a `<link>` tag into `<head>` and optional `<script>` tags before `</body>`.
- **Dependency-free core.** Core CSS and vanilla ES2018 JavaScript have zero runtime dependencies. Chart.js 4 (MIT) is an optional peer dependency for `slick-chart.min.js` and is never bundled.

## Quick example

```html live label="Card and actions"
<div class="sc-card">
  <div class="sc-card-header">
    <div class="sc-card-title">Quarterly report</div>
    <div class="sc-card-description">Ready for review by the operations team.</div>
    <div class="sc-card-action"><span class="sc-badge">Published</span></div>
  </div>
  <div class="sc-card-footer">
    <button class="sc-button" type="button">Download PDF</button>&nbsp;&nbsp;
    <button class="sc-button sc-button-outline" type="button">Share link</button>
  </div>
</div>
```

## What is included in `dist/`

<div class="sc-table-wrap">
  <table class="sc-table">
    <thead>
      <tr>
        <th>File</th>
        <th>Gzipped</th>
        <th>Purpose</th>
        <th>When to load</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>dist/slick.min.css</code></td>
        <td>{{ slick.sizes.css.gzipKB }}</td>
        <td>Tokens, zero-specificity base, layout utilities, and all component styles</td>
        <td>Always</td>
      </tr>
      <tr>
        <td><code>dist/slick.min.js</code></td>
        <td>{{ slick.sizes.js.gzipKB }}</td>
        <td>Tabs, dropdown, custom select, combobox, dialog, toast, sidebar</td>
        <td>When using interactive components</td>
      </tr>
      <tr>
        <td><code>dist/slick-table.min.js</code></td>
        <td>{{ slick.sizes.table.gzipKB }}</td>
        <td>Client-side data table filtering, sorting, selection, and pagination</td>
        <td>Optional add-on (after <code>slick.min.js</code>)</td>
      </tr>
      <tr>
        <td><code>dist/slick-chart.min.js</code></td>
        <td>{{ slick.sizes.chart.gzipKB }}</td>
        <td>Chart.js 4 theming and live light/dark/theme synchronization</td>
        <td>Optional add-on (after Chart.js 4 and <code>slick.min.js</code>)</td>
      </tr>
    </tbody>
  </table>
</div>

## Browser support

Slick CSS targets modern evergreen browsers that support CSS Custom Properties, `oklch()` / `color-mix()`, `:where()`, `:has()`, and the native HTML `<dialog>` element (current Chromium, Firefox, and Safari / WebKit).
