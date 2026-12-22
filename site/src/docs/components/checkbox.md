---
layout: layouts/docs.njk
title: Checkbox
summary: "Pure-CSS 16px checkbox supporting unchecked, checked, indeterminate, disabled, and invalid states."
requires:
  - css
classes:
  - name: sc-checkbox
    appliesTo: '<input type="checkbox">'
    description: "16x16px custom-drawn checkbox with animated checkmark, :indeterminate bar, focus ring, and error styling."
related:
  - title: Radio
    href: docs/components/radio.html
    note: Mutually exclusive choices inside a fieldset.
  - title: Switch
    href: docs/components/switch.html
    note: Binary toggle switch for immediate settings.
---

## Usage

Apply `.sc-checkbox` to `<input type="checkbox">` inside `.sc-field.sc-field-horizontal`.

```html live label="Checkbox with label"
<div class="sc-field sc-field-horizontal">
  <input class="sc-checkbox" type="checkbox" id="cb-pub" checked>
  <label class="sc-label" for="cb-pub">Publish immediately</label>
</div>
```

## Variants and modifiers

`.sc-checkbox` adapts automatically inside `<th>` and `<td>` cells (`display: block`) for [Data table]({{ 'docs/components/datatable.html' | rel }}) row selection, including the `:indeterminate` partial-selection bar.

## States

Supports unchecked, `checked`, `disabled`, and `aria-invalid="true"`.

```html live label="Checkbox states"
<div class="sc-field-group">
  <div class="sc-field sc-field-horizontal">
    <input class="sc-checkbox" type="checkbox" id="cb-u">
    <label class="sc-label" for="cb-u">Unchecked</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-checkbox" type="checkbox" id="cb-c" checked>
    <label class="sc-label" for="cb-c">Checked</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-checkbox" type="checkbox" id="cb-d" disabled checked>
    <label class="sc-label" for="cb-d">Disabled checked</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-checkbox" type="checkbox" id="cb-e" aria-invalid="true">
    <label class="sc-label" for="cb-e">Invalid (required terms)</label>
  </div>
</div>
```

## Accessibility

- Always pair `<input class="sc-checkbox">` with `<label class="sc-label" for="...">` so clicking the label toggles the control.
- Space toggles the checked state; Tab moves between checkboxes.
