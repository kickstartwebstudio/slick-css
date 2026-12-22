---
layout: layouts/docs.njk
title: Label
summary: "Accessible form label with automatic dimmed styling when its paired control inside .sc-field is disabled."
requires:
  - css
classes:
  - name: sc-label
    appliesTo: "<label> or <span>"
    description: "14px medium-weight form label; dims automatically to 0.5 opacity when .sc-field:has(:disabled)."
related:
  - title: Field system
    href: docs/components/field.html
    note: Containers that wire labels, descriptions, and errors together.
  - title: Input
    href: docs/components/input.html
    note: Standard text inputs paired with .sc-label.
---

## Usage

Use `<label class="sc-label" for="...">` paired with any Slick form control.

```html live label="Paired label and required hint"
<div class="sc-field">
  <label class="sc-label" for="lbl-name">Full name <span class="sc-text-muted sc-text-small">(required)</span></label>
  <input class="sc-input" id="lbl-name" type="text" required placeholder="Jordan Lee">
</div>
```

## Variants and modifiers

`.sc-label` uses `display: flex; align-items: center; gap: 8px;`, so inline badges or subtle required hints align cleanly alongside the label text.

## States

When a control inside `.sc-field` has `disabled`, `.sc-field:has(:disabled) .sc-label` automatically dims the label to `opacity: 0.5`.

```html live label="Automatic disabled label dimming"
<div class="sc-field">
  <label class="sc-label" for="lbl-dis">Account ID</label>
  <input class="sc-input" id="lbl-dis" type="text" value="acct_1041" disabled>
</div>
```

## Accessibility

- For native inputs, `<select>`, and `<textarea>`, always use `<label for="control-id">`.
- For [Custom select & Combobox]({{ 'docs/components/listbox.html' | rel }}), give `<label class="sc-label" id="lbl-id">` an `id` and connect both `.sc-listbox-trigger` and `.sc-listbox-menu` with `aria-labelledby`.
