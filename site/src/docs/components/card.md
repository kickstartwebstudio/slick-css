---
layout: layouts/docs.njk
title: Card
summary: "Structured surface container with header action grid, automatic stat-card sizing, content, footer, and equal-height grid stretching."
requires:
  - css
classes:
  - name: sc-card
    appliesTo: "<div> or <section>"
    description: "Rounded bordered surface container with 24px vertical padding/gap; stretches to height: 100% when it is the :only-child of .sc-grid > *."
  - name: sc-card-header
    appliesTo: "<div>"
    description: "Two-column header grid placing title/description in column 1 and .sc-card-action in column 2."
  - name: sc-card-title
    appliesTo: "<div>, <h2>, or <h3>"
    description: "Card heading (1rem default, or 1.5rem automatically when preceded by .sc-card-description)."
  - name: sc-card-description
    appliesTo: "<div> or <p>"
    description: "Muted subtitle or stat label inside .sc-card-header or .sc-card-footer."
  - name: sc-card-action
    appliesTo: "<div>"
    description: "Top-right action slot spanning two header rows."
  - name: sc-card-content
    appliesTo: "<div>"
    description: "Main padded body area of the card."
  - name: sc-card-footer
    appliesTo: "<div>"
    description: "Flex footer row for actions or metadata."
related:
  - title: Grid
    href: docs/layout/grid.html
    note: Arrange cards into responsive equal-height columns.
  - title: Badge
    href: docs/components/badge.html
    note: Display status pills inside .sc-card-action.
---

## Usage

Combine `.sc-card` with `.sc-card-header`, `.sc-card-content`, and `.sc-card-footer`. Any section can be omitted if not needed. Because `.sc-card` sets `padding-block: 24px` and its child slots set `padding-inline: 24px`, you can also combine `.sc-card` and `.sc-card-content` on a single `<div>` for compact single-section panels.

```html live label="Standard card with header action"
<div class="sc-card">
  <div class="sc-card-header">
    <div class="sc-card-title">Deployment settings</div>
    <div class="sc-card-description">Manage automatic builds and preview URLs.</div>
    <div class="sc-card-action"><span class="sc-badge">Active</span></div>
  </div>
  <div class="sc-card-content">
    <p class="sc-margin-remove">Production deploys run automatically when commits land on the main branch.</p>
  </div>
  <div class="sc-card-footer">
    <button class="sc-button" type="button">Save settings</button>
  </div>
</div>
```

## Variants and modifiers

### Stat-card pattern and equal-height grid

Place `.sc-card-description` *before* `.sc-card-title` inside `.sc-card-header` to activate the automatic `1.5rem` KPI headline rule (`.sc-card-description + .sc-card-title`). A single `.sc-card` child (`:only-child`) inside `.sc-grid > *` stretches to `height: 100%` automatically, while multiple stacked cards inside one column size naturally without overflowing.

```html live label="KPI stat cards in an equal-height grid"
<div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-2@s">
  <div>
    <div class="sc-card">
      <div class="sc-card-header">
        <div class="sc-card-description">Monthly revenue</div>
        <div class="sc-card-title">$48,920</div>
        <div class="sc-card-action"><span class="sc-badge sc-badge-outline">+12.4%</span></div>
      </div>
      <div class="sc-card-footer">
        <span class="sc-card-description">Compared to last 30 days</span>
      </div>
    </div>
  </div>
  <div>
    <div class="sc-card">
      <div class="sc-card-header">
        <div class="sc-card-description">Open tickets</div>
        <div class="sc-card-title">14</div>
        <div class="sc-card-action"><span class="sc-badge sc-badge-secondary">3 urgent</span></div>
      </div>
      <div class="sc-card-content">
        <p class="sc-text-small sc-text-muted sc-margin-remove">Even with extra body content, both cards match height inside .sc-grid.</p>
      </div>
    </div>
  </div>
</div>
```

## States

`.sc-card` reads `--sc-card`, `--sc-card-foreground`, and `--sc-border`, adapting automatically in `.sc-dark` and themed containers.

## Accessibility

- Use semantic heading tags (`<h2>` or `<h3>`) with `.sc-card-title` when the card introduces a document section, keeping heading levels sequential.
