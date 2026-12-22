---
layout: layouts/docs.njk
title: JavaScript
summary: "Global document event delegation, the window.SlickCSS API, XSS-safe DOM updates, and all 22 data-sc-* attributes."
requires:
  - css
  - js
attributes:
  - name: data-sc-tabs
    element: ".sc-tabs container"
    description: "Activates keyboard-accessible tab switching between [role='tab'] triggers and [role='tabpanel'] panels."
  - name: data-sc-dropdown
    element: ".sc-dropdown wrapper"
    description: "Activates viewport-aware floating dropdown menus with arrow-key navigation and outside-click dismissal."
  - name: data-sc-dropdown-toggle
    element: "button inside .sc-dropdown"
    description: "Identifies the trigger button that opens and closes its parent dropdown menu."
  - name: data-sc-menubar
    element: ".sc-menubar container"
    description: "Enables hover-switching and ArrowLeft/ArrowRight menu navigation across .sc-dropdown items."
  - name: data-sc-popover
    element: ".sc-popover wrapper"
    description: "Activates viewport-positioned floating popover panels that stay open on inner clicks."
  - name: data-sc-popover-toggle
    element: "button inside .sc-popover"
    description: "Toggles its parent .sc-popover open or closed."
  - name: data-sc-alert-dialog
    element: "dialog.sc-dialog"
    description: "Prevents backdrop click and Escape dismissal so destructive confirmations require an explicit button."
  - name: data-sc-select
    element: ".sc-listbox wrapper"
    description: "Activates a custom themed select listbox backed by a hidden input with required-field validation."
  - name: data-sc-combobox
    element: ".sc-listbox wrapper"
    description: "Activates a searchable custom combobox with live accent-insensitive option filtering."
  - name: data-sc-open
    element: "button or interactive trigger"
    description: "Opens the target <dialog class='sc-dialog'> matching the CSS selector or element ID."
  - name: data-sc-close
    element: "button inside dialog.sc-dialog"
    description: "Closes the closest open <dialog class='sc-dialog'> and restores focus to its opener."
  - name: data-sc-toast
    element: "button or interactive trigger"
    description: "Displays a toast notification whose title is the attribute value (inserted via textContent)."
  - name: data-sc-toast-description
    element: "same element as data-sc-toast"
    description: "Optional secondary body text for a declarative toast notification."
  - name: data-sc-toast-variant
    element: "same element as data-sc-toast"
    description: "Toast style variant: 'default' (polite status) or 'destructive' (assertive alert)."
  - name: data-sc-sidebar-toggle
    element: "button or .sc-sidebar-overlay"
    description: "Toggles the closest (or document) .sc-app sidebar open or closed and updates aria-expanded."
  - name: data-sc-theme
    element: "html, body, or any container"
    description: "Applies a named generated theme and notifies slick-chart.js to re-read palette tokens."
  - name: data-sc-table
    element: ".sc-datatable wrapper"
    description: "Activates client-side filtering, sorting, row selection, and pagination (slick-table.min.js)."
  - name: data-sc-page-size
    element: ".sc-datatable wrapper"
    description: "Number of visible rows per page in a data table (defaults to 10)."
  - name: data-sc-table-filter
    element: "input inside .sc-datatable"
    description: "Debounced search input that filters table rows across cell text."
  - name: data-sc-sort
    element: "button.sc-table-sort inside th"
    description: "Enables 3-state column sorting: 'text', 'number' (formatted currency aware), or 'date'."
  - name: data-sc-table-select-all
    element: "checkbox in thead"
    description: "Toggles selection for all currently visible rows on the active page."
  - name: data-sc-table-select
    element: "checkbox in tbody row"
    description: "Marks an individual table row as selected and syncs aria-selected='true'."
  - name: data-sc-table-count
    element: "span or container inside .sc-datatable"
    description: "Displays the live 'X of Y row(s) selected.' summary updated via textContent."
  - name: data-sc-table-pages
    element: "nav.sc-pagination inside .sc-datatable"
    description: "Host container where slick-table.js renders Previous, numbered page, and Next buttons."
  - name: data-sc-page
    element: "generated button inside [data-sc-table-pages]"
    description: "Page index targeted by pagination controls inside a data table."
  - name: data-sc-chart
    element: "canvas inside .sc-chart"
    description: "Declarative JSON Chart.js configuration auto-initialized and themed by slick-chart.min.js."
related:
  - title: Installation
    href: docs/installation.html
    note: Script loading order for core JS and optional add-ons.
  - title: Theming
    href: docs/theming.html
    note: How data-sc-theme interacts with slick-chart.js.
---

## Event delegation and dynamic markup

`slick.min.js` attaches listeners at the `document` level rather than binding individual elements once on load. Markup inserted later—via `fetch`, server partials, or client templates—works automatically for tabs, dropdowns, selects, comboboxes, dialogs, toasts, and sidebar toggles.

For **Data Tables** (`slick-table.min.js`), the controller caches the original row list so sorting and pagination remain fast. Whenever your script adds or removes `<tr>` rows inside `<tbody>`, call `SlickCSS.table(el).refresh()` to synchronize the table state.

## Security and XSS guarantees

Slick CSS scripts never use `innerHTML`, `outerHTML`, `eval`, or `new Function`. All user-supplied strings—including toast titles and descriptions, selected listbox labels, and data table counts—are inserted strictly through `textContent` and DOM element builders.

## Live declarative example

```html live label="Dialog and toast via data attributes"
<div class="sc-flex sc-flex-wrap sc-flex-middle">
  <button class="sc-button" type="button" data-sc-open="#js-demo-dialog">Open dialog</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-outline" type="button" data-sc-toast="Saved" data-sc-toast-description="Preferences updated.">Show toast</button>
</div>

<dialog class="sc-dialog" id="js-demo-dialog" aria-labelledby="js-dlg-title" aria-describedby="js-dlg-desc">
  <button class="sc-dialog-close" type="button" data-sc-close aria-label="Close">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
  </button>
  <div class="sc-dialog-header">
    <h3 class="sc-dialog-title" id="js-dlg-title">Declarative dialog</h3>
    <p class="sc-dialog-description" id="js-dlg-desc">Opened by data-sc-open and closed by data-sc-close or Escape.</p>
  </div>
  <div class="sc-dialog-footer">
    <button class="sc-button sc-button-outline" type="button" data-sc-close>Close</button>
    <button class="sc-button" type="button" data-sc-close data-sc-toast="Confirmed">Confirm</button>
  </div>
</dialog>
```

## `window.SlickCSS` API

Core and add-on scripts attach their programmatic methods to the single `window.SlickCSS` namespace:

<div class="sc-table-wrap">
  <table class="sc-table">
    <thead>
      <tr>
        <th>Member</th>
        <th>Script</th>
        <th>Description</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>SlickCSS.version</code></td>
        <td><code>slick.min.js</code></td>
        <td>Current framework version string (e.g. <code>"{{ slick.version }}"</code>).</td>
      </tr>
      <tr>
        <td><code>SlickCSS.toast(opts)</code></td>
        <td><code>slick.min.js</code></td>
        <td>Show a toast with <code>{ title, description, variant, duration }</code>. <code>duration: 0</code> makes it sticky; max 3 visible; returns the toast element.</td>
      </tr>
      <tr>
        <td><code>SlickCSS.openDialog(idOrEl)</code></td>
        <td><code>slick.min.js</code></td>
        <td>Opens a <code>&lt;dialog class="sc-dialog"&gt;</code> via <code>showModal()</code>, locks scroll, and tracks opener focus.</td>
      </tr>
      <tr>
        <td><code>SlickCSS.closeDialog(idOrEl)</code></td>
        <td><code>slick.min.js</code></td>
        <td>Closes an open dialog and restores focus to the trigger element.</td>
      </tr>
      <tr>
        <td><code>SlickCSS.setValue(target, value)</code></td>
        <td><code>slick.min.js</code></td>
        <td>Sets a <code>.sc-listbox</code> value programmatically and dispatches a bubbling <code>change</code> event (pass <code>""</code> to clear).</td>
      </tr>
      <tr>
        <td><code>SlickCSS.table(target)</code></td>
        <td><code>slick-table.min.js</code></td>
        <td>Returns <code>{ refresh(), getSelected(), clearSelection(), setPage(n) }</code>. Emits bubbling <code>sc-table-change</code> events on state changes.</td>
      </tr>
      <tr>
        <td><code>SlickCSS.chart(target, config)</code></td>
        <td><code>slick-chart.min.js</code></td>
        <td>Creates a themed Chart.js 4 instance that automatically re-reads tokens when <code>.sc-dark</code> or <code>data-sc-theme</code> changes on any ancestor.</td>
      </tr>
      <tr>
        <td><code>SlickCSS.chartPalette(el?)</code></td>
        <td><code>slick-chart.min.js</code></td>
        <td>Returns an array of the 5 resolved CSS color strings for <code>--sc-chart-1</code> through <code>--sc-chart-5</code> in the context of <code>el</code>.</td>
      </tr>
    </tbody>
  </table>
</div>

```js
// Programmatic examples
SlickCSS.toast({
  title: "Export ready",
  description: "Your CSV download has started.",
  duration: 4000
});

SlickCSS.openDialog("#js-demo-dialog");
SlickCSS.setValue("#role-select", "editor");

const table = SlickCSS.table("#invoices-table");
table.refresh();
```
