---
layout: layouts/docs.njk
title: Dropdown menu
summary: "Viewport-aware floating action menu with fixed positioning, keyboard navigation, and zero clipping inside scroll containers."
requires:
  - css
  - js
classes:
  - name: sc-dropdown
    appliesTo: "<div>"
    description: "Relative inline-block wrapper for a toggle button and floating menu."
  - name: sc-dropdown-end
    appliesTo: ".sc-dropdown"
    description: "JS-read modifier aligning the menu's right edge with the toggle button."
  - name: sc-dropdown-top
    appliesTo: ".sc-dropdown"
    description: "Prefers opening the menu above the toggle when space allows."
  - name: sc-dropdown-menu
    appliesTo: '<div role="menu">'
    description: "Fixed-position floating menu (z-index 50) positioned in viewport coordinates by slick.js."
  - name: sc-dropdown-label
    appliesTo: "<div>"
    description: "Non-interactive section label inside the menu."
  - name: sc-dropdown-item
    appliesTo: '<button role="menuitem"> or <a role="menuitem">'
    description: "Interactive menu item with hover/focus highlight and auto-sized 16px SVG icon."
  - name: sc-dropdown-item-destructive
    appliesTo: ".sc-dropdown-item"
    description: "Destructive action styling in --sc-destructive."
  - name: sc-dropdown-separator
    appliesTo: '<div role="separator">'
    description: "1px horizontal divider between menu groups."
attributes:
  - name: data-sc-dropdown
    element: ".sc-dropdown wrapper"
    description: "Activates dropdown open/close, positioning, and keyboard navigation."
  - name: data-sc-dropdown-toggle
    element: "button inside .sc-dropdown"
    description: "Identifies the trigger button that toggles the menu."
related:
  - title: Custom select & Combobox
    href: docs/components/listbox.html
    note: Use .sc-listbox for form value selection rather than action menus.
  - title: Data table
    href: docs/components/datatable.html
    note: Embed row action dropdowns inside table cells without clipping.
---

## Usage

Add `data-sc-dropdown` to `.sc-dropdown` and `data-sc-dropdown-toggle` to the trigger button.

```html live label="Basic dropdown menu"
<div class="sc-dropdown" data-sc-dropdown>
  <button class="sc-button sc-button-outline" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Options</button>
  <div class="sc-dropdown-menu" role="menu">
    <div class="sc-dropdown-label">Entry actions</div>
    <button class="sc-dropdown-item" role="menuitem" type="button">Edit</button>
    <button class="sc-dropdown-item" role="menuitem" type="button">Duplicate</button>
    <button class="sc-dropdown-item" role="menuitem" type="button" disabled>Export (disabled)</button>
    <div class="sc-dropdown-separator" role="separator"></div>
    <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button">Delete</button>
  </div>
</div>
```

## Variants and modifiers

- `.sc-dropdown-end` right-aligns the menu to the trigger's right edge.
- `.sc-dropdown-top` prefers opening above the trigger (auto-flips back below if viewport top space is insufficient).

```html live label="Right-aligned and top-opening variants"
<div class="sc-flex sc-flex-wrap sc-flex-middle">
  <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">End-aligned</button>
    <div class="sc-dropdown-menu" role="menu">
      <button class="sc-dropdown-item" role="menuitem" type="button">Profile</button>
      <button class="sc-dropdown-item" role="menuitem" type="button">Sign out</button>
    </div>
  </div>&nbsp;&nbsp;
  <div class="sc-dropdown sc-dropdown-top" data-sc-dropdown>
    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Prefer top</button>
    <div class="sc-dropdown-menu" role="menu">
      <button class="sc-dropdown-item" role="menuitem" type="button">View log</button>
      <button class="sc-dropdown-item" role="menuitem" type="button">Download</button>
    </div>
  </div>
</div>
```

## States: unclipped inside scroll containers

Because `slick.min.js` positions `.sc-dropdown-menu` with `position: fixed` from `getBoundingClientRect()` on open, menus inside `.sc-table-wrap`, `.sc-card`, or `<dialog>` are never clipped and never grow a table scrollbar.

```html live label="Dropdown inside a table wrapper"
<div class="sc-table-wrap">
  <table class="sc-table">
    <thead>
      <tr>
        <th>Document</th>
        <th>Status</th>
        <th class="sc-text-right">Actions</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Q4 Report</td>
        <td><span class="sc-badge">Ready</span></td>
        <td class="sc-text-right">
          <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
            <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Row menu</button>
            <div class="sc-dropdown-menu" role="menu">
              <button class="sc-dropdown-item" role="menuitem" type="button">Open</button>
              <button class="sc-dropdown-item" role="menuitem" type="button">Share</button>
              <div class="sc-dropdown-separator" role="separator"></div>
              <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button">Remove</button>
            </div>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

## JavaScript and `data-sc-*` attributes

`slick.min.js` manages `data-state="open|closed"`, `data-side="top"`, `aria-expanded`, viewport clamping, and automatic closing on outside click, ancestor scroll, or window resize.

## Accessibility

- **Keyboard:** `Enter`, `Space`, or `ArrowDown` on the toggle opens the menu and focuses the first enabled item; `ArrowUp` opens and focuses the last item. Inside the menu, `ArrowDown`/`ArrowUp` cycle items, `Home`/`End` jump to first/last, typing a letter jumps to matching items, `Escape` closes and restores focus to the toggle, and `Tab` closes the menu.
- **Author checklist:** Set `aria-haspopup="menu"` and `aria-expanded="false"` on the toggle, `role="menu"` on `.sc-dropdown-menu`, and `role="menuitem"` on each item.
