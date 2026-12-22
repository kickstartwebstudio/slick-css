---
layout: layouts/docs.njk
title: Native select
summary: "CSS-only 36px native <select> control with custom chevron indicator, <optgroup> support, and OS menu behavior."
requires:
  - css
classes:
  - name: sc-select
    appliesTo: "<select>"
    description: "36px styled native <select> with custom SVG chevron, dark-mode option surface, disabled, and invalid states."
related:
  - title: Custom select & Combobox
    href: docs/components/listbox.html
    note: Use .sc-listbox when you need a themed popover menu or live search.
  - title: Field system
    href: docs/components/field.html
    note: Combine selects with labels and helper text.
---

## Usage

Add `.sc-select` to a native `<select>` element when you want zero-JS OS menu behavior. For a custom themed popover or searchable options, use [Custom select & Combobox]({{ 'docs/components/listbox.html' | rel }}).

```html live label="Native select with optgroup"
<div class="sc-field">
  <label class="sc-label" for="sel-tz">Timezone</label>
  <select class="sc-select" id="sel-tz" name="timezone">
    <optgroup label="Americas">
      <option value="est">America/New_York (EST)</option>
      <option value="pst">America/Los_Angeles (PST)</option>
    </optgroup>
    <optgroup label="Asia &amp; Pacific">
      <option value="wib" selected>Asia/Jakarta (WIB)</option>
      <option value="jst">Asia/Tokyo (JST)</option>
    </optgroup>
  </select>
</div>
```

## Variants and modifiers

Pair `.sc-select` with `.sc-width-medium` or `.sc-width-small` to constrain width inside toolbars.

## States

Supports `disabled` and `aria-invalid="true"` states.

```html live label="Disabled and invalid native select"
<div class="sc-field-group">
  <div class="sc-field">
    <label class="sc-label" for="sel-err">Role</label>
    <select class="sc-select" id="sel-err" aria-invalid="true" aria-describedby="sel-err-msg">
      <option value="">Select a role...</option>
      <option value="editor">Editor</option>
    </select>
    <p class="sc-field-error" id="sel-err-msg">Please choose a role.</p>
  </div>
  <div class="sc-field">
    <label class="sc-label" for="sel-dis">Region (locked)</label>
    <select class="sc-select" id="sel-dis" disabled>
      <option value="us">United States</option>
    </select>
  </div>
</div>
```

## Accessibility

- Native `<select>` provides full keyboard navigation, typeahead, and mobile picker support automatically.
- Always pair with `<label for>` and `aria-describedby` for errors.
