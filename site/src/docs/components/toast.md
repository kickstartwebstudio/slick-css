---
layout: layouts/docs.njk
title: Toast
summary: "Non-blocking notification stack with declarative triggers, programmatic API, pause-on-hover, and XSS-safe text rendering."
requires:
  - css
  - js
classes:
  - name: sc-toaster
    appliesTo: "<div>"
    description: "Fixed bottom-right notification region (full-width below 640px) created automatically by slick.js."
  - name: sc-toast
    appliesTo: "<div>"
    description: "Notification card with entry/exit animation and max 3 simultaneous toasts."
  - name: sc-toast-destructive
    appliesTo: ".sc-toast"
    description: "Error/destructive toast variant with assertive alert role."
  - name: sc-toast-title
    appliesTo: "<div>"
    description: "Primary toast heading inserted via textContent."
  - name: sc-toast-description
    appliesTo: "<div>"
    description: "Optional secondary message inserted via textContent."
  - name: sc-toast-close
    appliesTo: "<button>"
    description: "Dismiss button inside each toast."
attributes:
  - name: data-sc-toast
    element: "button or trigger"
    description: "Triggers a toast whose title is the attribute value."
  - name: data-sc-toast-description
    element: "same element as data-sc-toast"
    description: "Optional secondary description text."
  - name: data-sc-toast-variant
    element: "same element as data-sc-toast"
    description: "Set to 'default' or 'destructive'."
related:
  - title: Dialog
    href: docs/components/dialog.html
    note: Pair data-sc-close with data-sc-toast on modal confirm buttons.
  - title: JavaScript
    href: docs/javascript.html
    note: Full SlickCSS.toast() options reference.
---

## Usage

Add `data-sc-toast="Message"` to any button. `slick.min.js` creates `.sc-toaster` automatically on first trigger.

```html live label="Declarative toast triggers"
<div class="sc-flex sc-flex-wrap sc-flex-middle">
  <button class="sc-button" type="button" data-sc-toast="Changes saved" data-sc-toast-description="Your profile was updated.">Default toast</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-destructive" type="button" data-sc-toast="Upload failed" data-sc-toast-description="File exceeds 10 MB limit." data-sc-toast-variant="destructive">Destructive toast</button>
</div>
```

## Variants and modifiers

- **Default:** `role="status"` and `aria-live="polite"`.
- **Destructive (`data-sc-toast-variant="destructive"` or `variant: "destructive"`):** `role="alert"` and `aria-live="assertive"`.

## States

- Up to **3 toasts** remain visible at once; triggering a 4th removes the oldest.
- Default auto-dismiss duration is `4000ms`; hovering or focusing inside a toast pauses the timer until pointer/focus leaves. Pass `duration: 0` in `SlickCSS.toast()` for a sticky toast.

## JavaScript and `data-sc-*` attributes

```js
SlickCSS.toast({
  title: "Invoice sent",
  description: "Emailed to billing@example.com.",
  variant: "default",
  duration: 4000
});
```

Both `title` and `description` are written strictly with `textContent` (never `innerHTML`), preventing XSS when displaying user-entered text.

## Accessibility

- `.sc-toaster` sets `role="region"` and `aria-label="Notifications"`.
- Every toast includes a `<button class="sc-toast-close" aria-label="Close">` dismiss button.
