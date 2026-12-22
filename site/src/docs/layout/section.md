---
layout: layouts/docs.njk
title: Section
summary: "Vertical section bands with responsive block padding and an optional muted surface modifier."
requires:
  - css
classes:
  - name: sc-section
    appliesTo: "<section> or <div>"
    description: "Vertical block padding (40px mobile, 70px at >= 960px)."
  - name: sc-section-small
    appliesTo: ".sc-section"
    description: "Compact 24px vertical block padding."
  - name: sc-section-large
    appliesTo: ".sc-section"
    description: "Spacious vertical block padding (70px mobile, 100px at >= 960px)."
  - name: sc-section-muted
    appliesTo: ".sc-section"
    description: "Applies background-color: var(--sc-muted) for alternating content bands."
related:
  - title: Container
    href: docs/layout/container.html
    note: Nest .sc-container inside .sc-section for full-bleed backgrounds with centered content.
  - title: Margin
    href: docs/layout/margin.html
    note: Control vertical spacing between elements inside a section.
---

## Usage

Use `.sc-section` for full-bleed page bands, typically wrapping a `.sc-container`:

```html live label="Default and muted sections"
<section class="sc-section sc-section-small">
  <div class="sc-container">
    <p class="sc-margin-remove">Default background section (.sc-section-small).</p>
  </div>
</section>
<section class="sc-section sc-section-small sc-section-muted">
  <div class="sc-container">
    <p class="sc-margin-remove">Muted background band (.sc-section-muted).</p>
  </div>
</section>
```

## Variants and modifiers

Combine `.sc-section` with `.sc-section-small` (`24px`), `.sc-section-large` (`70px` / `100px` at `@m`), and `.sc-section-muted`. `.sc-section-muted` reads `--sc-muted` so it adapts automatically in `.sc-dark` and generated themes.
