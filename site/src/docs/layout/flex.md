---
layout: layouts/docs.njk
title: Flex
summary: "Flexbox display, alignment, justification, direction, wrapping, and item sizing utilities."
requires:
  - css
classes:
  - name: sc-flex
    appliesTo: "Any container"
    description: "Sets display: flex."
  - name: sc-flex-inline
    appliesTo: "Any container"
    description: "Sets display: inline-flex."
  - name: sc-flex-left
    appliesTo: "Flex container"
    responsive: true
    description: "Sets justify-content: flex-start."
  - name: sc-flex-center
    appliesTo: "Flex container"
    responsive: true
    description: "Sets justify-content: center."
  - name: sc-flex-right
    appliesTo: "Flex container"
    responsive: true
    description: "Sets justify-content: flex-end."
  - name: sc-flex-between
    appliesTo: "Flex container"
    responsive: true
    description: "Sets justify-content: space-between."
  - name: sc-flex-around
    appliesTo: "Flex container"
    description: "Sets justify-content: space-around."
  - name: sc-flex-top
    appliesTo: "Flex container"
    description: "Sets align-items: flex-start."
  - name: sc-flex-middle
    appliesTo: "Flex container"
    description: "Sets align-items: center."
  - name: sc-flex-bottom
    appliesTo: "Flex container"
    description: "Sets align-items: flex-end."
  - name: sc-flex-row
    appliesTo: "Flex container"
    responsive: true
    description: "Sets flex-direction: row."
  - name: sc-flex-column
    appliesTo: "Flex container"
    responsive: true
    description: "Sets flex-direction: column."
  - name: sc-flex-wrap
    appliesTo: "Flex container"
    description: "Sets flex-wrap: wrap."
  - name: sc-flex-nowrap
    appliesTo: "Flex container"
    description: "Sets flex-wrap: nowrap."
  - name: sc-flex-1
    appliesTo: "Flex item"
    description: "Sets flex: 1 so the item grows and shrinks evenly."
  - name: sc-flex-auto
    appliesTo: "Flex item"
    description: "Sets flex: auto (grow and shrink based on content size)."
  - name: sc-flex-none
    appliesTo: "Flex item"
    description: "Sets flex: none to prevent the item from growing or shrinking."
  - name: sc-gap-small
    appliesTo: "Flex container"
    description: "Sets gap: 8px."
  - name: sc-gap
    appliesTo: "Flex container"
    description: "Sets gap: 16px."
  - name: sc-gap-medium
    appliesTo: "Flex container"
    description: "Sets gap: 24px."
  - name: sc-gap-large
    appliesTo: "Flex container"
    description: "Sets gap: 32px."
related:
  - title: Grid
    href: docs/layout/grid.html
    note: Use .sc-grid when you need multi-column gutters.
  - title: Width
    href: docs/layout/width.html
    note: Combine flex containers with fractional or fixed widths.
---

## Usage

Combine `.sc-flex` with alignment and justification modifiers for toolbars, card headers, and button rows:

```html live label="Space between and middle alignment"
<div class="sc-card">
  <div class="sc-card-content">
    <div class="sc-flex sc-flex-between sc-flex-middle sc-flex-wrap">
      <div>
        <div class="sc-text-bold">Billing summary</div>
        <div class="sc-text-small sc-text-muted">Updated 5 minutes ago</div>
      </div>
      <div class="sc-flex sc-flex-middle">
        <button class="sc-button sc-button-outline sc-button-small" type="button">Export</button>&nbsp;&nbsp;
        <button class="sc-button sc-button-small" type="button">New invoice</button>
      </div>
    </div>
  </div>
</div>
```

## Direction and responsive switching

Direction (`.sc-flex-row`, `.sc-flex-column`) and horizontal justification (`.sc-flex-left`, `.sc-flex-center`, `.sc-flex-right`) support `@s`, `@m`, `@l`, and `@xl` suffixes. Stack vertically on small viewports and switch to a horizontal row at `@s` (640px+):

```html live label="Column on mobile, row from @s"
<div class="sc-flex sc-flex-column sc-flex-row@s sc-flex-between sc-flex-middle">
  <span class="sc-badge">Status: Active</span>
  <span class="sc-text-small sc-text-muted">Switches from column to row at 640px</span>
</div>
```

## Gap utilities

Add `.sc-gap-small` (`8px`), `.sc-gap` (`16px`), `.sc-gap-medium` (`24px`), or `.sc-gap-large` (`32px`) to any `.sc-flex` or `.sc-flex-inline` container to space buttons, badges, and toolbars cleanly:

```html live label="Flex gap spacing"
<div class="sc-flex sc-flex-wrap sc-flex-middle sc-gap-small">
  <button class="sc-button" type="button">Save</button>
  <button class="sc-button sc-button-outline" type="button">Duplicate</button>
  <button class="sc-button sc-button-ghost" type="button">Cancel</button>
</div>
```

## Item sizing

Use `.sc-flex-1`, `.sc-flex-auto`, and `.sc-flex-none` on direct flex children:

```html live label="Flex item sizing"
<div class="sc-flex sc-flex-middle sc-flex-wrap">
  <div class="sc-flex-none"><span class="sc-badge sc-badge-secondary">Fixed (flex: none)</span>&nbsp;&nbsp;</div>
  <div class="sc-flex-1"><div class="sc-card"><div class="sc-card-content">Flexible (flex: 1)</div></div></div>
</div>
```
