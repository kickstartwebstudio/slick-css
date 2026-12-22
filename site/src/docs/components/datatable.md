---
layout: layouts/docs.njk
title: Data table
summary: "Client-side search filtering, locale-aware numeric/date/text sorting, row selection, pagination, and dynamic row refresh."
requires:
  - css
  - js
  - table
classes:
  - name: sc-datatable
    appliesTo: "<div>"
    description: "Root container for a data table with toolbar, table wrapper, and footer."
  - name: sc-datatable-toolbar
    appliesTo: "<div>"
    description: "Flex toolbar row for filter inputs, actions, and status badges."
  - name: sc-datatable-footer
    appliesTo: "<div>"
    description: "Footer row aligning selection count on the left and pagination on the right."
  - name: sc-datatable-empty
    appliesTo: "<tr>"
    description: "Fallback table row revealed automatically when zero rows match the active filter."
  - name: sc-table-sort
    appliesTo: "<button inside th>"
    description: "Sortable column header button showing ascending/descending direction chevrons."
attributes:
  - name: data-sc-table
    element: ".sc-datatable wrapper"
    description: "Activates slick-table.js controller on the table."
  - name: data-sc-page-size
    element: ".sc-datatable wrapper"
    description: "Number of rows displayed per page (defaults to 10)."
  - name: data-sc-table-filter
    element: "<input> inside .sc-datatable"
    description: "Debounced (100ms) text filter across all row cell contents."
  - name: data-sc-sort
    element: "button.sc-table-sort"
    description: "Column sort mode: 'text', 'number', or 'date' (cycles ascending -> descending -> none)."
  - name: data-sc-table-select-all
    element: "<input type='checkbox'> in thead"
    description: "Selects or clears all currently visible rows on the active page."
  - name: data-sc-table-select
    element: "<input type='checkbox'> in tbody row"
    description: "Selects an individual row and sets aria-selected='true'."
  - name: data-sc-table-count
    element: "<span> inside .sc-datatable-footer"
    description: "Live selection summary ('X of Y row(s) selected.') updated via textContent."
  - name: data-sc-table-pages
    element: "<nav class='sc-pagination'>"
    description: "Container where slick-table.js renders Previous, page number, and Next buttons."
  - name: data-sc-page
    element: "generated button inside [data-sc-table-pages]"
    description: "Target page number for pagination clicks."
related:
  - title: Table
    href: docs/components/table.html
    note: Plain CSS table styling without JavaScript.
  - title: Dropdown menu
    href: docs/components/dropdown.html
    note: Viewport-positioned row action menus inside table cells.
---

## Usage

Load `slick-table.min.js` after `slick.min.js` and add `data-sc-table` to `.sc-datatable`.

```html live label="Interactive data table (filter, sort, select, paginate)"
<div class="sc-datatable" data-sc-table data-sc-page-size="4" id="docs-dt">
  <div class="sc-datatable-toolbar">
    <input class="sc-input sc-width-medium" type="search" data-sc-table-filter placeholder="Filter invoices..." aria-label="Filter invoices">
  </div>
  <div class="sc-table-wrap">
    <table class="sc-table">
      <thead>
        <tr>
          <th><input class="sc-checkbox" type="checkbox" data-sc-table-select-all aria-label="Select all visible rows"></th>
          <th aria-sort="none"><button class="sc-table-sort" type="button" data-sc-sort="text">Invoice</button></th>
          <th aria-sort="none"><button class="sc-table-sort" type="button" data-sc-sort="text">Client</button></th>
          <th aria-sort="none"><button class="sc-table-sort" type="button" data-sc-sort="number">Amount</button></th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><input class="sc-checkbox" type="checkbox" data-sc-table-select aria-label="Select INV-2001"></td>
          <td class="sc-text-bold">INV-2001</td>
          <td>Northstar Logistics</td>
          <td data-sort-value="4200.00">$4,200.00</td>
          <td>
            <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
              <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
              <div class="sc-dropdown-menu" role="menu">
                <button class="sc-dropdown-item" role="menuitem" type="button">View</button>
                <button class="sc-dropdown-item" role="menuitem" type="button">Duplicate</button>
              </div>
            </div>
          </td>
        </tr>
        <tr>
          <td><input class="sc-checkbox" type="checkbox" data-sc-table-select aria-label="Select INV-2002"></td>
          <td class="sc-text-bold">INV-2002</td>
          <td>Bramble Bakery</td>
          <td data-sort-value="1850.50">$1,850.50</td>
          <td>
            <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
              <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
              <div class="sc-dropdown-menu" role="menu">
                <button class="sc-dropdown-item" role="menuitem" type="button">View</button>
                <button class="sc-dropdown-item" role="menuitem" type="button">Duplicate</button>
              </div>
            </div>
          </td>
        </tr>
        <tr>
          <td><input class="sc-checkbox" type="checkbox" data-sc-table-select aria-label="Select INV-2003"></td>
          <td class="sc-text-bold">INV-2003</td>
          <td>Alder Studio</td>
          <td data-sort-value="6400.00">$6,400.00</td>
          <td>
            <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
              <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
              <div class="sc-dropdown-menu" role="menu">
                <button class="sc-dropdown-item" role="menuitem" type="button">View</button>
                <button class="sc-dropdown-item" role="menuitem" type="button">Duplicate</button>
              </div>
            </div>
          </td>
        </tr>
        <tr>
          <td><input class="sc-checkbox" type="checkbox" data-sc-table-select aria-label="Select INV-2004"></td>
          <td class="sc-text-bold">INV-2004</td>
          <td>Kestrel Labs</td>
          <td data-sort-value="920.00">$920.00</td>
          <td>
            <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
              <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
              <div class="sc-dropdown-menu" role="menu">
                <button class="sc-dropdown-item" role="menuitem" type="button">View</button>
                <button class="sc-dropdown-item" role="menuitem" type="button">Duplicate</button>
              </div>
            </div>
          </td>
        </tr>
        <tr>
          <td><input class="sc-checkbox" type="checkbox" data-sc-table-select aria-label="Select INV-2005"></td>
          <td class="sc-text-bold">INV-2005</td>
          <td>Pinecone Press</td>
          <td data-sort-value="3125.00">$3,125.00</td>
          <td>
            <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
              <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
              <div class="sc-dropdown-menu" role="menu">
                <button class="sc-dropdown-item" role="menuitem" type="button">View</button>
                <button class="sc-dropdown-item" role="menuitem" type="button">Duplicate</button>
              </div>
            </div>
          </td>
        </tr>
        <tr>
          <td><input class="sc-checkbox" type="checkbox" data-sc-table-select aria-label="Select INV-2006"></td>
          <td class="sc-text-bold">INV-2006</td>
          <td>Solstice Marine</td>
          <td data-sort-value="2740.00">$2,740.00</td>
          <td>
            <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
              <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
              <div class="sc-dropdown-menu" role="menu">
                <button class="sc-dropdown-item" role="menuitem" type="button">View</button>
                <button class="sc-dropdown-item" role="menuitem" type="button">Duplicate</button>
              </div>
            </div>
          </td>
        </tr>
        <tr class="sc-datatable-empty" hidden>
          <td colspan="5" class="sc-text-center sc-text-muted">No matching invoices.</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div class="sc-datatable-footer">
    <span class="sc-text-small sc-text-muted" data-sc-table-count></span>
    <nav class="sc-pagination" data-sc-table-pages aria-label="Table pages"></nav>
  </div>
</div>
```

## Variants and modifiers

### Formatted numeric sorting & `data-sort-value`

`data-sc-sort="number"` automatically parses US and European/Indonesian formatted currencies (`$1,250.50`, `Rp 1.500.000`, `Rp 1.500.000,50`, `(1,200.00)`, `-3.200`, `12%`). When emitting formatted cells from a server template, adding `data-sort-value="1500000"` on `<td>` guarantees exact numeric order regardless of locale punctuation. Cells without a valid number always sort last in both directions.

## States

- **Empty search:** Filtering to a query with zero matches hides all data rows and reveals `tr.sc-datatable-empty`.
- **Selection:** Checking rows updates `aria-selected="true"`, syncs header `indeterminate` state, and updates `[data-sc-table-count]`. Filtering out a selected row clears its selection cleanly.

## JavaScript and `data-sc-*` attributes

`SlickCSS.table("#docs-dt")` returns `{ refresh(), getSelected(), clearSelection(), setPage(n) }` and dispatches bubbling `sc-table-change` events on filter, sort, selection, or page changes. Always call `SlickCSS.table(el).refresh()` after adding or removing `<tr>` rows via JavaScript.

## Accessibility

- Sortable headers update `aria-sort="ascending|descending|none"` on the parent `<th>`.
- Supply `aria-label` on the filter input, select-all checkbox, per-row checkboxes, and `[data-sc-table-pages]` `<nav>`.
