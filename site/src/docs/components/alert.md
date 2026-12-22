---
layout: layouts/docs.njk
title: Alert
summary: "Inline status and error banners with automatic icon column alignment and WCAG AA contrast."
requires:
  - css
classes:
  - name: sc-alert
    appliesTo: "<div>"
    description: "Bordered card-surface alert banner with automatic 2-column icon grid when a direct <svg> is present."
  - name: sc-alert-destructive
    appliesTo: ".sc-alert"
    description: "Error/destructive alert variant using --sc-destructive."
  - name: sc-alert-title
    appliesTo: "<div> or <h3>"
    description: "Medium-weight alert heading."
  - name: sc-alert-description
    appliesTo: "<div> or <p>"
    description: "Supporting alert body text."
related:
  - title: Toast
    href: docs/components/toast.html
    note: Transient floating notifications.
  - title: Dialog
    href: docs/components/dialog.html
    note: Modal alert dialogs requiring confirmation.
---

## Usage

Add `.sc-alert` with `.sc-alert-title` and `.sc-alert-description`. Any direct child `<svg>` is automatically placed in a `16px` leading column:

```html live label="Default and destructive alerts"
<div class="sc-grid sc-grid-small sc-child-width-1-2@m">
  <div>
    <div class="sc-alert" role="status">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
      <div class="sc-alert-title">Scheduled maintenance</div>
      <div class="sc-alert-description">Backups run nightly at 02:00 UTC.</div>
    </div>
  </div>
  <div>
    <div class="sc-alert sc-alert-destructive" role="alert">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
      <div class="sc-alert-title">Payment failed</div>
      <div class="sc-alert-description">Update your card to keep webhooks active.</div>
    </div>
  </div>
</div>
```

## Variants and modifiers

Use `.sc-alert` for informational notices and `.sc-alert.sc-alert-destructive` for errors or critical warnings.

## Accessibility

- Use `role="status"` for informational alerts and `role="alert"` for urgent/destructive alerts.
- Mark decorative `<svg>` icons with `aria-hidden="true"`.
