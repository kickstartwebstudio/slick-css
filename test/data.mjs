import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import * as playwright from "playwright";

const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = playwright[browserName];
if (!browserType) throw new Error(`Unknown PLAYWRIGHT_BROWSER: ${browserName}`);

const budgets = JSON.parse(readFileSync(resolve("test/budgets.json"), "utf8"));
const MAX_CSS_GZIP = budgets.css;
const MAX_JS_GZIP = budgets.js;
const MAX_TABLE_GZIP = budgets.table;
const MAX_CHART_GZIP = budgets.chart;

// 14. Budgets
const cssGzip = gzipSync(readFileSync(resolve("dist/slick.min.css"))).length;
const jsGzip = gzipSync(readFileSync(resolve("dist/slick.min.js"))).length;
const tableGzip = gzipSync(readFileSync(resolve("dist/slick-table.min.js"))).length;
const chartGzip = gzipSync(readFileSync(resolve("dist/slick-chart.min.js"))).length;

assert.ok(cssGzip <= MAX_CSS_GZIP, `CSS gzip ${cssGzip} B exceeds ${MAX_CSS_GZIP} B`);
assert.ok(jsGzip <= MAX_JS_GZIP, `JS gzip ${jsGzip} B exceeds ${MAX_JS_GZIP} B`);
assert.ok(tableGzip <= MAX_TABLE_GZIP, `Table gzip ${tableGzip} B exceeds ${MAX_TABLE_GZIP} B`);
assert.ok(chartGzip <= MAX_CHART_GZIP, `Chart gzip ${chartGzip} B exceeds ${MAX_CHART_GZIP} B`);
console.log(
  `PASS phase-4 budgets: CSS ${cssGzip} B (/${MAX_CSS_GZIP}), JS ${jsGzip} B (/${MAX_JS_GZIP}), table ${tableGzip} B (/${MAX_TABLE_GZIP}), chart ${chartGzip} B (/${MAX_CHART_GZIP})`
);

mkdirSync(resolve("test/screenshots"), { recursive: true });

const browser = await browserType.launch();
const dataUrl = pathToFileURL(resolve("test/data.html")).href;

async function resolveTokenColor(page, tokenName) {
  return page.evaluate((name) => {
    const probe = document.createElement("div");
    probe.style.color = `var(${name})`;
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, tokenName);
}

try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto(dataUrl, { waitUntil: "load" });

  // Wait for charts to finish initial animation
  await page.waitForFunction(() => {
    const bar = window.Chart && window.Chart.getChart("chart-bar");
    const line = window.Chart && window.Chart.getChart("chart-line");
    if (!bar || !line) return false;
    const el = bar.getDatasetMeta(0)?.data?.[0];
    return el && el.height > 100;
  });
  await page.screenshot({ path: resolve("test/screenshots/data-light-1200.png"), fullPage: true });

  // 1. Data table render
  const initialTable = await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll("#customers tbody tr:not(.sc-datatable-empty):not([hidden])"));
    const pages = Array.from(document.querySelectorAll("#customers [data-sc-table-pages] button")).map((b) => ({
      text: b.textContent.trim(),
      current: b.getAttribute("aria-current"),
      disabled: b.disabled,
    }));
    const count = document.querySelector("#customers [data-sc-table-count]").textContent.trim();
    return { visibleCount: rows.length, pages, count };
  });
  assert.equal(initialTable.visibleCount, 5, "5 rows visible on page 1");
  assert.deepEqual(
    initialTable.pages.map((p) => p.text),
    ["Previous", "1", "2", "3", "Next"],
    "Pagination buttons"
  );
  assert.equal(initialTable.pages[0].disabled, true, "Previous disabled on page 1");
  assert.equal(initialTable.pages[1].current, "page", "Page 1 is aria-current");
  assert.equal(initialTable.count, "0 of 12 row(s) selected.", "Initial count text");

  // Checkbox vertical alignment within ±1px of neighboring cell text center
  const alignCheck = await page.evaluate(() => {
    function textCenterY(el) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.textContent.trim()) {
          const range = document.createRange();
          range.selectNodeContents(node);
          const rect = range.getBoundingClientRect();
          return rect.top + rect.height / 2;
        }
      }
      return NaN;
    }
    const headerCb = document.querySelector("#customers thead input[data-sc-table-select-all]").getBoundingClientRect();
    const headerTextY = textCenterY(document.querySelector("#customers thead th:nth-child(2)"));
    const rowCb = document.querySelector("#customers tbody tr:not(.sc-datatable-empty):not([hidden]) input[data-sc-table-select]").getBoundingClientRect();
    const rowTextY = textCenterY(document.querySelector("#customers tbody tr:not(.sc-datatable-empty):not([hidden]) td:nth-child(2)"));
    return {
      headerDiff: Math.abs(headerCb.top + headerCb.height / 2 - headerTextY),
      rowDiff: Math.abs(rowCb.top + rowCb.height / 2 - rowTextY),
    };
  });
  assert.ok(alignCheck.headerDiff <= 1, `Header checkbox vertical alignment diff ${alignCheck.headerDiff}px > 1px`);
  assert.ok(alignCheck.rowDiff <= 1, `Row checkbox vertical alignment diff ${alignCheck.rowDiff}px > 1px`);
  console.log("PASS 1. Data table render & checkbox alignment");

  // 2. Paging
  await page.click('#customers [data-sc-table-pages] button:has-text("Next")');
  const page2Names = await page.evaluate(() =>
    Array.from(document.querySelectorAll("#customers tbody tr:not(.sc-datatable-empty):not([hidden])")).map(
      (r) => r.cells[1].textContent.trim()
    )
  );
  assert.equal(page2Names.length, 5, "Page 2 has 5 rows");
  assert.equal(page2Names[0], "Noah Brown", "Page 2 starts with row 6 (Noah Brown)");

  await page.click('#customers [data-sc-table-pages] button:has-text("3")');
  const page3Info = await page.evaluate(() => {
    const rows = document.querySelectorAll("#customers tbody tr:not(.sc-datatable-empty):not([hidden])");
    const nextBtn = Array.from(document.querySelectorAll("#customers [data-sc-table-pages] button")).pop();
    return { count: rows.length, nextDisabled: nextBtn.disabled };
  });
  assert.equal(page3Info.count, 2, "Page 3 has 2 rows");
  assert.equal(page3Info.nextDisabled, true, "Next disabled on page 3");
  await page.click('#customers [data-sc-table-pages] button:has-text("1")');
  console.log("PASS 2. Paging");

  // 3. Sort
  const firstVisibleName = () =>
    page.evaluate(
      () =>
        document
          .querySelector("#customers tbody tr:not(.sc-datatable-empty):not([hidden])")
          .cells[1].textContent.trim()
    );
  const activeSortCount = () =>
    page.evaluate(
      () =>
        Array.from(document.querySelectorAll("#customers thead th[aria-sort]")).filter(
          (th) => th.getAttribute("aria-sort") !== "none"
        ).length
    );

  await page.click('#customers button[data-sc-sort]:has-text("Name")');
  assert.equal(
    await page.evaluate(() => document.querySelector('#customers button[data-sc-sort]').closest("th").getAttribute("aria-sort")),
    "ascending"
  );
  assert.equal(await firstVisibleName(), "Ava Johnson", "Name asc -> Ava Johnson");
  assert.equal(await activeSortCount(), 1, "Only one active sort column");

  await page.screenshot({ path: resolve("test/screenshots/data-table-sorted.png"), fullPage: true });

  await page.click('#customers button[data-sc-sort]:has-text("Name")');
  assert.equal(await firstVisibleName(), "William Kim", "Name desc -> William Kim");

  await page.click('#customers button[data-sc-sort]:has-text("Name")');
  assert.equal(await firstVisibleName(), "Olivia Martin", "Name none -> Olivia Martin");
  assert.equal(await activeSortCount(), 0, "Zero active sort columns when reset");

  await page.click('#customers button[data-sc-sort]:has-text("Spend")');
  assert.equal(await firstVisibleName(), "Ethan Moore", "Spend asc -> Ethan Moore ($3.50)");
  await page.click('#customers button[data-sc-sort]:has-text("Spend")');
  assert.equal(await firstVisibleName(), "Sofia Davis", "Spend desc -> Sofia Davis ($2,400.00)");

  await page.click('#customers button[data-sc-sort]:has-text("Joined")');
  assert.equal(await firstVisibleName(), "Liam Garcia", "Joined asc -> Liam Garcia (2021-12-12)");
  assert.equal(await activeSortCount(), 1, "Only Joined sorted");
  // Reset sort
  await page.click('#customers button[data-sc-sort]:has-text("Joined")');
  await page.click('#customers button[data-sc-sort]:has-text("Joined")');
  console.log("PASS 3. Sort");

  // 4. Filter
  await page.evaluate(() => {
    window.__tableEvents = [];
    document.getElementById("customers").addEventListener("sc-table-change", (e) => {
      window.__tableEvents.push(e.detail.filter);
    });
  });

  await page.fill("#customers input[data-sc-table-filter]", "an");
  await page.waitForFunction(() => window.__tableEvents.includes("an"));
  const filterAn = await page.evaluate(() => {
    const rows = Array.from(document.querySelectorAll("#customers tbody tr:not(.sc-datatable-empty):not([hidden])"));
    const page1Active = document.querySelector('#customers [data-sc-table-pages] button[aria-current="page"]');
    return {
      visibleCount: rows.length,
      allMatch: rows.every((r) => r.textContent.toLowerCase().includes("an")),
      page1Active: !page1Active || page1Active.textContent.trim() === "1",
    };
  });
  assert.ok(filterAn.visibleCount > 0 && filterAn.allMatch, "Filter 'an' shows matching rows");
  assert.equal(filterAn.page1Active, true, "Filter resets to page 1");

  await page.fill("#customers input[data-sc-table-filter]", "zzz");
  await page.waitForFunction(() => window.__tableEvents.includes("zzz"));
  const filterZzz = await page.evaluate(() => ({
    emptyHidden: document.querySelector("#customers tr.sc-datatable-empty").hidden,
    pagesHtml: document.querySelector("#customers [data-sc-table-pages]").innerHTML.trim(),
  }));
  assert.equal(filterZzz.emptyHidden, false, "Empty row visible for 'zzz'");
  assert.equal(filterZzz.pagesHtml, "", "Pagination emptied when 0 rows");

  await page.fill("#customers input[data-sc-table-filter]", "");
  await page.waitForFunction(
    () => document.querySelectorAll("#customers tbody tr:not(.sc-datatable-empty):not([hidden])").length === 5
  );
  console.log("PASS 4. Filter");

  // 5. Selection
  const firstTwoCbs = page.locator("#customers tbody tr:not(.sc-datatable-empty):not([hidden]) input[data-sc-table-select]");
  await firstTwoCbs.nth(0).check();
  await firstTwoCbs.nth(1).check();

  const sel2 = await page.evaluate(() => {
    const visible = Array.from(document.querySelectorAll("#customers tbody tr:not(.sc-datatable-empty):not([hidden])"));
    const allCb = document.querySelector("#customers input[data-sc-table-select-all]");
    return {
      count: document.querySelector("#customers [data-sc-table-count]").textContent.trim(),
      row0Sel: visible[0].getAttribute("aria-selected"),
      row1Sel: visible[1].getAttribute("aria-selected"),
      indeterminate: allCb.indeterminate,
    };
  });
  assert.equal(sel2.count, "2 of 12 row(s) selected.");
  assert.equal(sel2.row0Sel, "true");
  assert.equal(sel2.row1Sel, "true");
  assert.equal(sel2.indeterminate, true, "Header checkbox indeterminate");

  await page.click("#customers input[data-sc-table-select-all]");
  const sel5 = await page.evaluate(() => ({
    count: document.querySelector("#customers [data-sc-table-count]").textContent.trim(),
    indeterminate: document.querySelector("#customers input[data-sc-table-select-all]").indeterminate,
    checked: document.querySelector("#customers input[data-sc-table-select-all]").checked,
  }));
  assert.equal(sel5.count, "5 of 12 row(s) selected.");
  assert.equal(sel5.indeterminate, false);
  assert.equal(sel5.checked, true);

  // Page 2: selection persists, header unchecked
  await page.click('#customers [data-sc-table-pages] button:has-text("2")');
  const selP2 = await page.evaluate(() => ({
    count: document.querySelector("#customers [data-sc-table-count]").textContent.trim(),
    checked: document.querySelector("#customers input[data-sc-table-select-all]").checked,
  }));
  assert.equal(selP2.count, "5 of 12 row(s) selected.");
  assert.equal(selP2.checked, false);

  // Sorting does not lose selection
  await page.click('#customers button[data-sc-sort]:has-text("Name")');
  assert.equal(
    await page.evaluate(() => document.querySelector("#customers [data-sc-table-count]").textContent.trim()),
    "5 of 12 row(s) selected."
  );

  // Filtering to Ava drops other rows from selection
  await page.fill("#customers input[data-sc-table-filter]", "Ava");
  await page.waitForFunction(
    () => document.querySelector("#customers [data-sc-table-count]").textContent.trim() === "0 of 1 row(s) selected."
  );
  // Clear filter & sort
  await page.fill("#customers input[data-sc-table-filter]", "");
  await page.waitForFunction(
    () => document.querySelectorAll("#customers tbody tr:not(.sc-datatable-empty):not([hidden])").length === 5
  );
  await page.click('#customers button[data-sc-sort]:has-text("Name")');
  await page.click('#customers button[data-sc-sort]:has-text("Name")');
  console.log("PASS 5. Selection");

  // 6 & 7. Select & Select a11y
  await page.evaluate(() => {
    window.__countryChanges = 0;
    document.querySelector('[data-sc-select] input[name="country"]').addEventListener("change", () => {
      window.__countryChanges += 1;
    });
  });

  await page.click("#country-btn");
  await page.waitForFunction(() => {
    const root = document.querySelector("[data-sc-select]");
    const menu = root.querySelector(".sc-listbox-menu");
    return root.getAttribute("data-state") === "open" && getComputedStyle(menu).opacity === "1";
  });

  await page.screenshot({ path: resolve("test/screenshots/data-select-open.png"), fullPage: true });

  const selectOpenInfo = await page.evaluate(() => {
    const root = document.querySelector("[data-sc-select]");
    const btn = document.getElementById("country-btn");
    const menu = root.querySelector(".sc-listbox-menu");
    return {
      expanded: btn.getAttribute("aria-expanded"),
      haspopup: btn.getAttribute("aria-haspopup"),
      role: menu.getAttribute("role"),
      hasActive: Boolean(root.querySelector("[data-active]")),
    };
  });
  assert.equal(selectOpenInfo.expanded, "true");
  assert.equal(selectOpenInfo.haspopup, "listbox");
  assert.equal(selectOpenInfo.role, "listbox");
  assert.equal(selectOpenInfo.hasActive, true);

  // ArrowDown x2 + Enter -> Singapore
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");

  const afterSg = await page.evaluate(() => ({
    val: document.querySelector('[data-sc-select] input[name="country"]').value,
    text: document.querySelector("[data-sc-select] .sc-listbox-value").textContent.trim(),
    state: document.querySelector("[data-sc-select]").getAttribute("data-state"),
    activeId: document.activeElement.id,
    selectedCount: document.querySelectorAll('[data-sc-select] [aria-selected="true"]').length,
    changes: window.__countryChanges,
  }));
  assert.equal(afterSg.val, "sg");
  assert.equal(afterSg.text, "Singapore");
  assert.equal(afterSg.state, "closed");
  assert.equal(afterSg.activeId, "country-btn");
  assert.equal(afterSg.selectedCount, 1);
  assert.equal(afterSg.changes, 1);

  // Disabled France skipped by arrows and ignored by click
  await page.click("#country-btn");
  await page.waitForFunction(() => document.querySelector("[data-sc-select]").getAttribute("data-state") === "open");
  // Active is Singapore; ArrowDown -> Germany; ArrowDown -> Netherlands (skips France)
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  assert.equal(
    await page.evaluate(() => document.querySelector("[data-sc-select] [data-active]").getAttribute("data-value")),
    "nl",
    "ArrowDown skips disabled France"
  );
  await page.click('[data-sc-select] [data-value="fr"]', { force: true });
  assert.equal(
    await page.evaluate(() => document.querySelector('[data-sc-select] input[name="country"]').value),
    "sg",
    "Click on disabled France ignored"
  );

  // Typeahead "ger" -> Germany; Escape closes without changing value
  await page.keyboard.type("ger");
  assert.equal(
    await page.evaluate(() => document.querySelector("[data-sc-select] [data-active]").getAttribute("data-value")),
    "de",
    "Typeahead 'ger' activates Germany"
  );
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => document.querySelector("[data-sc-select]").getAttribute("data-state")), "closed");
  assert.equal(await page.evaluate(() => document.querySelector('[data-sc-select] input[name="country"]').value), "sg");

  // Form submit prints country=sg
  await page.click('#prefs button[type="submit"]');
  assert.ok(
    (await page.textContent("#form-out")).includes("country=sg"),
    "Form submit prints country=sg"
  );

  // SlickCSS.setValue updates UI
  await page.evaluate(() => window.SlickCSS.setValue("[data-sc-select]", "jp"));
  assert.equal(
    await page.evaluate(() => document.querySelector("[data-sc-select] .sc-listbox-value").textContent.trim()),
    "Japan"
  );

  // Reset restores placeholder and empty value
  await page.click('#prefs button[type="reset"]');
  await page.waitForFunction(() => document.querySelector('[data-sc-select] input[name="country"]').value === "");
  assert.equal(
    await page.evaluate(() => document.querySelector("[data-sc-select] .sc-listbox-value").textContent.trim()),
    "Select a country"
  );
  console.log("PASS 6 & 7. Select & a11y");

  // 9. Combobox + opening Select closes Combobox
  await page.click("#fw-btn");
  await page.waitForFunction(() => document.querySelector("[data-sc-combobox]").getAttribute("data-state") === "open");
  assert.equal(
    await page.evaluate(() => document.activeElement.classList.contains("sc-listbox-search")),
    true,
    "Combobox focuses .sc-listbox-search on open"
  );

  await page.keyboard.type("l");
  const afterL = await page.evaluate(() => {
    const visible = Array.from(document.querySelectorAll('[data-sc-combobox] [role="option"]:not([hidden])')).map(
      (o) => o.textContent.trim()
    );
    const active = document.querySelector("[data-sc-combobox] [data-active]")?.textContent.trim();
    return { visible, active };
  });
  assert.deepEqual(afterL.visible, ["Laravel", "Livewire", "Svelte"]);
  assert.equal(afterL.active, "Laravel");

  await page.waitForFunction(() => {
    const menu = document.querySelector("[data-sc-combobox] .sc-listbox-menu");
    return menu && getComputedStyle(menu).opacity === "1";
  });
  await page.screenshot({ path: resolve("test/screenshots/data-combobox-search.png"), fullPage: true });

  await page.keyboard.type("iv");
  const afterLiv = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-sc-combobox] [role="option"]:not([hidden])')).map((o) =>
      o.textContent.trim()
    )
  );
  assert.deepEqual(afterLiv, ["Livewire"]);
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(() => document.querySelector('[data-sc-combobox] input[name="framework"]').value), "livewire");
  assert.equal(
    await page.evaluate(() => document.querySelector("[data-sc-combobox] .sc-listbox-value").textContent.trim()),
    "Livewire"
  );

  // Reopen: search cleared, all 6 visible, selected has aria-selected
  await page.click("#fw-btn");
  await page.waitForFunction(() => document.querySelector("[data-sc-combobox]").getAttribute("data-state") === "open");
  const reopenInfo = await page.evaluate(() => ({
    searchVal: document.querySelector("[data-sc-combobox] .sc-listbox-search").value,
    visibleCount: document.querySelectorAll('[data-sc-combobox] [role="option"]:not([hidden])').length,
    selectedVal: document.querySelector('[data-sc-combobox] [aria-selected="true"]')?.getAttribute("data-value"),
  }));
  assert.equal(reopenInfo.searchVal, "");
  assert.equal(reopenInfo.visibleCount, 6);
  assert.equal(reopenInfo.selectedVal, "livewire");

  // Type zzz -> empty message visible
  await page.keyboard.type("zzz");
  assert.equal(await page.evaluate(() => document.querySelector("[data-sc-combobox] .sc-listbox-empty").hidden), false);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-sc-combobox] [role="option"]:not([hidden])').length), 0);

  // Opening Select closes Combobox
  await page.click("#country-btn");
  assert.equal(await page.evaluate(() => document.querySelector("[data-sc-combobox]").getAttribute("data-state")), "closed");
  await page.keyboard.press("Escape");

  // Escape on Combobox closes and focuses trigger
  await page.click("#fw-btn");
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => document.activeElement.id), "fw-btn");
  console.log("PASS 9. Combobox");

  // 10. Chart defaults
  const borderLight = await resolveTokenColor(page, "--sc-border");
  const mutedLight = await resolveTokenColor(page, "--sc-muted-foreground");
  const chartLight = await page.evaluate(() => {
    const palette = window.SlickCSS.chartPalette();
    const bar = window.Chart.getChart("chart-bar");
    const line = window.Chart.getChart("chart-line");
    return {
      palette,
      barDatasets: bar.data.datasets.map((d) => d.backgroundColor),
      barMaintain: bar.options.maintainAspectRatio,
      barGridColor: bar.options.scales.y.grid.color,
      barTickColor: bar.options.scales.y.ticks.color,
      lineExists: Boolean(line),
      linePointRadius: line.data.datasets[0].pointRadius,
      lineLegendDisplay: line.options.plugins.legend.display,
    };
  });
  assert.equal(chartLight.barDatasets[0], chartLight.palette[0], "Bar dataset 0 color");
  assert.equal(chartLight.barDatasets[1], chartLight.palette[1], "Bar dataset 1 color");
  assert.equal(chartLight.barMaintain, false, "maintainAspectRatio false");
  assert.equal(chartLight.barGridColor, borderLight, "Chart grid color == --sc-border");
  assert.equal(chartLight.barTickColor, mutedLight, "Chart tick color == --sc-muted-foreground");
  assert.equal(chartLight.lineExists, true);
  assert.equal(chartLight.linePointRadius, 0);
  assert.equal(chartLight.lineLegendDisplay, false, "Single dataset legend hidden");
  console.log("PASS 10. Chart defaults");

  // 11 & 13. Dark mode (charts + trigger bg + screenshot)
  const triggerBgLight = await page.evaluate(() => getComputedStyle(document.getElementById("country-btn")).backgroundColor);
  await page.click("#theme-toggle");
  const borderDark = await resolveTokenColor(page, "--sc-border");
  const darkPrimary = await resolveTokenColor(page, "--sc-primary");
  await page.waitForFunction(
    ([expectedBorder, expectedPrimary]) => {
      const bar = window.Chart.getChart("chart-bar");
      const saveBtn = document.querySelector('#prefs button[type="submit"]');
      return (
        bar &&
        bar.options.scales.y.grid.color === expectedBorder &&
        getComputedStyle(saveBtn).backgroundColor === expectedPrimary
      );
    },
    [borderDark, darkPrimary]
  );
  assert.notEqual(
    await page.evaluate(() => getComputedStyle(document.getElementById("country-btn")).backgroundColor),
    triggerBgLight,
    "Dark .sc-listbox-trigger bg differs from light"
  );

  const darkChecks = await page.evaluate(() => {
    const palette = window.SlickCSS.chartPalette();
    const bar = window.Chart.getChart("chart-bar");
    const ctx = document.getElementById("chart-bar").getContext("2d");
    const img = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data;
    let nonBlank = false;
    for (let i = 3; i < img.length; i += 4) {
      if (img[i] > 0) {
        nonBlank = true;
        break;
      }
    }
    return {
      palette,
      barDatasets: bar.data.datasets.map((d) => d.backgroundColor),
      barGridColor: bar.options.scales.y.grid.color,
      nonBlank,
    };
  });
  assert.equal(darkChecks.barGridColor, borderDark, "Dark chart grid color == dark --sc-border");
  assert.equal(darkChecks.barDatasets[0], darkChecks.palette[0], "Dark bar dataset 0 palette");
  assert.equal(darkChecks.nonBlank, true, "Bar chart rendered non-blank pixels");

  await page.screenshot({ path: resolve("test/screenshots/data-dark-1200.png"), fullPage: true });
  await page.click("#theme-toggle");
  console.log("PASS 11. Chart dark mode");

  // 13. No horizontal scroll at 375, 640, 960, 1200px + table scroll at 375px
  for (const w of [375, 640, 960, 1200]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForFunction((vw) => document.documentElement.scrollWidth <= vw, w);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  const scroll375 = await page.evaluate(() => ({
    pageScroll: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    tableScroll: document.querySelector(".sc-table-wrap").scrollWidth,
    tableClient: document.querySelector(".sc-table-wrap").clientWidth,
  }));
  assert.ok(scroll375.pageScroll <= scroll375.innerWidth, "No page horizontal scroll at 375px");
  assert.ok(scroll375.tableScroll > scroll375.tableClient, "Table wrapper scrolls at 375px");
  await page.screenshot({ path: resolve("test/screenshots/data-375.png"), fullPage: true });
  console.log("PASS 13. Dark & responsive layout");

  // 8. Select flip at 375x300
  await page.setViewportSize({ width: 375, height: 300 });
  await page.evaluate(() => {
    const btn = document.getElementById("country-btn");
    const rect = btn.getBoundingClientRect();
    window.scrollBy(0, rect.bottom - window.innerHeight + 16);
  });
  await page.click("#country-btn");
  await page.waitForFunction(() => document.querySelector("[data-sc-select]").getAttribute("data-state") === "open");
  const flipInfo = await page.evaluate(() => {
    const root = document.querySelector("[data-sc-select]");
    const btn = document.getElementById("country-btn");
    const menu = root.querySelector(".sc-listbox-menu");
    return {
      side: root.getAttribute("data-side"),
      menuBottom: menu.getBoundingClientRect().bottom,
      triggerTop: btn.getBoundingClientRect().top,
    };
  });
  assert.equal(flipInfo.side, "top", "Select flips to data-side=top near bottom");
  assert.ok(flipInfo.menuBottom <= flipInfo.triggerTop, "Flipped menu bottom is above trigger top");
  console.log("PASS 8. Select flip");

  assert.equal(errors.length, 0, `Unexpected page/console errors:\n${errors.join("\n")}`);

  // 12. Chart safety when window.Chart is missing
  const safePage = await browser.newPage();
  const safeErrors = [];
  const safeConsoleErrors = [];
  safePage.on("pageerror", (err) => safeErrors.push(err.message));
  safePage.on("console", (msg) => {
    if (msg.type() === "error") safeConsoleErrors.push(msg.text());
  });
  await safePage.addInitScript(() => {
    Object.defineProperty(window, "Chart", {
      configurable: true,
      get() {
        return undefined;
      },
      set() {},
    });
  });
  await safePage.goto(dataUrl, { waitUntil: "load" });
  assert.equal(safeErrors.length, 0, `No uncaught exception when window.Chart missing: ${safeErrors}`);
  assert.ok(
    safeConsoleErrors.some((msg) => msg.includes("Chart.js")),
    `Expected console.error mentioning Chart.js, got: ${JSON.stringify(safeConsoleErrors)}`
  );
  await safePage.close();
  console.log("PASS 12. Chart safety");
} finally {
  await browser.close();
}

console.log("ALL DATA TESTS PASSED");
