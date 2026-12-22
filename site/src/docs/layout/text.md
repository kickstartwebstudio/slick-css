---
layout: layouts/docs.njk
title: Text
summary: "Responsive text alignment, muted and bold tone utilities, small type, and theme-aware .sc-link styling."
requires:
  - css
classes:
  - name: sc-text-left
    appliesTo: "Any text container or table cell"
    responsive: true
    description: "Sets text-align: left."
  - name: sc-text-center
    appliesTo: "Any text container or table cell"
    responsive: true
    description: "Sets text-align: center."
  - name: sc-text-right
    appliesTo: "Any text container or table cell"
    responsive: true
    description: "Sets text-align: right."
  - name: sc-text-muted
    appliesTo: "Any text element"
    description: "Applies var(--sc-muted-foreground) for secondary labels and descriptions."
  - name: sc-text-small
    appliesTo: "Any text element"
    description: "Sets font-size: 0.875rem (14px at default root size)."
  - name: sc-text-bold
    appliesTo: "Any text element"
    description: "Sets font-weight: 600."
  - name: sc-text-nowrap
    appliesTo: "Any text element"
    description: "Prevents line wrapping (white-space: nowrap)."
  - name: sc-text-truncate
    appliesTo: "Block or constrained inline-block element"
    description: "Truncates overflowing single-line text with an ellipsis."
  - name: sc-link
    appliesTo: "<a> or <button>"
    description: "Theme-aware inline link colored with var(--sc-highlight-text), underlined on hover."
related:
  - title: Theming
    href: docs/theming.html
    note: How --sc-highlight-text controls .sc-link contrast across themes.
  - title: Margin
    href: docs/layout/margin.html
    note: Adjust vertical spacing around headings and paragraphs.
---

## Tone, size, and weight

Combine `.sc-text-muted`, `.sc-text-small`, and `.sc-text-bold` to establish clear visual hierarchy without inventing custom styles:

```html live label="Text tones and weights"
<div class="sc-card">
  <div class="sc-card-content">
    <p class="sc-text-bold sc-margin-remove-top sc-margin-small">Primary label (.sc-text-bold)</p>
    <p class="sc-text-muted sc-margin-small">Secondary context (.sc-text-muted)</p>
    <p class="sc-text-small sc-text-muted sc-margin-remove-bottom">Compact metadata (.sc-text-small .sc-text-muted)</p>
  </div>
</div>
```

## Responsive alignment

`.sc-text-left`, `.sc-text-center`, and `.sc-text-right` all support `@s`, `@m`, `@l`, and `@xl` breakpoints:

```html live label="Responsive text alignment"
<div class="sc-card">
  <div class="sc-card-content">
    <p class="sc-text-left sc-text-center@s sc-text-right@m sc-margin-remove">Left on mobile, centered at @s (640px+), right-aligned at @m (960px+).</p>
  </div>
</div>
```

## Wrapping and truncation

Use `.sc-text-nowrap` to keep short labels on one line and `.sc-text-truncate` to clip overflowing text cleanly with an ellipsis:

```html live label="Nowrap and truncate"
<div class="sc-card">
  <div class="sc-card-content">
    <p class="sc-text-nowrap sc-margin-small">Status: <span class="sc-badge">Active</span></p>
    <p class="sc-text-truncate sc-margin-remove" style="max-width: 220px;">Very long workspace or invoice description that truncates cleanly at narrow widths.</p>
  </div>
</div>
```

## Links (`.sc-link`)

`.sc-link` works identically on `<a>` elements and reset `<button type="button">` elements. It reads `--sc-highlight-text`, which generated themes verify at `>= 4.5:1` contrast in both light and dark modes:

```html live label="Anchor and button links"
<div class="sc-flex sc-flex-wrap sc-flex-middle">
  <a class="sc-link" href="#class-reference">Jump to class reference</a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;
  <button class="sc-link" type="button" data-sc-toast="Link button clicked">Inline action button</button>
</div>
```
