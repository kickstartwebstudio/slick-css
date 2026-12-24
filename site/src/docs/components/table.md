---
layout: layouts/docs.njk
title: Table
summary: "Responsive plain-HTML table with horizontal scroll wrapper, caption, footer totals, and selected row styling."
requires:
  - css
classes:
  - name: sc-table-wrap
    appliesTo: "<div>"
    description: "Full-width horizontal scroll container around .sc-table."
  - name: sc-table
    appliesTo: "<table>"
    description: "Clean border-bottom row table with hover highlights, tfoot styling, and aria-selected row support."
  - name: sc-table-top
    appliesTo: "<table>"
    description: "Top-aligns th and td cells for multi-line rows (default is vertical-align: middle)."
  - name: sc-table-caption
    appliesTo: "<caption>"
    description: "Bottom-aligned muted table caption."
related:
  - title: Data table
    href: docs/components/datatable.html
    note: Add search filtering, sorting, selection, and pagination with slick-table.js.
  - title: Pagination
    href: docs/components/pagination.html
    note: Standalone pagination controls.
---

## Usage

Wrap `<table class="sc-table">` in `<div class="sc-table-wrap">` so wide tables scroll horizontally on narrow screens without causing page overflow.

```html live label="Table with caption, footer, and selected row"
<div class="sc-table-wrap">
  <table class="sc-table">
    <caption class="sc-table-caption">Recent studio invoices (USD).</caption>
    <thead>
      <tr>
        <th>Invoice</th>
        <th>Client</th>
        <th>Status</th>
        <th class="sc-text-right">Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="sc-text-bold">INV-201</td>
        <td>Northstar Logistics</td>
        <td><span class="sc-badge">Paid</span></td>
        <td class="sc-text-right">$1,250.00</td>
      </tr>
      <tr aria-selected="true">
        <td class="sc-text-bold">INV-202</td>
        <td>Bramble Bakery</td>
        <td><span class="sc-badge sc-badge-secondary">Pending</span></td>
        <td class="sc-text-right">$840.00</td>
      </tr>
      <tr>
        <td class="sc-text-bold">INV-203</td>
        <td>Alder Studio</td>
        <td><span class="sc-badge sc-badge-outline">Draft</span></td>
        <td class="sc-text-right">$490.00</td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td colspan="3">Total</td>
        <td class="sc-text-right">$2,580.00</td>
      </tr>
    </tfoot>
  </table>
</div>
```

## Variants and modifiers

Add `.sc-table-top` to `<table class="sc-table sc-table-top">` when rows contain multi-line descriptions so cells align cleanly to the top edge instead of vertically centering.

```html live label="Top-aligned table for multi-line rows"
<div class="sc-table-wrap">
  <table class="sc-table sc-table-top">
    <thead>
      <tr>
        <th>Release</th>
        <th>Summary</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="sc-text-bold">v0.5.0</td>
        <td>Initial neutral component set.<br>Responsive flexbox grid and dark mode tokens.<br>Plain HTML with zero build step.</td>
      </tr>
    </tbody>
  </table>
</div>
```

Combine `.sc-text-right` on numeric `<th>` and `<td>` cells, and `.sc-text-bold` on primary identifier columns. For client-side sorting, filtering, and pagination, see [Data table]({{ 'docs/components/datatable.html' | rel }}).

## States

Add `aria-selected="true"` to any `<tr>` to highlight it with `--sc-muted`. Hovering `tbody tr` applies a subtle translucent muted background.

## Accessibility

- Use `<caption class="sc-table-caption">` (or `aria-label` on `<table>`) to describe the table's contents.
- Use `<th scope="col">` for column headers when building complex multi-header tables.
