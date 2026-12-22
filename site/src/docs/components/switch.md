---
layout: layouts/docs.njk
title: Switch
summary: "Pure-CSS pill toggle switch built on native <input type='checkbox' role='switch'>."
requires:
  - css
classes:
  - name: sc-switch
    appliesTo: '<input type="checkbox" role="switch">'
    description: "Pill toggle switch with sliding thumb, focus ring, disabled, and invalid states."
related:
  - title: Checkbox
    href: docs/components/checkbox.html
    note: Standard checkboxes for form consent and table selection.
  - title: Field system
    href: docs/components/field.html
    note: Pair switches with .sc-field-between for settings rows.
---

## Usage

Add `.sc-switch` and `role="switch"` to a native `<input type="checkbox">`.

```html live label="Settings row with switch"
<div class="sc-field sc-field-horizontal sc-field-between">
  <div>
    <label class="sc-label" for="sw-comments">Allow comments</label>
    <p class="sc-field-description">Readers can post replies below published articles.</p>
  </div>
  <input class="sc-switch" type="checkbox" role="switch" id="sw-comments" checked>
</div>
```

## Variants and modifiers

Compose `.sc-switch` with `.sc-field.sc-field-horizontal` for compact toggles or `.sc-field.sc-field-horizontal.sc-field-between` for settings panels.

## States

Supports off, on (`checked`), `disabled`, and `aria-invalid="true"`.

```html live label="Switch states"
<div class="sc-field-group">
  <div class="sc-field sc-field-horizontal">
    <input class="sc-switch" type="checkbox" role="switch" id="sw-off">
    <label class="sc-label" for="sw-off">Off</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-switch" type="checkbox" role="switch" id="sw-on" checked>
    <label class="sc-label" for="sw-on">On</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-switch" type="checkbox" role="switch" id="sw-dis" disabled checked>
    <label class="sc-label" for="sw-dis">Disabled</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-switch" type="checkbox" role="switch" id="sw-err" aria-invalid="true">
    <label class="sc-label" for="sw-err">Invalid</label>
  </div>
</div>
```

## Accessibility

- Always include `role="switch"` on `<input type="checkbox" class="sc-switch">` so assistive technology announces "on/off" instead of "checked/unchecked".
- Space toggles the switch state.
