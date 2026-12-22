---
layout: layouts/docs.njk
title: Input
summary: "36px single-line form inputs for text, email, password, number, search, date, and file uploads."
requires:
  - css
classes:
  - name: sc-input
    appliesTo: "<input>"
    description: "36px full-width input control with focus ring, file selector styling, disabled, and invalid states."
related:
  - title: Input group
    href: docs/components/input-group.html
    note: Attach leading or trailing text addons to an input.
  - title: Field system
    href: docs/components/field.html
    note: Wrap inputs with labels, descriptions, and error messages.
---

## Usage

Add `.sc-input` to any standard `<input>` element. Pair it with `<label class="sc-label" for="...">`.

```html live label="Standard text input"
<div class="sc-field">
  <label class="sc-label" for="in-title">Project title</label>
  <input class="sc-input" id="in-title" type="text" placeholder="Q4 Launch Plan">
</div>
```

## Variants and modifiers

`.sc-input` adapts automatically to `email`, `password`, `number`, `search`, `date`, and `file` input types, including styling `::file-selector-button`. Combine with `.sc-width-medium` or `.sc-width-small` when a full-width input is not needed.

```html live label="Input types"
<div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-2@s">
  <div class="sc-field">
    <label class="sc-label" for="in-email">Email</label>
    <input class="sc-input" id="in-email" type="email" placeholder="alex@example.com">
  </div>
  <div class="sc-field">
    <label class="sc-label" for="in-date">Due date</label>
    <input class="sc-input" id="in-date" type="date">
  </div>
  <div class="sc-field">
    <label class="sc-label" for="in-search">Search</label>
    <input class="sc-input" id="in-search" type="search" placeholder="Filter records...">
  </div>
  <div class="sc-field">
    <label class="sc-label" for="in-file">Attachment</label>
    <input class="sc-input" id="in-file" type="file">
  </div>
</div>
```

## States

`.sc-input` styles `readonly`, `disabled`, and `aria-invalid="true"` states out of the box.

```html live label="Readonly, disabled, and invalid"
<div class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="in-ro">Readonly API prefix</label>
    <input class="sc-input" id="in-ro" type="text" value="pk_live_sample_01" readonly>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="in-dis">Disabled</label>
    <input class="sc-input" id="in-dis" type="text" value="Locked value" disabled>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="in-err">Invalid input</label>
    <input class="sc-input" id="in-err" type="email" value="not-an-email" aria-invalid="true" aria-describedby="in-err-msg">
    <p class="sc-field-error" id="in-err-msg">Please enter a valid email address.</p>
  </div>
</div>
```

## Accessibility

- Always pair every `.sc-input` with a `<label for>` (or `aria-label` in compact toolbars).
- Set `aria-invalid="true"` and `aria-describedby` pointing to `.sc-field-error` when validation fails.
