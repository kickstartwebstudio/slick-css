---
layout: layouts/docs.njk
title: What does not exist yet
summary: "Honest inventory of common layout helpers and components that are not yet in Slick CSS, and how to style them safely today."
requires:
  - css
related:
  - title: Theming
    href: docs/theming.html
    note: Use --sc-* tokens in page-local CSS so custom helpers support light and dark mode.
  - title: Grid
    href: docs/layout/grid.html
    note: Multi-column flexbox grid available today.
---

## Why this page exists

Slick CSS keeps its core small (`{{ slick.sizes.css.gzipKB }}` gzipped CSS) by shipping only the primitives and components that are tested and complete. Never invent `sc-*` class names that are not in `dist/slick.css`—they will silently do nothing.

## Layout and spacing not in Slick

- Page padding and positioning: `sc-padding-*`, `sc-position-*`
- Grid extras: `sc-grid-divider` (note: `.sc-grid-match` and `.sc-card` inside `.sc-grid > *` already stretch to equal height)

## Typography and inline helpers not in Slick

- Headings and lead text: `sc-heading-*`, `sc-text-large`, `sc-text-lead`
- Links, lists, dividers, and code: `sc-link-*`, `sc-list`, `sc-divider`, `sc-code`

## Components not in Slick yet

- Date, input, and media helpers: `sc-calendar`, `sc-date-picker`, `sc-drawer`, `sc-kbd`, `sc-slider`, `sc-toggle`

## How to style gaps safely today

When a page needs a max-width container, section padding, or a custom layout rule not listed in the class reference, use a clearly prefixed page-local class (such as `.app-container` or `.page-section`) backed by `--sc-*` custom properties. Never use the `sc-` prefix for custom classes and never hardcode light-only hex colors:

```css
.app-container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 20px;
}

.app-callout {
  padding: 16px;
  border: 1px solid var(--sc-border);
  border-radius: var(--sc-radius-lg);
  background-color: var(--sc-muted);
  color: var(--sc-foreground);
}
```
