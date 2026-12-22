---
layout: layouts/docs.njk
title: Menubar
summary: "Desktop application menu bar composing .sc-dropdown menus with hover-switching and ArrowLeft/ArrowRight keyboard navigation."
requires:
  - css
  - js
classes:
  - name: sc-menubar
    appliesTo: '<div role="menubar">'
    description: "36px bordered horizontal bar housing top-level menu triggers."
  - name: sc-menubar-trigger
    appliesTo: '<button role="menuitem">'
    description: "28px menu bar trigger button inside .sc-dropdown."
attributes:
  - name: data-sc-menubar
    element: ".sc-menubar container"
    description: "Enables hover-switching while open and ArrowLeft/ArrowRight menu switching."
related:
  - title: Dropdown menu
    href: docs/components/dropdown.html
    note: Underlying floating menu and item classes composed by .sc-menubar.
  - title: Navbar
    href: docs/components/navbar.html
    note: Top-level page navigation bar.
---

## Usage

Compose `.sc-menubar` (`data-sc-menubar`) with `.sc-dropdown` (`data-sc-dropdown`) and `.sc-menubar-trigger` (`data-sc-dropdown-toggle`):

```html live label="Application menubar"
<div class="sc-menubar" role="menubar" data-sc-menubar>
  <div class="sc-dropdown" data-sc-dropdown>
    <button class="sc-menubar-trigger" type="button" role="menuitem" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">File</button>
    <div class="sc-dropdown-menu" role="menu">
      <button class="sc-dropdown-item" role="menuitem" type="button">New tab</button>
      <button class="sc-dropdown-item" role="menuitem" type="button">Open file</button>
      <div class="sc-dropdown-separator" role="separator"></div>
      <button class="sc-dropdown-item" role="menuitem" type="button">Close</button>
    </div>
  </div>
  <div class="sc-dropdown" data-sc-dropdown>
    <button class="sc-menubar-trigger" type="button" role="menuitem" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Edit</button>
    <div class="sc-dropdown-menu" role="menu">
      <button class="sc-dropdown-item" role="menuitem" type="button">Undo</button>
      <button class="sc-dropdown-item" role="menuitem" type="button">Redo</button>
    </div>
  </div>
</div>
```

## Variants and modifiers

Each menu inside `.sc-menubar` reuses `.sc-dropdown-menu`, `.sc-dropdown-item`, `.sc-dropdown-separator`, and `.sc-dropdown-item-destructive`.

## States and JavaScript (`data-sc-menubar`)

- **Hover-switching:** When one menu in `[data-sc-menubar]` is open, hovering another `.sc-menubar-trigger` switches directly to that menu.
- **Keyboard:** `ArrowRight` / `ArrowLeft` moves between triggers when closed, and switches directly between open menus (focusing the first item) when open. `Escape` closes and restores focus to the active trigger.

## Accessibility

- Set `role="menubar"` on `.sc-menubar`, `role="menuitem"` and `aria-haspopup="menu"` on each `.sc-menubar-trigger`, and `role="menu"` on each `.sc-dropdown-menu`.
