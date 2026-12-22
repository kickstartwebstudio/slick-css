---
layout: layouts/docs.njk
title: Installation
summary: "Load Slick CSS from a pinned jsDelivr CDN URL or npm package, add optional scripts, and switch between light and dark mode."
requires:
  - css
  - js
related:
  - title: Theming
    href: docs/theming.html
    note: Generate brand themes and inspect all 46 design tokens.
  - title: JavaScript
    href: docs/javascript.html
    note: Explore event delegation, data attributes, and window.SlickCSS.
---

## Pinned CDN (recommended for plain HTML)

Include the stylesheet in `<head>` and `slick.min.js` before `</body>`. Always pin an explicit release tag (`@{{ slick.version }}`) in production rather than `@main` or `@latest`: pinned tags are immutable and cached cleanly, whereas `@main` can serve stale or breaking changes unexpectedly.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My App</title>
  <link rel="stylesheet" href="{{ slick.cdnBase }}/slick.min.css">
</head>
<body>
  <main>
    <button class="sc-button" type="button" data-sc-toast="Ready">Say hello</button>
  </main>

  <script src="{{ slick.cdnBase }}/slick.min.js" defer></script>
</body>
</html>
```

## Optional add-ons

Load add-on scripts only on pages that need them, after `slick.min.js`. For charts, load Chart.js 4 before `slick-chart.min.js`.

```html
<!-- Data Table add-on -->
<script src="{{ slick.cdnBase }}/slick-table.min.js" defer></script>

<!-- Charts add-on (requires Chart.js 4 peer) -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js" defer></script>
<script src="{{ slick.cdnBase }}/slick-chart.min.js" defer></script>
```

## Install via npm

```bash
npm install slick-css@{{ slick.version }}
```

Import or copy the built files from `node_modules/slick-css/dist/`:

- `node_modules/slick-css/dist/slick.min.css`
- `node_modules/slick-css/dist/slick.min.js`
- `node_modules/slick-css/dist/slick-table.min.js`
- `node_modules/slick-css/dist/slick-chart.min.js`

## File sizes

Measured directly from the built `dist/` files for v{{ slick.version }}:

<div class="sc-table-wrap">
  <table class="sc-table">
    <thead>
      <tr>
        <th>File</th>
        <th class="sc-text-right">Minified</th>
        <th class="sc-text-right">Gzipped</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>slick.min.css</code></td>
        <td class="sc-text-right">{{ slick.sizes.css.rawKB }}</td>
        <td class="sc-text-right">{{ slick.sizes.css.gzipKB }}</td>
      </tr>
      <tr>
        <td><code>slick.min.js</code></td>
        <td class="sc-text-right">{{ slick.sizes.js.rawKB }}</td>
        <td class="sc-text-right">{{ slick.sizes.js.gzipKB }}</td>
      </tr>
      <tr>
        <td><code>slick-table.min.js</code></td>
        <td class="sc-text-right">{{ slick.sizes.table.rawKB }}</td>
        <td class="sc-text-right">{{ slick.sizes.table.gzipKB }}</td>
      </tr>
      <tr>
        <td><code>slick-chart.min.js</code></td>
        <td class="sc-text-right">{{ slick.sizes.chart.rawKB }}</td>
        <td class="sc-text-right">{{ slick.sizes.chart.gzipKB }}</td>
      </tr>
    </tbody>
  </table>
</div>

## Dark mode

Add the `.sc-dark` class to `<html>`, `<body>`, or **any ancestor container**. It automatically switches `color-scheme`, background, foreground, and all semantic surface tokens inside that subtree.

```js
document.documentElement.classList.toggle("sc-dark");
```

You can also scope `.sc-dark` to a single section or preview container without changing the rest of the page. Use the **Dark preview** button below to test toggling `.sc-dark` on a nested surface, or inspect the inline `.sc-dark` card directly:

```html live label="Scoped dark mode"
<div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-2@s">
  <div>
    <div class="sc-card">
      <div class="sc-card-header">
        <div class="sc-card-title">Light surface</div>
        <div class="sc-card-description">Inherits page tokens.</div>
      </div>
      <div class="sc-card-content">
        <button class="sc-button" type="button">Primary</button>&nbsp;&nbsp;
        <button class="sc-button sc-button-outline" type="button">Outline</button>
      </div>
    </div>
  </div>
  <div>
    <div class="sc-dark">
      <div class="sc-card">
        <div class="sc-card-header">
          <div class="sc-card-title">Dark subtree</div>
          <div class="sc-card-description">Wrapped in <code>.sc-dark</code>.</div>
        </div>
        <div class="sc-card-content">
          <button class="sc-button" type="button">Primary</button>&nbsp;&nbsp;
          <button class="sc-button sc-button-outline" type="button">Outline</button>
        </div>
      </div>
    </div>
  </div>
</div>
```
