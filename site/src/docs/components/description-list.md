---
layout: layouts/docs.njk
title: Description list
summary: "Opt-in metadata list styling for <dl> elements with uppercase muted terms, optional dividers, and grid support."
requires:
  - css
classes:
  - name: sc-description-list
    appliesTo: "<dl>"
    description: "Formats <dt> terms as uppercase muted labels and removes default <dd> indentation."
  - name: sc-description-list-divider
    appliesTo: "<dl>"
    description: "Adds a top hairline border and padding between flat <dd> + <dt> pairs."
related:
  - title: Table
    href: docs/components/table.html
    note: Tabular data with optional top alignment.
  - title: Card
    href: docs/components/card.html
    note: Wrap metadata lists inside bordered cards.
---

## Usage

Add `.sc-description-list` to a `<dl>` to render uppercase muted `<dt>` labels and flush-left `<dd>` values without altering bare browser `<dl>` defaults elsewhere. `.sc-description-list` applies `20px` bottom margin (`0` on `:last-child`) so stacked lists space cleanly.

```html live label="Basic description list"
<dl class="sc-description-list">
  <dt>Environment</dt>
  <dd>Production</dd>
  <dt>Region</dt>
  <dd>us-west-2</dd>
  <dt>Runtime</dt>
  <dd>Static HTML</dd>
</dl>
```

## Dividers

Add `.sc-description-list-divider` alongside `.sc-description-list` to separate flat rows with a hairline border:

```html live label="Description list with dividers"
<dl class="sc-description-list sc-description-list-divider">
  <dt>Owner</dt>
  <dd>Harbor Studio</dd>
  <dt>Plan</dt>
  <dd>Standard</dd>
  <dt>Status</dt>
  <dd>Active</dd>
</dl>
```

## Grid layout

Wrap each `<dt>` / `<dd>` pair in a `<div>` inside `.sc-grid` and `.sc-child-width-*` for multi-column metadata panels:

```html live label="Two-column description list grid"
<dl class="sc-description-list sc-grid sc-grid-small sc-child-width-1-2@s">
  <div>
    <dt>Created</dt>
    <dd>2026-01-15</dd>
  </div>
  <div>
    <dt>Updated</dt>
    <dd>2026-12-24</dd>
  </div>
</dl>
```
