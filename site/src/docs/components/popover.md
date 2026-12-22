---
layout: layouts/docs.njk
title: Popover
summary: "Viewport-positioned floating panel for rich controls, forms, and filter cards without clipping."
requires:
  - css
  - js
classes:
  - name: sc-popover
    appliesTo: "<div>"
    description: "Relative inline-block wrapper for a popover trigger and floating panel."
  - name: sc-popover-content
    appliesTo: '<div role="dialog">'
    description: "Fixed-position floating panel (z-index 50) positioned in viewport coordinates by slick.js."
attributes:
  - name: data-sc-popover
    element: ".sc-popover wrapper"
    description: "Activates popover toggle, viewport clamping, and outside/Escape dismissal."
  - name: data-sc-popover-toggle
    element: "button inside .sc-popover"
    description: "Toggles the popover panel open or closed and syncs aria-expanded."
related:
  - title: Dropdown menu
    href: docs/components/dropdown.html
    note: Use .sc-dropdown for action menus rather than form controls.
  - title: Dialog
    href: docs/components/dialog.html
    note: Use dialog.sc-dialog for modal workflows that trap focus.
---

## Usage

Add `data-sc-popover` to `.sc-popover`, `data-sc-popover-toggle` to the trigger button, and place form fields or actions inside `.sc-popover-content`.

```html live label="Interactive filter popover"
<div class="sc-popover" data-sc-popover>
  <button class="sc-button sc-button-outline" type="button" data-sc-popover-toggle aria-expanded="false">Filter</button>
  <div class="sc-popover-content" role="dialog" aria-label="Filter options">
    <div class="sc-field-group">
      <div class="sc-field">
        <label class="sc-label" for="pop-demo-q">Keyword</label>
        <input class="sc-input" id="pop-demo-q" type="text" placeholder="Type to filter...">
      </div>
      <div class="sc-field sc-field-horizontal">
        <input class="sc-checkbox" type="checkbox" id="pop-demo-active" checked>
        <label class="sc-label" for="pop-demo-active">Active only</label>
      </div>
    </div>
  </div>
</div>
```

## States and JavaScript (`data-sc-popover`)

- Clicking inside `.sc-popover-content` keeps the popover open so users can type into inputs and toggle checkboxes.
- Clicking outside `[data-sc-popover]`, scrolling an ancestor container, or resizing the viewport closes the popover automatically.

## Accessibility

- Pressing `Escape` while focus is inside `[data-sc-popover]` closes it and restores focus to `[data-sc-popover-toggle]`.
- Set `aria-expanded="false"` on the toggle button and `role="dialog"` with `aria-label` on `.sc-popover-content`.
