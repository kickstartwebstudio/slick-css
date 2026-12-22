---
layout: layouts/docs.njk
title: Margin
summary: "Consistent vertical spacing classes with automatic sibling top margins and zero trailing margin on :last-child."
requires:
  - css
classes:
  - name: sc-margin
    appliesTo: "Any block element"
    description: "20px bottom margin, 20px top margin after a sibling, and 0 bottom margin on :last-child."
  - name: sc-margin-small
    appliesTo: "Any block element"
    description: "10px vertical margin with sibling top spacing and :last-child collapse."
  - name: sc-margin-medium
    appliesTo: "Any block element"
    description: "40px vertical margin with sibling top spacing and :last-child collapse."
  - name: sc-margin-large
    appliesTo: "Any block element"
    description: "40px vertical margin (< 1200px) and 70px (>= 1200px) with :last-child collapse."
  - name: sc-margin-top
    appliesTo: "Any block element"
    description: "Adds 20px top margin only."
  - name: sc-margin-small-top
    appliesTo: "Any block element"
    description: "Adds 10px top margin only."
  - name: sc-margin-medium-top
    appliesTo: "Any block element"
    description: "Adds 40px top margin only."
  - name: sc-margin-large-top
    appliesTo: "Any block element"
    description: "Adds 40px top margin (< 1200px) and 70px (>= 1200px)."
  - name: sc-margin-bottom
    appliesTo: "Any block element"
    description: "Adds 20px bottom margin only."
  - name: sc-margin-small-bottom
    appliesTo: "Any block element"
    description: "Adds 10px bottom margin only."
  - name: sc-margin-medium-bottom
    appliesTo: "Any block element"
    description: "Adds 40px bottom margin only."
  - name: sc-margin-large-bottom
    appliesTo: "Any block element"
    description: "Adds 40px bottom margin (< 1200px) and 70px (>= 1200px)."
  - name: sc-margin-left
    appliesTo: "Any element"
    description: "Adds 20px left margin only."
  - name: sc-margin-right
    appliesTo: "Any element"
    description: "Adds 20px right margin only."
  - name: sc-margin-small-left
    appliesTo: "Any element"
    description: "Adds 10px left margin only."
  - name: sc-margin-small-right
    appliesTo: "Any element"
    description: "Adds 10px right margin only."
  - name: sc-margin-remove
    appliesTo: "Any element"
    description: "Removes all margins (margin: 0 !important)."
  - name: sc-margin-remove-top
    appliesTo: "Any element"
    description: "Removes top margin (margin-top: 0 !important)."
  - name: sc-margin-remove-bottom
    appliesTo: "Any element"
    description: "Removes bottom margin (margin-bottom: 0 !important)."
related:
  - title: Grid
    href: docs/layout/grid.html
    note: Use .sc-grid for horizontal and vertical gaps between cards.
  - title: Flex
    href: docs/layout/flex.html
    note: Align items inside rows and toolbars.
---

## Usage and `:last-child` collapsing

The core scale classes (`.sc-margin-small`, `.sc-margin`, `.sc-margin-medium`, `.sc-margin-large`) add bottom margin, add matching top margin whenever the element follows a sibling (`* + .sc-margin`), and automatically reset `margin-bottom: 0` on `:last-child` so containers never accumulate trailing whitespace.

```html live label="Vertical spacing scale"
<div class="sc-card sc-margin-small">
  <div class="sc-card-content">Small spacing (10px)</div>
</div>
<div class="sc-card sc-margin">
  <div class="sc-card-content">Default spacing (20px)</div>
</div>
<div class="sc-card sc-margin-medium">
  <div class="sc-card-content">Medium spacing (40px — collapses bottom margin as last child)</div>
</div>
```

## Directional, inline, and removal modifiers

Use `.sc-margin-top`, `.sc-margin-bottom`, `.sc-margin-left`, `.sc-margin-right` (plus `-small-top`, `-medium-top`, `-large-top`, `-small-bottom`, `-medium-bottom`, `-large-bottom`, `-small-left`, `-small-right`) when you want spacing on a single edge, and `.sc-margin-remove*` to zero out default margins:

```html live label="Removing default margins"
<div class="sc-card">
  <div class="sc-card-content">
    <p class="sc-text-bold sc-margin-remove">Compact heading</p>
    <p class="sc-text-small sc-text-muted sc-margin-remove-bottom">No extra space below the final paragraph.</p>
  </div>
</div>
```
