---
layout: layouts/docs.njk
title: Textarea
summary: "Multi-line text input with auto-sizing support, vertical resize handle, and disabled/invalid states."
requires:
  - css
classes:
  - name: sc-textarea
    appliesTo: "<textarea>"
    description: "Multi-line text control (min-height 64px) with field-sizing: content, focus ring, disabled, and invalid styling."
related:
  - title: Input
    href: docs/components/input.html
    note: Single-line text inputs.
  - title: Field system
    href: docs/components/field.html
    note: Pair textareas with labels and validation errors.
---

## Usage

Add `.sc-textarea` to a `<textarea>` element.

```html live label="Default textarea"
<div class="sc-field">
  <label class="sc-label" for="ta-notes">Release notes</label>
  <textarea class="sc-textarea" id="ta-notes" rows="3" placeholder="Summarize what changed in this release..."></textarea>
</div>
```

## Variants and modifiers

Control initial height with the standard HTML `rows` attribute. `.sc-textarea` sets `field-sizing: content` and `resize: vertical` so supporting browsers grow smoothly as users type.

## States

Supports `disabled`, `readonly`, and `aria-invalid="true"` with `.sc-field-error`.

```html live label="Invalid and disabled textarea"
<div class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="ta-err">Summary</label>
    <textarea class="sc-textarea" id="ta-err" rows="2" aria-invalid="true" aria-describedby="ta-err-msg">Too short</textarea>
    <p class="sc-field-error" id="ta-err-msg">Please write at least 20 characters.</p>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="ta-dis">Archived comment</label>
    <textarea class="sc-textarea" id="ta-dis" rows="2" disabled>Comments are locked for this entry.</textarea>
  </div>
</div>
```

## Accessibility

- Always pair `<textarea class="sc-textarea">` with a `<label for>` and link `.sc-field-error` with `aria-describedby`.
