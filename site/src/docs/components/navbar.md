---
layout: layouts/docs.njk
title: Navbar
summary: "Responsive top navigation bar with brand slot, link list, active state, and right-aligned actions."
requires:
  - css
classes:
  - name: sc-navbar
    appliesTo: "<header> or <div>"
    description: "Full-width top navigation bar with bottom border."
  - name: sc-navbar-sticky
    appliesTo: ".sc-navbar"
    description: "Pins the navbar to the top of the viewport (z-index 20)."
  - name: sc-navbar-inner
    appliesTo: "<div>"
    description: "Flex row aligning brand, nav links, and actions at --sc-header-height."
  - name: sc-navbar-brand
    appliesTo: "<a> or <span>"
    description: "Semibold non-wrapping brand link."
  - name: sc-navbar-nav
    appliesTo: "<ul>"
    description: "Horizontal list of navigation links."
  - name: sc-navbar-link
    appliesTo: "<a>"
    description: "Navigation link with hover and aria-current='page' highlight."
  - name: sc-navbar-actions
    appliesTo: "<div>"
    description: "Right-aligned action slot pushed via margin-left: auto."
related:
  - title: Container
    href: docs/layout/container.html
    note: Combine .sc-container with .sc-navbar-inner to center navigation content.
  - title: App shell & Sidebar
    href: docs/components/sidebar.html
    note: Persistent sidebar layout for application dashboards.
---

## Usage

Combine `.sc-navbar` with `.sc-navbar-inner` (optionally paired with `.sc-container`):

```html live label="Top navigation bar"
<header class="sc-navbar" id="nb-demo">
  <div class="sc-container sc-navbar-inner">
    <a class="sc-navbar-brand" href="#nb-demo">Harbor Ops</a>
    <nav aria-label="Example">
      <ul class="sc-navbar-nav">
        <li><a class="sc-navbar-link" href="#nb-demo" aria-current="page">Overview</a></li>
        <li><a class="sc-navbar-link" href="#class-reference">Reference</a></li>
      </ul>
    </nav>
    <div class="sc-navbar-actions">
      <button class="sc-button sc-button-outline sc-button-small" type="button">Sign in</button>
    </div>
  </div>
</header>
```

## Variants and modifiers

Add `.sc-navbar-sticky` to pin the bar to the top of the viewport (`position: sticky; top: 0; z-index: 20;`). Pair `.sc-navbar-nav` with `.sc-visible@m` when collapsing links behind a mobile menu button on narrow screens.

## States

- **Active link:** Set `aria-current="page"` on `.sc-navbar-link` to highlight the current route.
- **Focus:** Keyboard focus displays the `--sc-ring` focus ring.

## Accessibility

- Wrap `.sc-navbar-nav` in a `<nav aria-label="...">` landmark.
- Use `aria-current="page"` on the active navigation link.
