---
layout: layouts/docs.njk
title: Field system
summary: "Vertical and horizontal field stacks, between-aligned setting rows, fieldsets, descriptions, and error messages."
requires:
  - css
classes:
  - name: sc-field-group
    appliesTo: "<form> or <div>"
    description: "Vertical stack of fields with a 28px gap."
  - name: sc-field
    appliesTo: "<div>"
    description: "Individual field container with a 12px gap; dims .sc-label automatically when a child is :disabled."
  - name: sc-field-horizontal
    appliesTo: ".sc-field"
    description: "Arranges label and control on a horizontal wrapping row."
  - name: sc-field-between
    appliesTo: ".sc-field.sc-field-horizontal"
    description: "Pushes label+description to the left and the control to the right."
  - name: sc-field-description
    appliesTo: "<p> or <span>"
    description: "Muted helper text beneath a control or label."
  - name: sc-field-error
    appliesTo: "<p> or <span>"
    description: "Destructive-colored validation error message."
  - name: sc-fieldset
    appliesTo: "<fieldset>"
    description: "Borderless, zero-padding fieldset with a 12px vertical gap."
  - name: sc-legend
    appliesTo: "<legend>"
    description: "Styled legend heading inside .sc-fieldset."
related:
  - title: Input
    href: docs/components/input.html
    note: Text, email, password, number, date, and file inputs.
  - title: Label
    href: docs/components/label.html
    note: Accessible label pairing and automatic disabled dimming.
  - title: Switch
    href: docs/components/switch.html
    note: Combine switches with .sc-field-between for settings rows.
---

## Usage

Wrap a form in `.sc-field-group` and each control with its label and helper text in `.sc-field`. Because `.sc-field-group` manages vertical spacing via `gap: 28px`, prefer `.sc-field` children rather than `.sc-margin` (default `.sc-margin` on direct children is reset to `margin-block: 0` to prevent double-spacing).

```html live label="Vertical field stack"
<form class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="fs-name">Workspace name</label>
    <input class="sc-input" id="fs-name" type="text" placeholder="Harbor Studio">
    <p class="sc-field-description">Shown in the sidebar header and shared links.</p>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="fs-email">Billing email</label>
    <input class="sc-input" id="fs-email" type="email" placeholder="billing@example.com">
  </div>
</form>
```

## Variants and modifiers

Use `.sc-field-horizontal` for inline checkboxes/radios, `.sc-field-between` for settings rows, and `<fieldset class="sc-fieldset">` with `<legend class="sc-legend">` for grouped options.

```html live label="Horizontal, between, and fieldset"
<div class="sc-field-group">
  <fieldset class="sc-fieldset">
    <legend class="sc-legend">Notifications</legend>
    <div class="sc-field sc-field-horizontal">
      <input class="sc-checkbox" type="checkbox" id="fs-digest" checked>
      <label class="sc-label" for="fs-digest">Weekly summary</label>
    </div>
    <div class="sc-field sc-field-horizontal sc-field-between">
      <div>
        <label class="sc-label" for="fs-alerts">Instant alerts</label>
        <p class="sc-field-description">Notify immediately when an invoice is paid.</p>
      </div>
      <input class="sc-switch" type="checkbox" role="switch" id="fs-alerts" checked>
    </div>
  </fieldset>
</div>
```

## States

Pair `aria-invalid="true"` on a control with `.sc-field-error` for validation feedback. When any control inside `.sc-field` is `disabled`, `:has(:disabled)` dims its `.sc-label` automatically.

```html live label="Invalid and disabled fields"
<div class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="fs-domain">Custom domain</label>
    <input class="sc-input" id="fs-domain" type="text" value="invalid domain" aria-invalid="true" aria-describedby="fs-domain-err">
    <p class="sc-field-error" id="fs-domain-err">Enter a valid hostname without spaces.</p>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="fs-plan">Legacy plan (disabled)</label>
    <input class="sc-input" id="fs-plan" type="text" value="Starter" disabled>
  </div>
</div>
```

## Accessibility

- Link `.sc-field-error` and `.sc-field-description` to the control via `aria-describedby` so screen readers announce helper and error messages on focus.
- Group related checkboxes or radios inside `<fieldset class="sc-fieldset">` with `<legend class="sc-legend">`.
