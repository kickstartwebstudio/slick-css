---
layout: layouts/docs.njk
title: Badge
summary: "Compact status pill with neutral, highlight, and soft-tinted semantic status variants."
requires:
  - css
includeThemes: true
classes:
  - name: sc-badge
    appliesTo: "<span>, <a>, or <button>"
    description: "Base primary status pill (12px font, rounded-md)."
  - name: sc-badge-highlight
    appliesTo: ".sc-badge"
    description: "Brand accent badge using --sc-highlight and --sc-highlight-foreground."
  - name: sc-badge-secondary
    appliesTo: ".sc-badge"
    description: "Subtle muted neutral badge."
  - name: sc-badge-info
    appliesTo: ".sc-badge"
    description: "Soft-tinted blue status badge using --sc-info."
  - name: sc-badge-success
    appliesTo: ".sc-badge"
    description: "Soft-tinted green status badge using --sc-success."
  - name: sc-badge-warning
    appliesTo: ".sc-badge"
    description: "Soft-tinted orange status badge using --sc-warning."
  - name: sc-badge-destructive
    appliesTo: ".sc-badge"
    description: "Soft-tinted red danger/error badge using --sc-destructive."
  - name: sc-badge-outline
    appliesTo: ".sc-badge"
    description: "Transparent bordered badge."
related:
  - title: Card
    href: docs/components/card.html
    note: Place badges in .sc-card-action slots.
  - title: Button
    href: docs/components/button.html
    note: Interactive buttons with matching semantic variants.
---

## Usage

Add `.sc-badge` to a `<span>`, `<a>`, or `<button>` element.

```html live label="Basic badge"
<span class="sc-badge">Published</span>
```

## Variants and modifiers

Use `.sc-badge-secondary`, `.sc-badge-outline`, or `.sc-badge-highlight` for general labels, and the soft-tinted status family (`.sc-badge-info`, `.sc-badge-success`, `.sc-badge-warning`, `.sc-badge-destructive`) for workflow states:

```html live label="Badge variants and status family"
<div class="sc-flex sc-flex-wrap sc-flex-middle sc-gap-small sc-margin-small">
  <span class="sc-badge">Primary</span>
  <span class="sc-badge sc-badge-secondary">Draft</span>
  <span class="sc-badge sc-badge-outline">Outline</span>
</div>
<div class="sc-flex sc-flex-wrap sc-flex-middle sc-gap-small sc-margin-small">
  <span class="sc-badge sc-badge-info">Submitted</span>
  <span class="sc-badge sc-badge-success">Approved</span>
  <span class="sc-badge sc-badge-warning">Pending</span>
  <span class="sc-badge sc-badge-destructive">Rejected</span>
</div>
<div class="doc-theme-panel" data-sc-theme="ocean">
  <span class="sc-badge sc-badge-highlight">Highlight (Ocean)</span>
</div>
```

## States

When placed on an `<a>` or `<button>`, `.sc-badge` adds hover color feedback automatically.

```html live label="Interactive anchor and button badges"
<div class="sc-flex sc-flex-wrap sc-flex-middle">
  <a class="sc-badge sc-badge-outline" href="#class-reference">View reference</a>&nbsp;&nbsp;
  <button class="sc-badge" type="button">Filter: Active</button>
</div>
```

## Accessibility

- Use `<span>` for non-interactive status indicators and `<a>` or `<button type="button">` only when clicking triggers navigation or an action.
- Avoid conveying critical status by color alone; include clear text inside the badge.
