---
layout: layouts/docs.njk
title: Input group
summary: "36px composite input container combining leading or trailing text addons with a flex-filling input."
requires:
  - css
classes:
  - name: sc-input-group
    appliesTo: "<div>"
    description: "36px flex container that forwards focus-within, :has([aria-invalid='true']), and :has(:disabled) states."
  - name: sc-input-group-addon
    appliesTo: "<span>"
    description: "Muted leading or trailing prefix/suffix cell inside .sc-input-group."
  - name: sc-input-group-input
    appliesTo: "<input>"
    description: "Borderless flex-1 input inside .sc-input-group."
related:
  - title: Input
    href: docs/components/input.html
    note: Standalone single-line inputs without addons.
  - title: Field system
    href: docs/components/field.html
    note: Add labels, descriptions, and error messages.
---

## Usage

Wrap `.sc-input-group-addon` and `.sc-input-group-input` inside `.sc-input-group`.

```html live label="Leading and trailing addons"
<div class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="ig-url">Permalink</label>
    <div class="sc-input-group">
      <span class="sc-input-group-addon">https://</span>
      <input class="sc-input-group-input" id="ig-url" type="text" placeholder="example.com">
    </div>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="ig-amt">Budget</label>
    <div class="sc-input-group">
      <span class="sc-input-group-addon">$</span>
      <input class="sc-input-group-input" id="ig-amt" type="number" placeholder="2500">
      <span class="sc-input-group-addon">USD</span>
    </div>
  </div>
</div>
```

## Variants and modifiers

Place `.sc-input-group-addon` before, after, or on both sides of `.sc-input-group-input`. `:first-child` and `:last-child` automatically apply the inner divider border.

## States

`.sc-input-group` uses `:focus-within`, `:has([aria-invalid="true"])`, and `:has(:disabled)` so the outer container reflects focus, error, and disabled states uniformly.

```html live label="Invalid and disabled input groups"
<div class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="ig-bad">Subdomain</label>
    <div class="sc-input-group">
      <input class="sc-input-group-input" id="ig-bad" type="text" value="bad slug" aria-invalid="true" aria-describedby="ig-bad-err">
      <span class="sc-input-group-addon">.example.com</span>
    </div>
    <p class="sc-field-error" id="ig-bad-err">Subdomains cannot contain spaces.</p>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="ig-dis">Locked handle</label>
    <div class="sc-input-group">
      <span class="sc-input-group-addon">@</span>
      <input class="sc-input-group-input" id="ig-dis" type="text" value="harbor" disabled>
    </div>
  </div>
</div>
```

## Accessibility

- Associate the `<label for>` directly with the inner `.sc-input-group-input` ID.
- Avoid putting interactive elements inside `.sc-input-group-addon`; use `.sc-flex` with `.sc-input` and `.sc-button` when an actionable button is needed beside an input.
