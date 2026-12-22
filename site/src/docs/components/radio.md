---
layout: layouts/docs.njk
title: Radio
summary: "Pure-CSS 16px circular radio button styled on native <input type='radio'> inside a fieldset."
requires:
  - css
classes:
  - name: sc-radio
    appliesTo: '<input type="radio">'
    description: "16x16px circular radio input with inner indicator dot, focus ring, disabled, and invalid states."
related:
  - title: Checkbox
    href: docs/components/checkbox.html
    note: Multi-select boolean checkboxes.
  - title: Field system
    href: docs/components/field.html
    note: Group radio buttons with .sc-fieldset and .sc-legend.
---

## Usage

Group related `<input class="sc-radio" type="radio">` controls with a shared `name` inside `<fieldset class="sc-fieldset">`.

```html live label="Radio group"
<fieldset class="sc-fieldset">
  <legend class="sc-legend">Visibility</legend>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-radio" type="radio" name="vis-demo" id="rad-pub" value="public" checked>
    <label class="sc-label" for="rad-pub">Public</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-radio" type="radio" name="vis-demo" id="rad-priv" value="private">
    <label class="sc-label" for="rad-priv">Private</label>
  </div>
</fieldset>
```

## Variants and modifiers

Use `.sc-field.sc-field-horizontal` for each option row, or combine with `.sc-flex` to lay options out side by side.

## States

Supports `checked`, unchecked, `disabled`, and `aria-invalid="true"`.

```html live label="Radio states"
<fieldset class="sc-fieldset">
  <legend class="sc-legend">Billing cycle</legend>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-radio" type="radio" name="bill-demo" id="rad-mo" value="monthly" checked>
    <label class="sc-label" for="rad-mo">Monthly</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-radio" type="radio" name="bill-demo" id="rad-ent" value="enterprise" disabled>
    <label class="sc-label" for="rad-ent">Enterprise (contact sales)</label>
  </div>
  <div class="sc-field sc-field-horizontal">
    <input class="sc-radio" type="radio" name="bill-err" id="rad-err" value="none" aria-invalid="true">
    <label class="sc-label" for="rad-err">Invalid selection</label>
  </div>
</fieldset>
```

## Accessibility

- Arrow keys (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) move selection within a named radio group; `Tab` moves to the next group.
- Always wrap radio groups in `<fieldset class="sc-fieldset">` with `<legend class="sc-legend">`.
