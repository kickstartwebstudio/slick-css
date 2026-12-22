---
layout: layouts/docs.njk
title: Tooltip
summary: "Pure-CSS hover and keyboard-focus tooltips powered by the data-sc-tooltip attribute."
requires:
  - css
classes:
  - name: sc-tooltip-bottom
    appliesTo: "Element with [data-sc-tooltip]"
    description: "Places the tooltip below the trigger element."
  - name: sc-tooltip-left
    appliesTo: "Element with [data-sc-tooltip]"
    description: "Places the tooltip to the left of the trigger element."
  - name: sc-tooltip-right
    appliesTo: "Element with [data-sc-tooltip]"
    description: "Places the tooltip to the right of the trigger element."
attributes:
  - name: data-sc-tooltip
    element: "Interactive control (button, a)"
    description: "Pure CSS tooltip text rendered in ::after on :hover and :focus-visible."
related:
  - title: Popover
    href: docs/components/popover.html
    note: Interactive floating panels for forms or rich content.
  - title: Button
    href: docs/components/button.html
    note: Icon-only buttons that benefit from tooltip hints.
---

## Usage

Add `data-sc-tooltip="Hint text"` to any button or link. No JavaScript is required.

```html live label="Tooltip directions"
<div class="sc-flex sc-flex-wrap sc-flex-middle sc-gap-small">
  <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-tooltip="Top (default)">Top</button>
  <button class="sc-button sc-button-outline sc-button-small sc-tooltip-bottom" type="button" data-sc-tooltip="Bottom tooltip">Bottom</button>
  <button class="sc-button sc-button-outline sc-button-small sc-tooltip-left" type="button" data-sc-tooltip="Left tooltip">Left</button>
  <button class="sc-button sc-button-outline sc-button-small sc-tooltip-right" type="button" data-sc-tooltip="Right tooltip">Right</button>
</div>
```

## Variants and modifiers

Default placement is above the trigger; add `.sc-tooltip-bottom`, `.sc-tooltip-left`, or `.sc-tooltip-right` to change placement.

## Accessibility

- Tooltips appear on both `:hover` and `:focus-visible`.
- Always keep an accessible label (`aria-label` or visible button text) on the element itself—never rely on `data-sc-tooltip` alone as a control's only label.
