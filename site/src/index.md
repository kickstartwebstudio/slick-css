---
layout: layouts/landing.njk
permalink: index.html
pageTitle: "Slick CSS — Lightweight plain-HTML CSS framework"
description: "A lightweight CSS framework: one class on a plain element, a finished component."
requires:
  - css
  - js
  - table
includeThemes: true
---
<section class="doc-wrap doc-hero">
  <h1>Slick CSS</h1>
  <p class="doc-lead">A lightweight CSS framework: one class on a plain element, a finished component.</p>

  <div class="sc-flex sc-flex-wrap sc-flex-middle sc-gap-small sc-margin">
    <a class="sc-button" href="{{ 'docs/introduction.html' | rel }}">Read the docs</a>
    <a class="sc-button sc-button-outline" href="{{ 'docs/installation.html' | rel }}">Installation</a>
  </div>

```html
<link rel="stylesheet" href="{{ slick.cdnBase }}/slick.min.css">
<script src="{{ slick.cdnBase }}/slick.min.js" defer></script>
```
</section>

<section class="doc-wrap doc-section" aria-labelledby="demo-heading">
  <div class="sc-flex sc-flex-between sc-flex-middle sc-flex-wrap sc-margin">
    <div>
      <h2 id="demo-heading" class="sc-margin-remove">Harbor Studio operations</h2>
      <p class="sc-text-muted sc-text-small sc-margin-remove">Live components running directly on Slick CSS ({{ slick.sizes.css.gzipKB }} CSS + {{ slick.sizes.js.gzipKB }} JS + {{ slick.sizes.table.gzipKB }} Table, gzipped).</p>
    </div>
    <div class="sc-flex sc-flex-middle sc-flex-wrap sc-gap-small">
      <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-toast="Synced" data-sc-toast-description="All 6 invoices are up to date.">Sync now</button>
      <button class="sc-button sc-button-small" type="button" data-sc-open="#demo-new-entry">New entry</button>
    </div>
  </div>

  <div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-2@s sc-child-width-1-4@l sc-margin">
    <div>
      <div class="sc-card">
        <div class="sc-card-header">
          <div class="sc-card-description">Monthly revenue</div>
          <div class="sc-card-title">$48,920</div>
          <div class="sc-card-action"><span class="sc-badge sc-badge-outline">+12.4%</span></div>
        </div>
        <div class="sc-card-content">
          <svg class="doc-spark" viewBox="0 0 120 36" fill="none" aria-hidden="true">
            <polyline points="2,30 24,25 46,27 68,16 90,18 118,6" stroke="var(--sc-chart-1)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
    <div>
      <div class="sc-card">
        <div class="sc-card-header">
          <div class="sc-card-description">Active projects</div>
          <div class="sc-card-title">19</div>
          <div class="sc-card-action"><span class="sc-badge sc-badge-secondary">3 due</span></div>
        </div>
        <div class="sc-card-content">
          <svg class="doc-spark" viewBox="0 0 120 36" fill="none" aria-hidden="true">
            <polyline points="2,24 24,22 46,19 68,21 90,13 118,10" stroke="var(--sc-chart-2)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
    <div>
      <div class="sc-card">
        <div class="sc-card-header">
          <div class="sc-card-description">On-time delivery</div>
          <div class="sc-card-title">96.2%</div>
          <div class="sc-card-action"><span class="sc-badge sc-badge-outline">+1.8%</span></div>
        </div>
        <div class="sc-card-content">
          <svg class="doc-spark" viewBox="0 0 120 36" fill="none" aria-hidden="true">
            <polyline points="2,26 24,20 46,18 68,14 90,11 118,8" stroke="var(--sc-chart-3)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
    <div>
      <div class="sc-card">
        <div class="sc-card-header">
          <div class="sc-card-description">Open invoices</div>
          <div class="sc-card-title">$9,450</div>
          <div class="sc-card-action"><span class="sc-badge sc-badge-secondary">6 rows</span></div>
        </div>
        <div class="sc-card-content">
          <svg class="doc-spark" viewBox="0 0 120 36" fill="none" aria-hidden="true">
            <polyline points="2,14 24,18 46,12 68,22 90,19 118,26" stroke="var(--sc-chart-4)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  </div>

  <div class="sc-card">
    <div class="sc-card-header">
      <div class="sc-card-title">Recent invoices</div>
      <div class="sc-card-description">Search, sort formatted amounts, paginate, or open any row menu.</div>
    </div>
    <div class="sc-card-content">
      <div class="sc-datatable" data-sc-table data-sc-page-size="4">
        <div class="sc-datatable-toolbar">
          <input class="sc-input sc-width-medium" type="search" data-sc-table-filter placeholder="Filter invoices..." aria-label="Filter invoices">
          <span class="sc-badge sc-badge-outline">Client-side sort</span>
        </div>
        <div class="sc-table-wrap">
          <table class="sc-table">
            <thead>
              <tr>
                <th aria-sort="none"><button class="sc-table-sort" type="button" data-sc-sort="text">Invoice</button></th>
                <th aria-sort="none"><button class="sc-table-sort" type="button" data-sc-sort="text">Account</button></th>
                <th aria-sort="none"><button class="sc-table-sort" type="button" data-sc-sort="number">Amount</button></th>
                <th>Status</th>
                <th class="sc-text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="sc-text-bold">INV-1041</td>
                <td>Northstar Logistics</td>
                <td>$4,200.00</td>
                <td><span class="sc-badge">Paid</span></td>
                <td class="sc-text-right">
                  <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
                    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
                    <div class="sc-dropdown-menu" role="menu">
                      <div class="sc-dropdown-label">INV-1041</div>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Invoice opened" data-sc-toast-description="Viewing INV-1041.">View details</button>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Duplicate created" data-sc-toast-description="Draft copied from INV-1041.">Duplicate</button>
                      <div class="sc-dropdown-separator" role="separator"></div>
                      <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button" data-sc-toast="Archived" data-sc-toast-variant="destructive">Archive</button>
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td class="sc-text-bold">INV-1042</td>
                <td>Bramble Bakery</td>
                <td>$1,850.50</td>
                <td><span class="sc-badge sc-badge-secondary">Pending</span></td>
                <td class="sc-text-right">
                  <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
                    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
                    <div class="sc-dropdown-menu" role="menu">
                      <div class="sc-dropdown-label">INV-1042</div>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Invoice opened" data-sc-toast-description="Viewing INV-1042.">View details</button>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Reminder sent" data-sc-toast-description="Email queued for Bramble Bakery.">Send reminder</button>
                      <div class="sc-dropdown-separator" role="separator"></div>
                      <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button" data-sc-toast="Archived" data-sc-toast-variant="destructive">Archive</button>
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td class="sc-text-bold">INV-1043</td>
                <td>Alder Studio</td>
                <td>$6,400.00</td>
                <td><span class="sc-badge">Paid</span></td>
                <td class="sc-text-right">
                  <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
                    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
                    <div class="sc-dropdown-menu" role="menu">
                      <div class="sc-dropdown-label">INV-1043</div>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Invoice opened" data-sc-toast-description="Viewing INV-1043.">View details</button>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Duplicate created">Duplicate</button>
                      <div class="sc-dropdown-separator" role="separator"></div>
                      <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button" data-sc-toast="Archived" data-sc-toast-variant="destructive">Archive</button>
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td class="sc-text-bold">INV-1044</td>
                <td>Kestrel Labs</td>
                <td>$920.00</td>
                <td><span class="sc-badge sc-badge-outline">Draft</span></td>
                <td class="sc-text-right">
                  <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
                    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
                    <div class="sc-dropdown-menu" role="menu">
                      <div class="sc-dropdown-label">INV-1044</div>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Invoice opened" data-sc-toast-description="Viewing INV-1044.">View details</button>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Duplicate created">Duplicate</button>
                      <div class="sc-dropdown-separator" role="separator"></div>
                      <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button" data-sc-toast="Archived" data-sc-toast-variant="destructive">Archive</button>
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td class="sc-text-bold">INV-1045</td>
                <td>Pinecone Press</td>
                <td>$3,125.00</td>
                <td><span class="sc-badge">Paid</span></td>
                <td class="sc-text-right">
                  <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
                    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
                    <div class="sc-dropdown-menu" role="menu">
                      <div class="sc-dropdown-label">INV-1045</div>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Invoice opened">View details</button>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Duplicate created">Duplicate</button>
                      <div class="sc-dropdown-separator" role="separator"></div>
                      <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button" data-sc-toast="Archived" data-sc-toast-variant="destructive">Archive</button>
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td class="sc-text-bold">INV-1046</td>
                <td>Solstice Marine</td>
                <td>$2,740.00</td>
                <td><span class="sc-badge sc-badge-secondary">Pending</span></td>
                <td class="sc-text-right">
                  <div class="sc-dropdown sc-dropdown-end" data-sc-dropdown>
                    <button class="sc-button sc-button-outline sc-button-small" type="button" data-sc-dropdown-toggle aria-haspopup="menu" aria-expanded="false">Actions</button>
                    <div class="sc-dropdown-menu" role="menu">
                      <div class="sc-dropdown-label">INV-1046</div>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Invoice opened">View details</button>
                      <button class="sc-dropdown-item" role="menuitem" type="button" data-sc-toast="Reminder sent">Send reminder</button>
                      <div class="sc-dropdown-separator" role="separator"></div>
                      <button class="sc-dropdown-item sc-dropdown-item-destructive" role="menuitem" type="button" data-sc-toast="Archived" data-sc-toast-variant="destructive">Archive</button>
                    </div>
                  </div>
                </td>
              </tr>
              <tr class="sc-datatable-empty" hidden>
                <td colspan="5" class="sc-text-center sc-text-muted">No invoices match your filter.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="sc-datatable-footer">
          <span class="sc-text-small sc-text-muted">6 invoices &middot; 4 per page</span>
          <nav class="sc-pagination" data-sc-table-pages aria-label="Invoice pages"></nav>
        </div>
      </div>
    </div>
  </div>

  <dialog class="sc-dialog" id="demo-new-entry" aria-labelledby="demo-dialog-title" aria-describedby="demo-dialog-desc">
    <button class="sc-dialog-close" type="button" data-sc-close aria-label="Close">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
    </button>
    <div class="sc-dialog-header">
      <h2 class="sc-dialog-title" id="demo-dialog-title">New invoice entry</h2>
      <p class="sc-dialog-description" id="demo-dialog-desc">Create a draft invoice in Harbor Studio.</p>
    </div>
    <form class="sc-field-group" method="dialog">
      <div class="sc-field">
        <label class="sc-label" for="demo-account">Account</label>
        <input class="sc-input" id="demo-account" type="text" placeholder="e.g. Linden Supply">
      </div>
      <div class="sc-field">
        <label class="sc-label" for="demo-amount">Amount (USD)</label>
        <input class="sc-input" id="demo-amount" type="number" placeholder="1250">
      </div>
      <div class="sc-field">
        <label class="sc-label" for="demo-status">Status</label>
        <select class="sc-select" id="demo-status">
          <option value="draft">Draft</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
        </select>
      </div>
    </form>
    <div class="sc-dialog-footer">
      <button class="sc-button sc-button-outline" type="button" data-sc-close>Cancel</button>
      <button class="sc-button" type="button" data-sc-close data-sc-toast="Draft created" data-sc-toast-description="Invoice entry added to Harbor Studio.">Save draft</button>
    </div>
  </dialog>
</section>

<section class="doc-wrap doc-section" aria-labelledby="facts-heading">
  <h2 id="facts-heading">Three facts</h2>
  <div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-3@m">
    <div>
      <div class="sc-card">
        <div class="sc-card-header">
          <h3 class="sc-card-title">One class, one component</h3>
          <div class="sc-card-description">Plain HTML without utility chains.</div>
        </div>
        <div class="sc-card-content">
          {% code "html" %}
<div class="sc-card">
  <div class="sc-card-content">
    <button class="sc-button">Save</button>
  </div>
</div>
          {% endcode %}
          <div class="sc-card sc-margin-small">
            <div class="sc-card-content">
              <button class="sc-button" type="button" data-sc-toast="Saved">Save</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div>
      <div class="sc-card">
        <div class="sc-card-header">
          <h3 class="sc-card-title">No build step</h3>
          <div class="sc-card-description">Two tags in plain HTML, pinned to v{{ slick.version }}.</div>
        </div>
        <div class="sc-card-content">
          {% code "html" %}
<link rel="stylesheet" href="{{ slick.cdnBase }}/slick.min.css">
<script src="{{ slick.cdnBase }}/slick.min.js" defer></script>
          {% endcode %}
          <p class="sc-text-small sc-text-muted sc-margin-small">Works in static HTML, server templates, or single-page apps with zero bundler required.</p>
        </div>
      </div>
    </div>
    <div>
      <div class="sc-card">
        <div class="sc-card-header">
          <h3 class="sc-card-title">Small</h3>
          <div class="sc-card-description">Measured directly from built dist files at build time.</div>
        </div>
        <div class="sc-card-content">
          <div class="sc-table-wrap">
            <table class="sc-table">
              <thead>
                <tr>
                  <th>File</th>
                  <th class="sc-text-right">Gzip</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>slick.min.css</code></td>
                  <td class="sc-text-right">{{ slick.sizes.css.gzipKB }}</td>
                </tr>
                <tr>
                  <td><code>slick.min.js</code></td>
                  <td class="sc-text-right">{{ slick.sizes.js.gzipKB }}</td>
                </tr>
                <tr>
                  <td><code>slick-table.min.js</code></td>
                  <td class="sc-text-right">{{ slick.sizes.table.gzipKB }}</td>
                </tr>
                <tr>
                  <td><code>slick-chart.min.js</code></td>
                  <td class="sc-text-right">{{ slick.sizes.chart.gzipKB }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="doc-wrap doc-section" aria-labelledby="theming-heading">
  <div class="sc-flex sc-flex-between sc-flex-middle sc-flex-wrap sc-margin">
    <div>
      <h2 id="theming-heading" class="sc-margin-remove">Swap brand themes without touching core CSS</h2>
      <p class="sc-text-muted sc-text-small sc-margin-remove">The exact same component markup rendered side by side under two generated <code>data-sc-theme</code> stylesheets.</p>
    </div>
    <div class="sc-flex sc-flex-middle sc-flex-wrap">
      <a class="sc-link sc-text-small" href="{{ 'docs/theming.html' | rel }}">Read theming docs</a>
      {% if slick.hasThemeBuilder %}&nbsp;&middot;&nbsp;<a class="sc-link sc-text-small" href="{{ 'theme-builder/index.html' | rel }}">Open Theme Builder</a>{% endif %}
    </div>
  </div>

  <div class="sc-grid sc-grid-small sc-child-width-1-1 sc-child-width-1-2@m">
    <div>
      <div class="doc-theme-panel" data-sc-theme="ocean">
        <div class="sc-card">
          <div class="sc-card-header">
            <h3 class="sc-card-title">Ocean theme</h3>
            <div class="sc-card-description">Primary #12274d &middot; Highlight #f97316</div>
            <div class="sc-card-action"><span class="sc-badge sc-badge-highlight">Featured</span></div>
          </div>
          <div class="sc-card-content">
            <div class="sc-flex sc-flex-wrap sc-flex-middle sc-gap-small">
              <button class="sc-button" type="button">Primary</button>
              <button class="sc-button sc-button-highlight" type="button">Highlight</button>
              <button class="sc-button sc-button-outline" type="button">Outline</button>
              <a class="sc-link sc-text-small" href="{{ 'docs/theming.html' | rel }}">Learn more</a>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div>
      <div class="doc-theme-panel" data-sc-theme="forest">
        <div class="sc-card">
          <div class="sc-card-header">
            <h3 class="sc-card-title">Forest theme</h3>
            <div class="sc-card-description">Primary #14532d &middot; Highlight #d97706</div>
            <div class="sc-card-action"><span class="sc-badge sc-badge-highlight">Featured</span></div>
          </div>
          <div class="sc-card-content">
            <div class="sc-flex sc-flex-wrap sc-flex-middle sc-gap-small">
              <button class="sc-button" type="button">Primary</button>
              <button class="sc-button sc-button-highlight" type="button">Highlight</button>
              <button class="sc-button sc-button-outline" type="button">Outline</button>
              <a class="sc-link sc-text-small" href="{{ 'docs/theming.html' | rel }}">Learn more</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
