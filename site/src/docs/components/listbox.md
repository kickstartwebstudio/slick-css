---
layout: layouts/docs.njk
title: Custom select & Combobox
summary: "Themed custom select and searchable combobox with hidden-input form submission, required validation, and viewport-aware menus."
requires:
  - css
  - js
classes:
  - name: sc-listbox
    appliesTo: "<div>"
    description: "Root container for custom select (data-sc-select) and searchable combobox (data-sc-combobox)."
  - name: sc-listbox-trigger
    appliesTo: '<button type="button">'
    description: "36px trigger button displaying the selected value or placeholder."
  - name: sc-listbox-value
    appliesTo: "<span>"
    description: "Truncating label inside .sc-listbox-trigger; reads data-placeholder when empty."
  - name: sc-listbox-menu
    appliesTo: '<div role="listbox">'
    description: "Fixed-position floating option menu (z-index 50) positioned by slick.js."
  - name: sc-listbox-search
    appliesTo: '<input type="text">'
    description: "Search input inside a combobox menu for accent-insensitive option filtering."
  - name: sc-listbox-group
    appliesTo: "<div>"
    description: "Option group wrapper automatically hidden when all child options are filtered out."
  - name: sc-listbox-group-label
    appliesTo: "<div>"
    description: "Muted group heading inside .sc-listbox-group."
  - name: sc-listbox-option
    appliesTo: '<div role="option">'
    description: "Selectable option row with checkmark indicator and aria-disabled='true' support."
  - name: sc-listbox-empty
    appliesTo: "<div>"
    description: "Empty state message shown when a combobox search matches zero options."
attributes:
  - name: data-sc-select
    element: ".sc-listbox wrapper"
    description: "Activates a custom select listbox with typeahead and keyboard navigation."
  - name: data-sc-combobox
    element: ".sc-listbox wrapper"
    description: "Activates a searchable combobox with .sc-listbox-search filtering."
related:
  - title: Native select
    href: docs/components/select.html
    note: Zero-JS native <select> when an OS menu is preferred.
  - title: Field system
    href: docs/components/field.html
    note: Pair listboxes with labels and validation errors.
---

## Usage

Add `data-sc-select` to `.sc-listbox` with a `.sc-listbox-trigger`, `<input type="hidden">`, and `.sc-listbox-menu`.

```html live label="Custom select with groups and disabled option"
<div class="sc-field">
  <label class="sc-label" id="lb-col-label">Collection</label>
  <div class="sc-listbox" data-sc-select>
    <button class="sc-listbox-trigger" type="button" id="lb-col-btn" aria-labelledby="lb-col-label lb-col-btn">
      <span class="sc-listbox-value" data-placeholder="Choose collection">Choose collection</span>
    </button>
    <input type="hidden" name="collection" value="posts">
    <div class="sc-listbox-menu" role="listbox" aria-labelledby="lb-col-label">
      <div class="sc-listbox-group">
        <div class="sc-listbox-group-label">Editorial</div>
        <div class="sc-listbox-option" role="option" data-value="posts" aria-selected="true">Posts</div>
        <div class="sc-listbox-option" role="option" data-value="pages">Pages</div>
      </div>
      <div class="sc-listbox-group">
        <div class="sc-listbox-group-label">Reference</div>
        <div class="sc-listbox-option" role="option" data-value="docs">Documentation</div>
        <div class="sc-listbox-option" role="option" data-value="archive" aria-disabled="true">Archive (locked)</div>
      </div>
    </div>
  </div>
</div>
```

## Variants and modifiers

### Searchable combobox (`data-sc-combobox`)

Swap `data-sc-select` for `data-sc-combobox` and add `.sc-listbox-search` and `.sc-listbox-empty` inside `.sc-listbox-menu`. Filtering is accent-insensitive (`NFD` normalized) and hides empty `.sc-listbox-group` sections automatically.

```html live label="Searchable combobox"
<div class="sc-field">
  <label class="sc-label" id="lb-cat-label">Category</label>
  <div class="sc-listbox" data-sc-combobox>
    <button class="sc-listbox-trigger" type="button" id="lb-cat-btn" aria-labelledby="lb-cat-label lb-cat-btn">
      <span class="sc-listbox-value" data-placeholder="Search category...">Search category...</span>
    </button>
    <input type="hidden" name="category" value="">
    <div class="sc-listbox-menu" role="listbox" aria-labelledby="lb-cat-label">
      <input class="sc-listbox-search" type="text" placeholder="Search..." aria-label="Search category" autocomplete="off">
      <div class="sc-listbox-option" role="option" data-value="design">Design</div>
      <div class="sc-listbox-option" role="option" data-value="engineering">Engineering</div>
      <div class="sc-listbox-option" role="option" data-value="operations">Operations</div>
      <div class="sc-listbox-empty" hidden>No category found.</div>
    </div>
  </div>
</div>
```

## States: required validation, reset, and disabled

Add `required` directly to `<input type="hidden">`. Because hidden inputs are barred from native constraint validation, `slick.min.js` injects an internal validation proxy so `form.checkValidity()`, `form.reportValidity()`, and form `reset` all work natively and set `aria-invalid="true"` on `.sc-listbox-trigger` when empty. Setting `disabled` on `.sc-listbox-trigger` (or the hidden input) disables both and omits the field from `FormData`.

```html live label="Required validation and disabled listbox"
<form class="sc-field-group" method="dialog">
  <div class="sc-field">
    <label class="sc-label" id="lb-req-label">Priority (required)</label>
    <div class="sc-listbox" data-sc-select>
      <button class="sc-listbox-trigger" type="button" id="lb-req-btn" aria-labelledby="lb-req-label lb-req-btn">
        <span class="sc-listbox-value" data-placeholder="Pick a priority">Pick a priority</span>
      </button>
      <input type="hidden" name="priority" value="" required>
      <div class="sc-listbox-menu" role="listbox" aria-labelledby="lb-req-label">
        <div class="sc-listbox-option" role="option" data-value="low">Low</div>
        <div class="sc-listbox-option" role="option" data-value="high">High</div>
      </div>
    </div>
  </div>
  <div class="sc-field">
    <label class="sc-label" id="lb-dis-label">Region (disabled)</label>
    <div class="sc-listbox" data-sc-select>
      <button class="sc-listbox-trigger" type="button" id="lb-dis-btn" aria-labelledby="lb-dis-label lb-dis-btn" disabled>
        <span class="sc-listbox-value" data-placeholder="Locked">Locked</span>
      </button>
      <input type="hidden" name="region" value="us">
      <div class="sc-listbox-menu" role="listbox" aria-labelledby="lb-dis-label">
        <div class="sc-listbox-option" role="option" data-value="us">United States</div>
      </div>
    </div>
  </div>
  <div class="sc-flex sc-flex-wrap sc-flex-middle">
    <button class="sc-button" type="submit">Validate</button>&nbsp;&nbsp;
    <button class="sc-button sc-button-outline" type="reset">Reset</button>
  </div>
</form>
```

## JavaScript and `data-sc-*` attributes

- Selecting an option updates `<input type="hidden">` and dispatches a bubbling `change` event.
- Set a value programmatically with `SlickCSS.setValue("#my-listbox", "docs")` (pass `""` to clear back to `data-placeholder`).

## Accessibility

- **Keyboard:** `Enter`, `Space`, `ArrowDown`, or `ArrowUp` on the trigger opens the menu. Inside the menu, `ArrowDown`/`ArrowUp` move active highlight, `Home`/`End` jump to first/last (with `Ctrl` in combobox search), `Enter` (or `Space` in select mode) chooses the active option, `Escape` closes and restores focus to the trigger, and `Tab` closes. In select mode, typing characters performs 500ms buffered typeahead.
- **Author checklist:** Connect `<label id="...">` to both `.sc-listbox-trigger` (`aria-labelledby="label-id trigger-id"`) and `.sc-listbox-menu` (`aria-labelledby="label-id"`).
