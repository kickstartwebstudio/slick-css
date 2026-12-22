---
layout: layouts/docs.njk
title: Avatar
summary: "Circular user avatar in three sizes with image cover fitting and WCAG-compliant fallback initials."
requires:
  - css
classes:
  - name: sc-avatar
    appliesTo: "<span> or <div>"
    description: "40x40px circular avatar container with --sc-muted background and --sc-secondary-foreground text."
  - name: sc-avatar-small
    appliesTo: ".sc-avatar"
    description: "Compact 32x32px avatar modifier."
  - name: sc-avatar-large
    appliesTo: ".sc-avatar"
    description: "Large 56x56px avatar modifier."
  - name: sc-avatar-fallback
    appliesTo: "<span>"
    description: "Centered initials or fallback label inside .sc-avatar."
related:
  - title: App shell & Sidebar
    href: docs/components/sidebar.html
    note: Sidebar footer user row with .sc-sidebar-avatar.
  - title: Badge
    href: docs/components/badge.html
    note: Pair avatars with status badges.
---

## Usage

Use `.sc-avatar` with `.sc-avatar-fallback` for initials, or place an `<img>` inside `.sc-avatar` (styled with `object-fit: cover`):

```html live label="Avatar sizes"
<div class="sc-flex sc-flex-wrap sc-flex-middle sc-gap">
  <span class="sc-avatar sc-avatar-small"><span class="sc-avatar-fallback">JL</span></span>
  <span class="sc-avatar"><span class="sc-avatar-fallback">HS</span></span>
  <span class="sc-avatar sc-avatar-large"><span class="sc-avatar-fallback">NO</span></span>
</div>
```

## Accessibility

- Provide descriptive `alt` text on `<img>` avatars, or `aria-hidden="true"` when the user's name is already rendered right beside the avatar.
