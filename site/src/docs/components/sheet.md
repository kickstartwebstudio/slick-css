---
layout: layouts/docs.njk
title: Sheet
summary: "Edge-docked slide-over drawer built on native <dialog class='sc-dialog sc-sheet'>."
requires:
  - css
  - js
classes:
  - name: sc-sheet
    appliesTo: "dialog.sc-dialog"
    description: "Docks a native dialog flush to the right viewport edge with slide transition."
  - name: sc-sheet-right
    appliesTo: "dialog.sc-dialog.sc-sheet"
    description: "Explicit right-edge sheet modifier (default)."
  - name: sc-sheet-left
    appliesTo: "dialog.sc-dialog.sc-sheet"
    description: "Docks the sheet flush to the left viewport edge."
  - name: sc-sheet-bottom
    appliesTo: "dialog.sc-dialog.sc-sheet"
    description: "Docks the sheet flush to the bottom viewport edge (up to 85dvh)."
related:
  - title: Dialog
    href: docs/components/dialog.html
    note: Centered modal dialog and data-sc-open / data-sc-close behavior.
  - title: App shell & Sidebar
    href: docs/components/sidebar.html
    note: Persistent navigation drawer.
---

## Usage

Add `.sc-sheet` (with optional `.sc-sheet-right`, `.sc-sheet-left`, or `.sc-sheet-bottom`) to `<dialog class="sc-dialog">`. It reuses `data-sc-open`, `data-sc-close`, `Escape`, backdrop click, scroll lock, and focus restoration automatically.

```html live label="Right, left, and bottom sheets"
<div class="sc-flex sc-flex-wrap sc-gap-small">
  <button class="sc-button sc-button-outline" type="button" data-sc-open="#sheet-right-demo">Right sheet</button>
  <button class="sc-button sc-button-outline" type="button" data-sc-open="#sheet-left-demo">Left sheet</button>
  <button class="sc-button sc-button-outline" type="button" data-sc-open="#sheet-bottom-demo">Bottom sheet</button>
</div>

<dialog class="sc-dialog sc-sheet sc-sheet-right" id="sheet-right-demo" aria-labelledby="sr-title">
  <button class="sc-dialog-close" type="button" data-sc-close aria-label="Close">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
  </button>
  <div class="sc-dialog-header">
    <h2 class="sc-dialog-title" id="sr-title">Edit filters</h2>
    <p class="sc-dialog-description">Slide-over panel docked to the right edge.</p>
  </div>
  <div class="sc-dialog-footer">
    <button class="sc-button" type="button" data-sc-close>Done</button>
  </div>
</dialog>

<dialog class="sc-dialog sc-sheet sc-sheet-left" id="sheet-left-demo" aria-labelledby="sl-title">
  <button class="sc-dialog-close" type="button" data-sc-close aria-label="Close">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
  </button>
  <div class="sc-dialog-header">
    <h2 class="sc-dialog-title" id="sl-title">Left sheet</h2>
    <p class="sc-dialog-description">Docked to the left edge.</p>
  </div>
</dialog>

<dialog class="sc-dialog sc-sheet sc-sheet-bottom" id="sheet-bottom-demo" aria-labelledby="sb-title">
  <button class="sc-dialog-close" type="button" data-sc-close aria-label="Close">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
  </button>
  <div class="sc-dialog-header">
    <h2 class="sc-dialog-title" id="sb-title">Bottom sheet</h2>
    <p class="sc-dialog-description">Docked to the bottom edge.</p>
  </div>
</dialog>
```

## Variants and modifiers

- `.sc-sheet-right` (default): `width: min(400px, calc(100vw - 32px))`, full viewport height.
- `.sc-sheet-left`: same dimensions anchored to the left edge.
- `.sc-sheet-bottom`: full viewport width, `max-height: 85dvh`, rounded top corners.

## JavaScript and `data-sc-*` attributes

Sheets are controlled by `data-sc-open`, `data-sc-close`, `SlickCSS.openDialog()`, and `SlickCSS.closeDialog()` — see [Dialog]({{ 'docs/components/dialog.html' | rel }}).

## Accessibility

- Native `showModal()` traps focus inside the sheet, closes on `Escape`, and restores focus to the opener.
- Always supply `aria-labelledby` and `aria-label="Close"` on `.sc-dialog-close`.
