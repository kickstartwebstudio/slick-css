---
layout: layouts/docs.njk
title: Button
summary: "Single-class buttons and anchor links with semantic variants, highlight accent, sizes, icon-only mode, and disabled/invalid states."
requires:
  - css
includeThemes: true
classes:
  - name: sc-button
    appliesTo: "<button> or <a>"
    description: "Base 36px primary button with focus ring and active press feedback."
  - name: sc-button-primary
    appliesTo: "<button.sc-button> or <a.sc-button>"
    description: "Explicit primary variant alias matching .sc-button."
  - name: sc-button-highlight
    appliesTo: "<button.sc-button> or <a.sc-button>"
    description: "Brand accent button using --sc-highlight and --sc-highlight-foreground."
  - name: sc-button-secondary
    appliesTo: "<button.sc-button> or <a.sc-button>"
    description: "Muted secondary action button."
  - name: sc-button-destructive
    appliesTo: "<button.sc-button> or <a.sc-button>"
    description: "Destructive action button using --sc-destructive."
  - name: sc-button-outline
    appliesTo: "<button.sc-button> or <a.sc-button>"
    description: "Bordered button on the page background surface."
  - name: sc-button-ghost
    appliesTo: "<button.sc-button> or <a.sc-button>"
    description: "Transparent button that reveals --sc-accent on hover."
  - name: sc-button-link
    appliesTo: "<button.sc-button> or <a.sc-button>"
    description: "Text button styled like an inline link with underline on hover."
  - name: sc-button-small
    appliesTo: ".sc-button"
    description: "Compact 32px height modifier."
  - name: sc-button-large
    appliesTo: ".sc-button"
    description: "Prominent 40px height modifier."
  - name: sc-button-icon
    appliesTo: ".sc-button"
    description: "Square 36x36px icon button (32x32 with -small, 40x40 with -large)."
related:
  - title: Field system
    href: docs/components/field.html
    note: Pair buttons with form fields and actions.
  - title: Dropdown menu
    href: docs/components/dropdown.html
    note: Use buttons as dropdown menu triggers.
---

## Usage

Add `.sc-button` to a `<button>` or `<a>` element. Any direct child `<svg>` is automatically sized to `16x16`.

```html live label="Basic button and anchor"
<div class="sc-flex sc-flex-wrap sc-flex-middle">
  <button class="sc-button" type="button">Save changes</button>&nbsp;&nbsp;
  <a class="sc-button sc-button-outline" href="#class-reference">Class reference</a>
</div>
```

## Variants and modifiers

Combine `.sc-button` with a semantic variant, a size modifier, or `.sc-button-icon`. In the themed panel below, `.sc-button-highlight` picks up `--sc-highlight` from `data-sc-theme="ocean"`.

```html live label="Button variants"
<div class="sc-flex sc-flex-wrap sc-flex-middle sc-margin-small">
  <button class="sc-button sc-button-primary" type="button">Primary</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-secondary" type="button">Secondary</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-outline" type="button">Outline</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-ghost" type="button">Ghost</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-destructive" type="button">Delete</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-link" type="button">Link</button>
</div>
<div class="doc-theme-panel" data-sc-theme="ocean">
  <div class="sc-flex sc-flex-wrap sc-flex-middle">
    <button class="sc-button" type="button">Themed primary</button>&nbsp;&nbsp;
    <button class="sc-button sc-button-highlight" type="button">Highlight</button>
  </div>
</div>
```

```html live label="Button sizes and icon-only"
<div class="sc-flex sc-flex-wrap sc-flex-middle">
  <button class="sc-button sc-button-small" type="button">Small (32px)</button>&nbsp;&nbsp;
  <button class="sc-button" type="button">Default (36px)</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-large" type="button">Large (40px)</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-outline sc-button-icon" type="button" aria-label="Add item">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
  </button>&nbsp;&nbsp;
  <button class="sc-button sc-button-outline sc-button-icon sc-button-small" type="button" aria-label="Settings">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"/></svg>
  </button>
</div>
```

## States

Native `disabled` reduces opacity to `0.5` and blocks pointer events; `aria-invalid="true"` highlights the border and ring with `--sc-destructive`.

```html live label="Disabled and invalid states"
<div class="sc-flex sc-flex-wrap sc-flex-middle">
  <button class="sc-button" type="button" disabled>Disabled</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-outline" type="button" disabled>Disabled outline</button>&nbsp;&nbsp;
  <button class="sc-button sc-button-outline" type="button" aria-invalid="true">Invalid action</button>
</div>
```

## Accessibility

- Always supply `type="button"` for non-submit buttons inside forms so pressing Enter does not trigger unintended submissions.
- Icon-only buttons (`.sc-button-icon`) must include `aria-label` (or visually hidden text) and set `aria-hidden="true"` on decorative `<svg>` icons.
- Keyboard focus is shown automatically via `:focus-visible` with `--sc-ring`.
