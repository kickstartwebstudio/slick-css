---
layout: layouts/docs.njk
title: Grid
summary: "Pure CSS flexbox grid with responsive gutters, zero JavaScript attributes, and automatic equal-height card cells."
requires:
  - css
classes:
  - name: sc-grid
    appliesTo: "Grid container (div, ul, section)"
    description: "Flexbox wrapping container with 30px gap (< 1200px) and 40px gap (>= 1200px)."
  - name: sc-grid-small
    appliesTo: ".sc-grid container"
    description: "Sets a 15px gutter at all viewports."
  - name: sc-grid-medium
    appliesTo: ".sc-grid container"
    description: "Locks a 30px gutter at all viewports."
  - name: sc-grid-large
    appliesTo: ".sc-grid container"
    description: "Sets a 40px gutter (< 1200px) and 70px gutter (>= 1200px)."
  - name: sc-grid-collapse
    appliesTo: ".sc-grid container"
    description: "Removes gutters completely (0px gap)."
  - name: sc-grid-match
    appliesTo: ".sc-grid container"
    description: "Stretches direct non-width cell children to equal height across each row."
related:
  - title: Width
    href: docs/layout/width.html
    note: Set column widths with fractions, fixed widths, and breakpoints.
  - title: Flex
    href: docs/layout/flex.html
    note: Align, wrap, and distribute flex items.
---

## Usage

Add `.sc-grid` to a container and pair its direct children with [Width]({{ 'docs/layout/width.html' | rel }}) classes (`.sc-width-*` on children or `.sc-child-width-*` on the grid). No JavaScript or extra HTML attributes are required.

`.sc-grid` uses an unregistered-safe `@property --sc-cell-gap` internally so fractional widths subtract the active gap automatically without negative margins.

```html live label="Basic responsive grid"
<div class="sc-grid sc-grid-small">
  <div class="sc-width-1-1 sc-width-2-3@m">
    <div class="sc-card">
      <div class="sc-card-content">Main column (2/3 from @m)</div>
    </div>
  </div>
  <div class="sc-width-1-1 sc-width-1-3@m">
    <div class="sc-card">
      <div class="sc-card-content">Side column (1/3 from @m)</div>
    </div>
  </div>
</div>
```

## Gutter modifiers

Combine `.sc-grid` with a single gutter modifier to tighten or expand spacing:

```html live label="Grid gutter variants"
<div class="sc-grid sc-grid-collapse sc-child-width-1-3 sc-margin-small">
  <div><div class="sc-card"><div class="sc-card-content">Collapse (0px)</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">Collapse (0px)</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">Collapse (0px)</div></div></div>
</div>

<div class="sc-grid sc-grid-small sc-child-width-1-3 sc-margin-small">
  <div><div class="sc-card"><div class="sc-card-content">Small (15px)</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">Small (15px)</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">Small (15px)</div></div></div>
</div>

<div class="sc-grid sc-grid-medium sc-child-width-1-3">
  <div><div class="sc-card"><div class="sc-card-content">Medium (30px)</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">Medium (30px)</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">Medium (30px)</div></div></div>
</div>
```

## Isolated iframe preview: nested grids

Grids nest cleanly because `--sc-cell-gap` does not inherit (`inherits: false`), so an inner `.sc-grid-small` calculates its own gutter independently from an outer `.sc-grid-large`. The preview below runs inside an isolated `<iframe>` loading only `slick.min.css`:

```html live iframe height=210 label="Nested grids (isolated slick.min.css)"
<div class="sc-grid sc-grid-medium sc-child-width-1-1 sc-child-width-1-2@s">
  <div>
    <div class="sc-card">
      <div class="sc-card-header">
        <div class="sc-card-title">Outer column A</div>
        <div class="sc-card-description">Cards directly inside grid cells stretch to equal height.</div>
      </div>
    </div>
  </div>
  <div>
    <div class="sc-grid sc-grid-small sc-child-width-1-2">
      <div><div class="sc-card"><div class="sc-card-content">Nested 1</div></div></div>
      <div><div class="sc-card"><div class="sc-card-content">Nested 2</div></div></div>
    </div>
  </div>
</div>
```

## Equal-height cells (`.sc-grid-match`)

`.sc-card` directly inside `.sc-grid > *` already stretches to `height: 100%`. Add `.sc-grid-match` when grid cells contain custom containers or panels that should also match height across each row:

```html live label="Equal-height custom panels with .sc-grid-match"
<div class="sc-grid sc-grid-small sc-grid-match sc-child-width-1-2@s">
  <div>
    <div class="sc-card"><div class="sc-card-content">Short panel</div></div>
  </div>
  <div>
    <div class="sc-card"><div class="sc-card-content">Taller panel with multiple lines of text that stretches the sibling cell to match height.</div></div>
  </div>
</div>
```

## Accessibility

`.sc-grid` sets `list-style: none`, `margin: 0`, and `padding: 0`, so you can apply it directly to `<ul>` or `<ol>` when presenting a semantic list of cards without losing list semantics.
