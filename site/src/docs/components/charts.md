---
layout: layouts/docs.njk
title: Charts
summary: "Chart.js 4 theming wrapper with automatic light/dark/theme synchronization and three responsive height presets."
requires:
  - css
  - js
  - chart
classes:
  - name: sc-chart
    appliesTo: "<div>"
    description: "Default 300px responsive chart container wrapping a <canvas>."
  - name: sc-chart-small
    appliesTo: ".sc-chart"
    description: "Compact 200px chart container modifier."
  - name: sc-chart-large
    appliesTo: ".sc-chart"
    description: "Tall 400px chart container modifier."
attributes:
  - name: data-sc-chart
    element: "<canvas> inside .sc-chart"
    description: "JSON Chart.js configuration auto-initialized and themed by slick-chart.min.js."
related:
  - title: Theming
    href: docs/theming.html
    note: How --sc-chart-1..5 tokens adapt across light, dark, and brand themes.
  - title: JavaScript
    href: docs/javascript.html
    note: Programmatic SlickCSS.chart() and SlickCSS.chartPalette() API.
---

## Usage

Load Chart.js 4 (MIT optional peer dependency, never bundled into `slick-chart.min.js`), then `slick.min.js`, then `slick-chart.min.js`. Place `<canvas data-sc-chart='...'>` inside `.sc-chart`.

The live examples below run inside isolated `<iframe>` previews loading local `chart.umd.js` + `slick.min.js` + `slick-chart.min.js` so they work 100% offline without bloating the main documentation page. Toggle **Dark preview** to watch `slick-chart.js` re-read `--sc-chart-1..5` and re-theme the canvas automatically.

```html live iframe height=440 label="Declarative bar chart with live dark-mode re-theming"
<div class="sc-card">
  <div class="sc-card-header">
    <div class="sc-card-title">Monthly signups</div>
    <div class="sc-card-description">Auto-themed from --sc-chart-1..5 and --sc-border.</div>
  </div>
  <div class="sc-card-content">
    <div class="sc-chart">
      <canvas data-sc-chart='{"type":"bar","data":{"labels":["Jan","Feb","Mar","Apr","May","Jun"],"datasets":[{"label":"Signups","data":[42,58,51,74,69,88]}]}}'></canvas>
    </div>
  </div>
</div>
```

## Variants and modifiers

Use `.sc-chart-small` (200px), `.sc-chart` (300px default), or `.sc-chart-large` (400px) to control container height. `slick-chart.min.js` configures `bar`, `line`, `doughnut`, and `pie` charts with matching tooltip, legend, gridline, and palette defaults.

```html live iframe height=260 label="Compact line and doughnut charts (.sc-chart-small)"
<div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-2@s">
  <div>
    <div class="sc-chart sc-chart-small">
      <canvas data-sc-chart='{"type":"line","data":{"labels":["Mon","Tue","Wed","Thu","Fri"],"datasets":[{"label":"Visits","data":[120,190,170,240,220],"fill":true}]}}'></canvas>
    </div>
  </div>
  <div>
    <div class="sc-chart sc-chart-small">
      <canvas data-sc-chart='{"type":"doughnut","data":{"labels":["Direct","Referral","Organic"],"datasets":[{"data":[52,28,20]}]}}'></canvas>
    </div>
  </div>
</div>
```

## States

`slick-chart.min.js` observes `class` and `data-sc-theme` attributes across the document via `MutationObserver`. It computes a theme signature from resolved `--sc-*` colors and calls `chart.update("none")` **only** when the resolved palette actually changes—so unrelated class toggles such as `.sc-scroll-locked` when opening a dialog trigger zero unnecessary redraws.

## JavaScript and `data-sc-*` attributes

```js
// Programmatic chart creation
const chart = SlickCSS.chart("#revenue-canvas", {
  type: "line",
  data: {
    labels: ["Q1", "Q2", "Q3", "Q4"],
    datasets: [{ label: "Revenue", data: [18, 24, 29, 36] }]
  }
});

// Read the 5 resolved CSS colors for custom legends or sparklines
const palette = SlickCSS.chartPalette();
```

## Accessibility

- Provide a descriptive `aria-label` or `role="img"` on `<canvas>` when the chart conveys standalone data, or pair it with a summary table or `.sc-card-description`.
- Generated themes verify `>= 3.0:1` contrast between every `--sc-chart-1..5` color and `--sc-card` in both light and dark modes.
