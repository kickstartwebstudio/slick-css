---
layout: layouts/docs.njk
title: App shell & Sidebar
summary: "Responsive application shell with fixed desktop sidebar, collapsible mobile drawer, nested submenus, and sticky header."
requires:
  - css
  - js
classes:
  - name: sc-app
    appliesTo: "<div>"
    description: "Root shell container tracking data-sidebar='open|closed'."
  - name: sc-app-main
    appliesTo: "<div>"
    description: "Main column offsetting left by --sc-sidebar-width when open at >= 960px."
  - name: sc-app-header
    appliesTo: "<header>"
    description: "Sticky 56px top bar (z-index 20) with title and right-aligned actions."
  - name: sc-app-title
    appliesTo: "<span> or <h1>"
    description: "Truncating header title."
  - name: sc-app-header-actions
    appliesTo: "<div>"
    description: "Right-aligned header action group."
  - name: sc-app-content
    appliesTo: "<main>"
    description: "Main padded content column with 24px vertical gap."
  - name: sc-sidebar
    appliesTo: "<aside>"
    description: "Fixed left drawer (width --sc-sidebar-width, z-index 40)."
  - name: sc-sidebar-overlay
    appliesTo: "<div>"
    description: "Dimmed backdrop shown below 960px when the drawer is open."
  - name: sc-sidebar-header
    appliesTo: "<div>"
    description: "56px sidebar top bar."
  - name: sc-sidebar-brand
    appliesTo: "<a> or <div>"
    description: "Brand link inside .sc-sidebar-header."
  - name: sc-sidebar-logo
    appliesTo: "<span> or <div>"
    description: "28x28px rounded brand mark."
  - name: sc-sidebar-content
    appliesTo: "<nav> or <div>"
    description: "Scrollable navigation area inside the sidebar."
  - name: sc-sidebar-group
    appliesTo: "<div>"
    description: "Section wrapper inside .sc-sidebar-content."
  - name: sc-sidebar-group-label
    appliesTo: "<div>"
    description: "12px muted group heading."
  - name: sc-sidebar-menu
    appliesTo: "<ul>"
    description: "Vertical navigation list."
  - name: sc-sidebar-item
    appliesTo: "<a>, <button>, or <summary>"
    description: "32px navigation row supporting aria-current='page'."
  - name: sc-sidebar-item-badge
    appliesTo: "<span>"
    description: "Right-aligned count pill inside a sidebar item."
  - name: sc-sidebar-sub
    appliesTo: "<details>"
    description: "Collapsible submenu container using native <details>."
  - name: sc-sidebar-chevron
    appliesTo: "<svg>"
    description: "Chevron icon rotated 90deg when .sc-sidebar-sub[open]."
  - name: sc-sidebar-submenu
    appliesTo: "<ul>"
    description: "Indented nested submenu list with left border."
  - name: sc-sidebar-subitem
    appliesTo: "<a> or <button>"
    description: "28px nested submenu link supporting aria-current='page'."
  - name: sc-sidebar-footer
    appliesTo: "<div>"
    description: "Bottom-pinned sidebar footer."
  - name: sc-sidebar-user
    appliesTo: "<button> or <div>"
    description: "User profile row inside .sc-sidebar-footer."
  - name: sc-sidebar-avatar
    appliesTo: "<span> or <div>"
    description: "32px circular initials/avatar container."
  - name: sc-sidebar-user-text
    appliesTo: "<div>"
    description: "Two-line truncating user name and email stack."
attributes:
  - name: data-sc-sidebar-toggle
    element: "button or .sc-sidebar-overlay"
    description: "Toggles data-sidebar='open|closed' on .sc-app and syncs inert/aria-expanded."
related:
  - title: Theming
    href: docs/theming.html
    note: Switch --sc-sidebar tokens between light and brand modes.
  - title: Dropdown menu
    href: docs/components/dropdown.html
    note: Attach a user menu inside .sc-sidebar-footer.
---

## Usage (isolated iframe preview)

Because `.sc-app` and `.sc-sidebar` use fixed viewport positioning, the example below renders inside an isolated `<iframe>` loading only `slick.min.css` and `slick.min.js`. Click the menu button in the header to toggle the sidebar, or expand the **Projects** submenu:

```html live iframe height=420 label="Full App Shell and Sidebar"
<div class="sc-app" id="top">
  <aside class="sc-sidebar" id="demo-sidebar" aria-label="Workspace">
    <div class="sc-sidebar-header">
      <a class="sc-sidebar-brand" href="#top">
        <span class="sc-sidebar-logo" aria-hidden="true">H</span>
        <span>Harbor Ops</span>
      </a>
    </div>
    <nav class="sc-sidebar-content" aria-label="Main">
      <div class="sc-sidebar-group">
        <div class="sc-sidebar-group-label">Overview</div>
        <ul class="sc-sidebar-menu">
          <li><a class="sc-sidebar-item" href="#dash" aria-current="page">Dashboard<span class="sc-sidebar-item-badge">4</span></a></li>
          <li>
            <details class="sc-sidebar-sub" open>
              <summary class="sc-sidebar-item">
                <span>Projects</span>
                <svg class="sc-sidebar-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
              </summary>
              <ul class="sc-sidebar-submenu">
                <li><a class="sc-sidebar-subitem" href="#active">Active</a></li>
                <li><a class="sc-sidebar-subitem" href="#archived">Archived</a></li>
              </ul>
            </details>
          </li>
        </ul>
      </div>
    </nav>
    <div class="sc-sidebar-footer">
      <button class="sc-sidebar-user" type="button">
        <span class="sc-sidebar-avatar" aria-hidden="true">JL</span>
        <span class="sc-sidebar-user-text">
          <strong>Jordan Lee</strong>
          <small>jordan@example.com</small>
        </span>
      </button>
    </div>
  </aside>
  <div class="sc-sidebar-overlay" data-sc-sidebar-toggle></div>
  <div class="sc-app-main">
    <header class="sc-app-header">
      <button class="sc-button sc-button-ghost sc-button-icon" type="button" data-sc-sidebar-toggle aria-controls="demo-sidebar" aria-expanded="true" aria-label="Toggle sidebar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
      </button>
      <span class="sc-app-title" id="dash">Dashboard</span>
      <div class="sc-app-header-actions">
        <span class="sc-badge sc-badge-outline">Active</span>
      </div>
    </header>
    <main class="sc-app-content">
      <div class="sc-card" id="active">
        <div class="sc-card-header">
          <div class="sc-card-title" id="archived">Shell layout</div>
          <div class="sc-card-description">Open by default at &gt;= 960px; drawer + overlay below 960px.</div>
        </div>
      </div>
    </main>
  </div>
</div>
```

## Variants and modifiers

Use native `<details class="sc-sidebar-sub">` for collapsible submenus without extra JavaScript, and add `aria-current="page"` to the active `.sc-sidebar-item` or `.sc-sidebar-subitem`.

## States

- **Desktop (`>= 960px`):** `data-sidebar="open"` by default; toggling collapses the sidebar and expands `.sc-app-main` to full width (`margin-left: 0`).
- **Mobile (`< 960px`):** `data-sidebar="closed"` by default; opening shows `.sc-sidebar-overlay`, locks page scroll (`.sc-scroll-locked`), and focuses the first link inside the drawer.
- When closed, `slick.min.js` sets `inert` on `.sc-sidebar` so keyboard focus skips hidden links.

## JavaScript and `data-sc-*` attributes

`data-sc-sidebar-toggle` works on both the header toggle button and `.sc-sidebar-overlay`.

## Accessibility

- **Keyboard:** On narrow viewports (`< 960px`), pressing `Escape` closes the open drawer and restores focus to the toggle button.
- **Author checklist:** Give `.sc-sidebar` an `id` matching `aria-controls` on the toggle button, and supply `aria-label="Toggle sidebar"` on the icon-only toggle.
