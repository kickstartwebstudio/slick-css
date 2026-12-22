---
layout: layouts/docs.njk
title: Breadcrumb
summary: "Semantic hierarchy trail with wrapping list items, separator slots, and current-page emphasis."
requires:
  - css
classes:
  - name: sc-breadcrumb
    appliesTo: "<nav>"
    description: "Breadcrumb navigation wrapper."
  - name: sc-breadcrumb-list
    appliesTo: "<ol>"
    description: "Wrapping horizontal flex list of breadcrumb items."
  - name: sc-breadcrumb-item
    appliesTo: "<li>"
    description: "Individual link or text item with hover underline."
  - name: sc-breadcrumb-separator
    appliesTo: "<li>"
    description: "Muted separator slot (auto-sizes child <svg> to 14x14)."
  - name: sc-breadcrumb-current
    appliesTo: "<li> or <span>"
    description: "Foreground-colored medium-weight current page item."
related:
  - title: Navbar
    href: docs/components/navbar.html
    note: Top-level site navigation.
  - title: Pagination
    href: docs/components/pagination.html
    note: Page-to-page sequence navigation.
---

## Usage

Use `<nav class="sc-breadcrumb" aria-label="Breadcrumb">` with an ordered list `<ol class="sc-breadcrumb-list">`:

```html live label="Breadcrumb trail"
<nav class="sc-breadcrumb" aria-label="Breadcrumb">
  <ol class="sc-breadcrumb-list">
    <li class="sc-breadcrumb-item"><a href="#usage">Home</a></li>
    <li class="sc-breadcrumb-separator" aria-hidden="true">/</li>
    <li class="sc-breadcrumb-item"><a href="#class-reference">Settings</a></li>
    <li class="sc-breadcrumb-separator" aria-hidden="true">/</li>
    <li class="sc-breadcrumb-item sc-breadcrumb-current" aria-current="page">Billing</li>
  </ol>
</nav>
```

## Variants and modifiers

Place an inline 14px SVG chevron inside `.sc-breadcrumb-separator` instead of `/` when a chevron divider is preferred.

## Accessibility

- Wrap in `<nav aria-label="Breadcrumb">`, mark separators with `aria-hidden="true"`, and put `aria-current="page"` on `.sc-breadcrumb-current`.
