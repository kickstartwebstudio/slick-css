---
layout: layouts/docs.njk
title: Navigation menu
summary: "Pure nested HTML mega-menu and dropdown navigation with pointer-safe hover, keyboard support, and zero per-item IDs."
requires:
  - css
  - js
classes:
  - name: sc-navmenu
    appliesTo: "<ul>"
    description: "Top-level flex container for navigation menu items."
  - name: sc-navmenu-item
    appliesTo: "<li>"
    description: "Wrapper for a menu trigger and its floating panel."
  - name: sc-navmenu-trigger
    appliesTo: "<button>"
    description: "Trigger button with animated CSS chevron indicator."
  - name: sc-navmenu-panel
    appliesTo: "<div>"
    description: "Viewport-clamped floating panel shown when the item has data-state='open'."
  - name: sc-navmenu-card
    appliesTo: "<a>"
    description: "Rich clickable item card inside a mega-menu panel."
  - name: sc-navmenu-title
    appliesTo: "<span>"
    description: "Primary label inside .sc-navmenu-card."
  - name: sc-navmenu-desc
    appliesTo: "<span>"
    description: "Muted short description inside .sc-navmenu-card."
attributes:
  - name: data-sc-navmenu
    appliesTo: ".sc-navmenu"
    description: "Enables horizontal ArrowLeft/ArrowRight keyboard navigation across top-level items."
  - name: data-sc-navmenu-item
    appliesTo: ".sc-navmenu-item"
    description: "Marks a nested item whose panel is managed by global event delegation."
  - name: data-sc-navmenu-toggle
    appliesTo: ".sc-navmenu-trigger"
    description: "Toggles its parent .sc-navmenu-item panel on click, hover (fine pointer), or ArrowDown."
related:
  - title: Navbar
    href: docs/components/navbar.html
    note: Top navigation bar container with optional .sc-navbar-center.
  - title: Mobile navigation
    href: docs/components/mobile-nav.html
    note: Full-screen mobile overlay and bottom app bar.
---

## Usage

Write pure nested `<ul>` / `<li>` markup with zero per-item IDs or JavaScript configuration objects — ideal for server-rendered and CMS templates:

```html live label="Single-column and two-column mega-menu"
<header class="sc-navbar">
  <div class="sc-container sc-navbar-inner">
    <a class="sc-navbar-brand" href="#usage">Harbor Studio</a>
    <nav aria-label="Primary">
      <ul class="sc-navbar-nav sc-navmenu" data-sc-navmenu>
        <li><a class="sc-navbar-link" href="#usage" aria-current="page">Home</a></li>
        <li class="sc-navmenu-item" data-sc-navmenu-item>
          <button class="sc-navbar-link sc-navmenu-trigger" type="button" data-sc-navmenu-toggle aria-expanded="false">Services</button>
          <div class="sc-navmenu-panel">
            <div class="sc-grid sc-grid-small sc-child-width-1-2@s">
              <a class="sc-navmenu-card" href="#usage">
                <span class="sc-navmenu-title">Web Design</span>
                <span class="sc-navmenu-desc">Responsive brand and marketing sites.</span>
              </a>
              <a class="sc-navmenu-card" href="#usage">
                <span class="sc-navmenu-title">CMS Integration</span>
                <span class="sc-navmenu-desc">Server-rendered content workflows.</span>
              </a>
            </div>
          </div>
        </li>
        <li class="sc-navmenu-item" data-sc-navmenu-item>
          <button class="sc-navbar-link sc-navmenu-trigger" type="button" data-sc-navmenu-toggle aria-expanded="false">Resources</button>
          <div class="sc-navmenu-panel">
            <a class="sc-navmenu-card" href="#usage">
              <span class="sc-navmenu-title">Guides</span>
              <span class="sc-navmenu-desc">Plain HTML patterns and examples.</span>
            </a>
          </div>
        </li>
      </ul>
    </nav>
  </div>
</header>
```

## Interaction

- **Pointer-safe hover:** Opens on hover only when the device matches `(hover: hover) and (pointer: fine)` with a `150ms` close-intent delay.
- **Click & keyboard:** Click toggles any item; `ArrowLeft` / `ArrowRight` move across top-level links and triggers; `ArrowDown` focuses the first panel link; `Escape` closes and restores focus to the trigger.
- **Global delegation:** Dynamically inserted `[data-sc-navmenu-item]` elements work automatically without re-initialization.
