---
layout: layouts/docs.njk
title: Tabs
summary: "Accessible tab switcher with roving tabindex, arrow-key navigation, and automatic panel visibility."
requires:
  - css
  - js
classes:
  - name: sc-tabs
    appliesTo: "<div>"
    description: "Vertical flex container pairing .sc-tabs-list and .sc-tabs-content panels."
  - name: sc-tabs-list
    appliesTo: '<div role="tablist">'
    description: "Muted pill strip housing tab triggers."
  - name: sc-tabs-trigger
    appliesTo: '<button role="tab">'
    description: "Tab button with active pill elevation, focus ring, and disabled state."
  - name: sc-tabs-content
    appliesTo: '<div role="tabpanel">'
    description: "Panel content area toggled via the HTML hidden attribute."
attributes:
  - name: data-sc-tabs
    element: ".sc-tabs container"
    description: "Activates click and keyboard tab switching."
related:
  - title: JavaScript
    href: docs/javascript.html
    note: How global document event delegation initializes tabs.
  - title: Card
    href: docs/components/card.html
    note: Place tab panels inside cards for structured settings pages.
---

## Usage

Add `data-sc-tabs` to `.sc-tabs` and connect each `role="tab"` trigger to its `role="tabpanel"` via `aria-controls` and `id`.

```html live label="Interactive tabs with disabled tab"
<div class="sc-tabs" data-sc-tabs>
  <div class="sc-tabs-list" role="tablist" aria-label="Account sections">
    <button class="sc-tabs-trigger" role="tab" id="tab-overview" aria-controls="panel-overview" aria-selected="true" type="button">Overview</button>
    <button class="sc-tabs-trigger" role="tab" id="tab-members" aria-controls="panel-members" aria-selected="false" type="button">Members</button>
    <button class="sc-tabs-trigger" role="tab" id="tab-billing" aria-controls="panel-billing" aria-selected="false" type="button" disabled>Billing</button>
  </div>
  <div class="sc-tabs-content" role="tabpanel" id="panel-overview" aria-labelledby="tab-overview">
    <div class="sc-card"><div class="sc-card-content">Workspace overview and recent activity.</div></div>
  </div>
  <div class="sc-tabs-content" role="tabpanel" id="panel-members" aria-labelledby="tab-members" hidden>
    <div class="sc-card"><div class="sc-card-content">Manage team seats and permissions.</div></div>
  </div>
  <div class="sc-tabs-content" role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" hidden>
    <div class="sc-card"><div class="sc-card-content">Billing details.</div></div>
  </div>
</div>
```

## Variants and modifiers

Tabs can be nested cleanly; `slick.js` scopes `[role="tab"]` and `[role="tabpanel"]` lookups to their closest `[data-sc-tabs]` ancestor.

## States

- **Active tab:** `aria-selected="true"` receives `tabindex="0"` and elevated card styling; inactive tabs receive `tabindex="-1"` and their panels receive `hidden`.
- **Disabled tab:** Adding `disabled` (or `aria-disabled="true"`) dims the trigger and skips it during keyboard navigation.

## JavaScript and `data-sc-*` attributes

`slick.min.js` handles `data-sc-tabs` automatically via global event delegation, including tabs inserted dynamically after page load.

## Accessibility

- **Keyboard:** `ArrowRight` / `ArrowLeft` cycle through enabled tabs (wrapping at ends), `Home` jumps to the first enabled tab, and `End` jumps to the last enabled tab.
- **Author checklist:** Supply `role="tablist"` with `aria-label`, `role="tab"` with `aria-controls` + `type="button"`, and `role="tabpanel"` with `aria-labelledby`.
