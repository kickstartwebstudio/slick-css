---
layout: layouts/docs.njk
title: Dialog
summary: "Native <dialog> modal with top-layer backdrop, scroll lock, opener focus restoration, and drag-safe backdrop dismissal."
requires:
  - css
  - js
classes:
  - name: sc-dialog
    appliesTo: "<dialog>"
    description: "Centered modal dialog (max-width 32rem) with smooth entry transition and dimmed ::backdrop."
  - name: sc-dialog-close
    appliesTo: "<button>"
    description: "Top-right 28x28px close icon button."
  - name: sc-dialog-header
    appliesTo: "<div>"
    description: "Header stack for title and description."
  - name: sc-dialog-title
    appliesTo: "<h2> or <h3>"
    description: "1.125rem semibold dialog title."
  - name: sc-dialog-description
    appliesTo: "<p>"
    description: "Muted explanatory subtitle."
  - name: sc-dialog-footer
    appliesTo: "<div>"
    description: "Action row (stacked on mobile, right-aligned row from 640px)."
attributes:
  - name: data-sc-open
    element: "trigger button"
    description: "Opens the matching <dialog class='sc-dialog'> by selector or ID."
  - name: data-sc-close
    element: "button inside dialog"
    description: "Closes the closest open <dialog class='sc-dialog'>."
  - name: data-sc-alert-dialog
    element: "dialog.sc-dialog"
    description: "Turns a dialog into an alert dialog that ignores backdrop clicks and Escape."
related:
  - title: Toast
    href: docs/components/toast.html
    note: Trigger confirmation toasts when submitting dialog forms.
  - title: JavaScript
    href: docs/javascript.html
    note: Programmatic SlickCSS.openDialog() and SlickCSS.closeDialog() API.
---

## Usage

Use a native `<dialog class="sc-dialog">` paired with `data-sc-open="#id"` and `data-sc-close`.

```html live label="Confirmation dialog"
<button class="sc-button" type="button" data-sc-open="#dlg-confirm">Open dialog</button>

<dialog class="sc-dialog" id="dlg-confirm" aria-labelledby="dlg-c-title" aria-describedby="dlg-c-desc">
  <button class="sc-dialog-close" type="button" data-sc-close aria-label="Close">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
  </button>
  <div class="sc-dialog-header">
    <h2 class="sc-dialog-title" id="dlg-c-title">Archive project?</h2>
    <p class="sc-dialog-description" id="dlg-c-desc">Archived projects remain readable but can no longer be edited.</p>
  </div>
  <div class="sc-dialog-footer">
    <button class="sc-button sc-button-outline" type="button" data-sc-close>Cancel</button>
    <button class="sc-button sc-button-destructive" type="button" data-sc-close>Archive</button>
  </div>
</dialog>
```

## Isolated iframe preview

The preview below runs inside an isolated `<iframe>` loading only `slick.min.css` and `slick.min.js`, demonstrating native top-layer presentation and form inputs inside a modal:

```html live iframe height=260 label="Isolated form dialog preview"
<button class="sc-button" type="button" data-sc-open="#iso-dlg">Edit profile</button>

<dialog class="sc-dialog" id="iso-dlg" aria-labelledby="iso-dlg-title" aria-describedby="iso-dlg-desc">
  <button class="sc-dialog-close" type="button" data-sc-close aria-label="Close">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
  </button>
  <div class="sc-dialog-header">
    <h2 class="sc-dialog-title" id="iso-dlg-title">Edit profile</h2>
    <p class="sc-dialog-description" id="iso-dlg-desc">Update your display name.</p>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="iso-name">Display name</label>
    <input class="sc-input" id="iso-name" type="text" value="Jordan Lee">
  </div>
  <div class="sc-dialog-footer">
    <button class="sc-button sc-button-outline" type="button" data-sc-close>Cancel</button>
    <button class="sc-button" type="button" data-sc-close>Save</button>
  </div>
</dialog>
```

## Alert Dialog (`data-sc-alert-dialog`)

Add `data-sc-alert-dialog` and `role="alertdialog"` to `<dialog class="sc-dialog">` for destructive confirmations that must not be dismissed accidentally by clicking the backdrop or pressing `Escape`:

```html live label="Alert Dialog (explicit button required)"
<button class="sc-button sc-button-destructive" type="button" data-sc-open="#dlg-alert">Delete workspace</button>

<dialog class="sc-dialog" data-sc-alert-dialog role="alertdialog" id="dlg-alert" aria-labelledby="dlg-a-title" aria-describedby="dlg-a-desc">
  <div class="sc-dialog-header">
    <h2 class="sc-dialog-title" id="dlg-a-title">Delete workspace?</h2>
    <p class="sc-dialog-description" id="dlg-a-desc">All projects and invoices will be permanently removed.</p>
  </div>
  <div class="sc-dialog-footer">
    <button class="sc-button sc-button-outline" type="button" data-sc-close>Cancel</button>
    <button class="sc-button sc-button-destructive" type="button" data-sc-close>Confirm delete</button>
  </div>
</dialog>
```

## States and backdrop behavior

- Opening via `data-sc-open` or `SlickCSS.openDialog()` calls `dialog.showModal()` and toggles `.sc-scroll-locked` on `<html>`.
- Clicking the backdrop closes the dialog **only** if `pointerdown` also started on the backdrop itself—dragging text selection from an input inside the dialog onto the backdrop will never close it accidentally.
- Closing restores focus to the trigger element that opened the dialog.

## JavaScript and `data-sc-*` attributes

Use `SlickCSS.openDialog("#my-dialog")` and `SlickCSS.closeDialog("#my-dialog")` to control dialogs programmatically.

## Accessibility

- Native `showModal()` traps focus inside the dialog and closes on `Escape`.
- Always provide `aria-labelledby` (matching `.sc-dialog-title`), `aria-describedby` (matching `.sc-dialog-description`), and `aria-label="Close"` on `.sc-dialog-close`.
