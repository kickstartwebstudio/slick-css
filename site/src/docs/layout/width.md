---
layout: layouts/docs.njk
title: Width
summary: "Fractional, flexible, and fixed width classes for individual elements and uniform parent grids across all four breakpoints."
requires:
  - css
classes:
  - name: sc-width-1-1
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 100%."
  - name: sc-width-1-2
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 1/2 of the container (gap-aware inside .sc-grid)."
  - name: sc-width-1-3
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 1/3 of the container."
  - name: sc-width-2-3
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 2/3 of the container."
  - name: sc-width-1-4
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 1/4 of the container."
  - name: sc-width-3-4
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 3/4 of the container."
  - name: sc-width-1-5
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 1/5 of the container."
  - name: sc-width-2-5
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 2/5 of the container."
  - name: sc-width-3-5
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 3/5 of the container."
  - name: sc-width-4-5
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 4/5 of the container."
  - name: sc-width-1-6
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 1/6 of the container."
  - name: sc-width-5-6
    appliesTo: "Grid cell or block element"
    responsive: true
    description: "Sets width to 5/6 of the container."
  - name: sc-width-auto
    appliesTo: "Grid cell or flex item"
    responsive: true
    description: "Shrink-wraps the element to its content width."
  - name: sc-width-expand
    appliesTo: "Grid cell or flex item"
    responsive: true
    description: "Expands to fill remaining horizontal space (flex: 1; min-width: 1px)."
  - name: sc-width-small
    appliesTo: "Any element"
    responsive: true
    description: "Fixed width of 150px."
  - name: sc-width-medium
    appliesTo: "Any element"
    responsive: true
    description: "Fixed width of 300px."
  - name: sc-width-large
    appliesTo: "Any element"
    responsive: true
    description: "Fixed width of 450px."
  - name: sc-width-xlarge
    appliesTo: "Any element"
    responsive: true
    description: "Fixed width of 600px."
  - name: sc-width-2xlarge
    appliesTo: "Any element"
    responsive: true
    description: "Fixed width of 750px."
  - name: sc-child-width-1-1
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 100% width."
  - name: sc-child-width-1-2
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 1/2 width."
  - name: sc-child-width-1-3
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 1/3 width."
  - name: sc-child-width-2-3
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 2/3 width."
  - name: sc-child-width-1-4
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 1/4 width."
  - name: sc-child-width-3-4
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 3/4 width."
  - name: sc-child-width-1-5
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 1/5 width."
  - name: sc-child-width-2-5
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 2/5 width."
  - name: sc-child-width-3-5
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 3/5 width."
  - name: sc-child-width-4-5
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 4/5 width."
  - name: sc-child-width-1-6
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 1/6 width."
  - name: sc-child-width-5-6
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to 5/6 width."
  - name: sc-child-width-auto
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Sets all direct children to auto width."
  - name: sc-child-width-expand
    appliesTo: "Parent container (usually .sc-grid)"
    responsive: true
    description: "Distributes remaining space evenly across all direct children."
related:
  - title: Grid
    href: docs/layout/grid.html
    note: Combine width classes with .sc-grid gutters.
  - title: Flex
    href: docs/layout/flex.html
    note: Control flex item sizing and alignment.
---

## Usage

Apply `.sc-child-width-*` on a parent `.sc-grid` when every column shares the same width, or put `.sc-width-*` on individual children for asymmetric layouts.

Any responsive width class (such as `.sc-width-2-3@s` or `.sc-child-width-1-3@m`) automatically defaults to `100%` width (`max-width: 100%`) below its breakpoint—no explicit `.sc-width-1-1` or `.sc-child-width-1-1` is needed.

```html live label="Child width with responsive breakpoints"
<div class="sc-grid sc-grid-small sc-child-width-1-2@s sc-child-width-1-4@l">
  <div><div class="sc-card"><div class="sc-card-content">1</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">2</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">3</div></div></div>
  <div><div class="sc-card"><div class="sc-card-content">4</div></div></div>
</div>
```

## Override precedence

Because every `.sc-child-width-*` rule is wrapped in `:where(...)` (zero specificity), a direct `.sc-width-*` class on any child **always wins**, even when the parent defines a wider breakpoint rule.

```html live label="Auto + expand and child override"
<div class="sc-grid sc-grid-small sc-child-width-1-3@s">
  <div class="sc-width-auto@s">
    <div class="sc-card"><div class="sc-card-content">Auto width</div></div>
  </div>
  <div class="sc-width-expand@s">
    <div class="sc-card"><div class="sc-card-content">Expands to fill remaining width</div></div>
  </div>
</div>
```

## Fixed widths

Fixed width classes (`small` 150px, `medium` 300px, `large` 450px, `xlarge` 600px, `2xlarge` 750px) are useful for search inputs, narrow form columns, and sidebars.

```html live label="Fixed width controls"
<div class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="w-small">Small (150px)</label>
    <input class="sc-input sc-width-small" id="w-small" type="text" placeholder="150px">
  </div>
  <div class="sc-field">
    <label class="sc-label" for="w-medium">Medium (300px)</label>
    <input class="sc-input sc-width-medium" id="w-medium" type="text" placeholder="300px">
  </div>
</div>
```

## Responsive breakpoints

Every width class supports four mobile-first min-width suffixes:

<div class="sc-table-wrap">
  <table class="sc-table">
    <thead>
      <tr>
        <th>Suffix</th>
        <th>Media query</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>*(none)*</td><td>All viewport widths</td></tr>
      <tr><td><code>@s</code></td><td><code>@media (min-width: 640px)</code></td></tr>
      <tr><td><code>@m</code></td><td><code>@media (min-width: 960px)</code></td></tr>
      <tr><td><code>@l</code></td><td><code>@media (min-width: 1200px)</code></td></tr>
      <tr><td><code>@xl</code></td><td><code>@media (min-width: 1600px)</code></td></tr>
    </tbody>
  </table>
</div>
