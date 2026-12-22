---
layout: layouts/docs.njk
title: Container
summary: "Centered page containers with responsive horizontal padding and four max-width presets."
requires:
  - css
classes:
  - name: sc-container
    appliesTo: "<div>, <section>, or <main>"
    description: "Centered 1200px max-width container with responsive horizontal padding (16px mobile, 32px at @s, 40px at @m)."
  - name: sc-container-xsmall
    appliesTo: ".sc-container"
    description: "Narrows container max-width to 750px."
  - name: sc-container-small
    appliesTo: ".sc-container"
    description: "Narrows container max-width to 900px."
  - name: sc-container-large
    appliesTo: ".sc-container"
    description: "Expands container max-width to 1400px."
related:
  - title: Section
    href: docs/layout/section.html
    note: Pair containers with vertical section padding.
  - title: Grid
    href: docs/layout/grid.html
    note: Arrange multi-column content inside containers.
---

## Usage

Add `.sc-container` to center page content horizontally with responsive side gutters (`16px` on mobile, `32px` from `640px`, and `40px` from `960px`).

```html live label="Default container"
<div class="sc-container">
  <div class="sc-card">
    <div class="sc-card-content">Centered inside .sc-container (max-width: 1200px).</div>
  </div>
</div>
```

## Variants and modifiers

Compose `.sc-container` with `-xsmall` (`750px`), `-small` (`900px`), or `-large` (`1400px`) to constrain reading width or expand wide dashboards:

```html live label="Container width modifiers"
<div class="sc-container sc-container-xsmall sc-margin-small">
  <div class="sc-card"><div class="sc-card-content">XSmall (750px)</div></div>
</div>
<div class="sc-container sc-container-small sc-margin-small">
  <div class="sc-card"><div class="sc-card-content">Small (900px)</div></div>
</div>
<div class="sc-container sc-container-large">
  <div class="sc-card"><div class="sc-card-content">Large (1400px)</div></div>
</div>
```
