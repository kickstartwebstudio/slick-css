---
layout: layouts/docs.njk
title: Utilities
summary: "Responsive visibility toggles (@s/@m/@l/@xl), overflow scrolling, and full-viewport height helpers."
requires:
  - css
classes:
  - name: sc-visible@s
    appliesTo: "Any element"
    description: "Hidden below 640px; visible from 640px and up."
  - name: sc-visible@m
    appliesTo: "Any element"
    description: "Hidden below 960px; visible from 960px and up."
  - name: sc-visible@l
    appliesTo: "Any element"
    description: "Hidden below 1200px; visible from 1200px and up."
  - name: sc-visible@xl
    appliesTo: "Any element"
    description: "Hidden below 1600px; visible from 1600px and up."
  - name: sc-hidden@s
    appliesTo: "Any element"
    description: "Visible below 640px; hidden from 640px and up."
  - name: sc-hidden@m
    appliesTo: "Any element"
    description: "Visible below 960px; hidden from 960px and up."
  - name: sc-hidden@l
    appliesTo: "Any element"
    description: "Visible below 1200px; hidden from 1200px and up."
  - name: sc-hidden@xl
    appliesTo: "Any element"
    description: "Visible below 1600px; hidden from 1600px and up."
  - name: sc-overflow-auto
    appliesTo: "Any container"
    description: "Sets overflow: auto for scrollable panels or code/data regions."
  - name: sc-height-viewport
    appliesTo: "Any container"
    description: "Sets min-height: 100dvh for full-viewport layouts."
related:
  - title: Width
    href: docs/layout/width.html
    note: Responsive column widths across the same four breakpoints.
  - title: Flex
    href: docs/layout/flex.html
    note: Responsive flex direction and alignment utilities.
---

## Responsive visibility

Show or hide elements at any of the four breakpoints (`@s` 640px, `@m` 960px, `@l` 1200px, `@xl` 1600px):

```html live label="Responsive visibility badges"
<div class="sc-flex sc-flex-wrap sc-gap-small">
  <span class="sc-badge sc-hidden@m">Visible on mobile (&lt; 960px)</span>
  <span class="sc-badge sc-badge-secondary sc-visible@m">Visible on desktop (&gt;= 960px)</span>
</div>
```

## Overflow and viewport height

Use `.sc-overflow-auto` to contain scrollable regions and `.sc-height-viewport` (`min-height: 100dvh`) for full-height page shells or centered login views.

```html live label="Scrollable overflow panel"
<div class="sc-card sc-overflow-auto" style="max-height: 110px;">
  <div class="sc-card-content">
    <p class="sc-margin-small">Line 1 — scrollable container (.sc-overflow-auto)</p>
    <p class="sc-margin-small">Line 2 — additional content</p>
    <p class="sc-margin-small">Line 3 — additional content</p>
    <p class="sc-margin-remove">Line 4 — bottom of scroll area</p>
  </div>
</div>
```
