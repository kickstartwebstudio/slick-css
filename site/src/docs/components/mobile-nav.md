---
layout: layouts/docs.njk
title: Mobile navigation
summary: "Floating bottom-right thumb toggle, full-screen nested menu overlay, and native-style bottom bar hidden on desktop."
requires:
  - css
  - js
classes:
  - name: sc-mobile-toggle
    appliesTo: "<button>"
    description: "Floating bottom-right pill trigger with safe-area padding (hidden at >= 960px)."
  - name: sc-mobile-overlay
    appliesTo: "<dialog class='sc-dialog'>"
    description: "Full-viewport mobile navigation dialog reusing data-sc-open and data-sc-close."
  - name: sc-mobile-overlay-head
    appliesTo: "<div>"
    description: "Header slot inside .sc-mobile-overlay."
  - name: sc-mobile-overlay-body
    appliesTo: "<div>"
    description: "Scrollable menu region with bottom clearance for the thumb close button."
  - name: sc-mobile-overlay-footer
    appliesTo: "<div>"
    description: "Bottom action row inside .sc-mobile-overlay."
  - name: sc-mobile-list
    appliesTo: "<ul>"
    description: "Vertical stack of large touch-friendly navigation items."
  - name: sc-mobile-link
    appliesTo: "<a> or <summary>"
    description: "Large mobile navigation link or accordion summary."
  - name: sc-mobile-group
    appliesTo: "<details>"
    description: "Expandable nested submenu with animated CSS chevron."
  - name: sc-mobile-sub
    appliesTo: "<ul>"
    description: "Indented submenu list with left hairline rule."
  - name: sc-mobile-close
    appliesTo: "<button>"
    description: "Close button anchored in the exact same bottom-right coordinates as .sc-mobile-toggle."
  - name: sc-mobile-bar
    appliesTo: "<nav>"
    description: "Optional docked native-app bottom navigation bar (hidden at >= 960px)."
  - name: sc-mobile-bar-item
    appliesTo: "<a> or <button>"
    description: "Icon-and-label tab item inside .sc-mobile-bar."
related:
  - title: Navigation menu
    href: docs/components/navmenu.html
    note: Desktop mega-menu and dropdown navigation.
  - title: Dialog
    href: docs/components/dialog.html
    note: Underlying native dialog open, close, and scroll-lock behavior.
---

## Floating toggle and full-screen overlay

Pair `.sc-mobile-toggle` with `dialog.sc-dialog.sc-mobile-overlay`. Both `.sc-mobile-toggle` and `.sc-mobile-close` sit in the exact same bottom-right thumb coordinates so opening and closing takes zero thumb movement. Both `.sc-mobile-toggle` and `.sc-mobile-bar` hide automatically at `>= 960px`.

```html live iframe height=420 label="Floating toggle + full-screen mobile overlay"
<div style="min-height: 360px">
  <p class="sc-text-small sc-text-muted">Tap <strong>Menu</strong> in the bottom-right corner to open the overlay.</p>
  <button class="sc-mobile-toggle" type="button" data-sc-open="#demo-mobile-menu">Menu</button>
  <dialog class="sc-dialog sc-mobile-overlay" id="demo-mobile-menu" aria-label="Mobile navigation">
    <div class="sc-mobile-overlay-head">
      <span class="sc-navbar-brand">Harbor Studio</span>
      <span class="sc-text-small sc-text-muted">Navigation</span>
    </div>
    <div class="sc-mobile-overlay-body">
      <ul class="sc-mobile-list">
        <li><a class="sc-mobile-link" href="#demo-mobile-menu" aria-current="page">Home</a></li>
        <li>
          <details class="sc-mobile-group" open>
            <summary class="sc-mobile-link">Services</summary>
            <ul class="sc-mobile-sub">
              <li><a href="#demo-mobile-menu">Web Design</a></li>
              <li><a href="#demo-mobile-menu">CMS Integration</a></li>
            </ul>
          </details>
        </li>
        <li><a class="sc-mobile-link" href="#demo-mobile-menu">Pricing</a></li>
      </ul>
    </div>
    <div class="sc-mobile-overlay-footer">
      <button class="sc-button sc-flex-1" type="button">Start a project</button>
      <button class="sc-button sc-button-outline" type="button">Sign in</button>
    </div>
    <button class="sc-mobile-close" type="button" data-sc-close>Close</button>
  </dialog>
</div>
```

## Native-app bottom bar

Use `.sc-mobile-bar` with `.sc-mobile-bar-item` links and a button triggering the same `dialog.sc-mobile-overlay`:

```html live iframe height=260 label="Native-style bottom navigation bar"
<div style="min-height: 200px">
  <p class="sc-text-small sc-text-muted">Tap <strong>Menu</strong> on the bottom bar to open the same overlay.</p>
  <nav class="sc-mobile-bar" aria-label="Bottom navigation">
    <a class="sc-mobile-bar-item" href="#bar-demo" aria-current="page">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>
      <span>Home</span>
    </a>
    <a class="sc-mobile-bar-item" href="#bar-demo">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg>
      <span>Work</span>
    </a>
    <button class="sc-mobile-bar-item" type="button" data-sc-open="#bar-demo">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 17h16"/></svg>
      <span>Menu</span>
    </button>
  </nav>
  <dialog class="sc-dialog sc-mobile-overlay" id="bar-demo" aria-label="Mobile menu">
    <div class="sc-mobile-overlay-head"><span class="sc-navbar-brand">Harbor Studio</span></div>
    <div class="sc-mobile-overlay-body">
      <ul class="sc-mobile-list">
        <li><a class="sc-mobile-link" href="#bar-demo">Home</a></li>
        <li><a class="sc-mobile-link" href="#bar-demo">Work</a></li>
      </ul>
    </div>
    <button class="sc-mobile-close" type="button" data-sc-close>Close</button>
  </dialog>
</div>
```
