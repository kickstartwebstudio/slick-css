---
layout: layouts/docs.njk
title: Feedback & Dividers
summary: "Pure-CSS separators, empty states, progress bars, skeleton placeholders, and loading spinners."
requires:
  - css
classes:
  - name: sc-separator
    appliesTo: "<hr> or <div>"
    description: "1px horizontal divider using --sc-border."
  - name: sc-separator-vertical
    appliesTo: "<span> or <div>"
    description: "1px vertical divider for flex toolbars."
  - name: sc-empty
    appliesTo: "<div>"
    description: "Dashed bordered centered empty-state container."
  - name: sc-empty-icon
    appliesTo: "<div>"
    description: "44x44px muted icon box inside .sc-empty."
  - name: sc-empty-title
    appliesTo: "<h2>, <h3>, or <div>"
    description: "Semibold empty-state heading."
  - name: sc-empty-description
    appliesTo: "<p>"
    description: "Muted explanatory text (max-width 42ch)."
  - name: sc-empty-actions
    appliesTo: "<div>"
    description: "Centered wrapping action button row inside .sc-empty."
  - name: sc-progress
    appliesTo: '<div role="progressbar">'
    description: "8px pill progress track."
  - name: sc-progress-bar
    appliesTo: "<div>"
    description: "Filled progress indicator inside .sc-progress (set width via inline style)."
  - name: sc-skeleton
    appliesTo: "<div> or <span>"
    description: "Pulsing muted loading placeholder (animation disabled under prefers-reduced-motion)."
  - name: sc-spinner
    appliesTo: "<span>"
    description: "20px animated circular loading spinner inheriting currentColor."
  - name: sc-spinner-small
    appliesTo: ".sc-spinner"
    description: "Compact 14px spinner modifier."
  - name: sc-spinner-large
    appliesTo: ".sc-spinner"
    description: "Large 32px spinner modifier."
related:
  - title: Alert
    href: docs/components/alert.html
    note: Inline status and error banners.
  - title: Toast
    href: docs/components/toast.html
    note: Transient floating notifications.
---

## Separators

Use `<hr class="sc-separator">` for horizontal dividers and `.sc-separator-vertical` inside `.sc-flex` rows:

```html live label="Horizontal and vertical separators"
<div class="sc-flex sc-flex-middle sc-gap sc-margin-small">
  <span>Overview</span>
  <span class="sc-separator-vertical" aria-hidden="true"></span>
  <span>Billing</span>
  <span class="sc-separator-vertical" aria-hidden="true"></span>
  <span>Audit log</span>
</div>
<hr class="sc-separator">
```

## Progress, Skeleton, and Spinner

```html live label="Progress bar, skeleton placeholders, and spinners"
<div class="sc-field-group">
  <div class="sc-progress" role="progressbar" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100" aria-label="Upload progress">
    <div class="sc-progress-bar" style="width: 65%"></div>
  </div>
  <div class="sc-flex sc-flex-column sc-gap-small">
    <div class="sc-skeleton" style="height: 16px; width: 60%;"></div>
    <div class="sc-skeleton" style="height: 16px; width: 40%;"></div>
  </div>
  <div class="sc-flex sc-flex-middle sc-gap">
    <span class="sc-spinner sc-spinner-small" role="status" aria-label="Loading small"></span>
    <span class="sc-spinner" role="status" aria-label="Loading"></span>
    <span class="sc-spinner sc-spinner-large" role="status" aria-label="Loading large"></span>
  </div>
</div>
```

## Empty state

```html live label="Empty state panel"
<div class="sc-empty">
  <div class="sc-empty-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>
  </div>
  <h3 class="sc-empty-title">No webhooks configured</h3>
  <p class="sc-empty-description">Create an endpoint to receive real-time invoice events.</p>
  <div class="sc-empty-actions">
    <button class="sc-button sc-button-small" type="button">Add endpoint</button>
  </div>
</div>
```

## Accessibility

- Set `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`, and `aria-label` on `.sc-progress`.
- Set `role="status"` and `aria-label="Loading"` on standalone `.sc-spinner` elements.
- Mark decorative `.sc-separator-vertical` and `.sc-empty-icon` elements with `aria-hidden="true"`.
