---
layout: layouts/docs.njk
title: Accordion
summary: "Pure-CSS collapsible disclosure list built on native <details> and <summary> elements."
requires:
  - css
classes:
  - name: sc-accordion
    appliesTo: "<div>"
    description: "Full-width accordion wrapper."
  - name: sc-accordion-item
    appliesTo: "<details>"
    description: "Border-bottom accordion row."
  - name: sc-accordion-trigger
    appliesTo: "<summary>"
    description: "Interactive summary row with rotating CSS chevron indicator."
  - name: sc-accordion-content
    appliesTo: "<div>"
    description: "Collapsible body content below .sc-accordion-trigger."
related:
  - title: Tabs
    href: docs/components/tabs.html
    note: Switch between sibling content panels horizontally.
  - title: Card
    href: docs/components/card.html
    note: Wrap an accordion inside .sc-card-content for FAQ panels.
---

## Usage

Use native `<details class="sc-accordion-item">` and `<summary class="sc-accordion-trigger">` inside `.sc-accordion`. No JavaScript is required.

```html live label="FAQ accordion"
<div class="sc-accordion">
  <details class="sc-accordion-item" open>
    <summary class="sc-accordion-trigger">What is included in Slick CSS?</summary>
    <div class="sc-accordion-content">Layout primitives, form controls, navigation, overlays, and optional data table and chart add-ons.</div>
  </details>
  <details class="sc-accordion-item">
    <summary class="sc-accordion-trigger">Does it require a build step?</summary>
    <div class="sc-accordion-content">No. Drop the stylesheet and optional scripts directly into plain HTML.</div>
  </details>
  <details class="sc-accordion-item">
    <summary class="sc-accordion-trigger">Can I customize the palette?</summary>
    <div class="sc-accordion-content">Yes—override --sc-* tokens or generate a theme file with the CLI.</div>
  </details>
</div>
```

## Variants and modifiers

Add the standard HTML `open` attribute to any `<details class="sc-accordion-item">` to expand it by default, or add a shared `name="..."` attribute for native exclusive accordion groups.

## Accessibility

- Native `<details>` / `<summary>` provides `Enter` and `Space` keyboard toggling and screen-reader expanded/collapsed state automatically.
