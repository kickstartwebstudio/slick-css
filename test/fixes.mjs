import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import * as playwright from "playwright";

const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = playwright[browserName];
if (!browserType) {
  throw new Error(`Unknown PLAYWRIGHT_BROWSER: ${browserName}`);
}

const budgets = JSON.parse(readFileSync(resolve("test/budgets.json"), "utf8"));
const cssGzip = gzipSync(readFileSync(resolve("dist/slick.min.css"))).length;
const jsGzip = gzipSync(readFileSync(resolve("dist/slick.min.js"))).length;
const tableGzip = gzipSync(readFileSync(resolve("dist/slick-table.min.js"))).length;
const chartGzip = gzipSync(readFileSync(resolve("dist/slick-chart.min.js"))).length;

assert.ok(cssGzip <= budgets.css, `CSS gzip ${cssGzip} B exceeds ${budgets.css} B`);
assert.ok(jsGzip <= budgets.js, `JS gzip ${jsGzip} B exceeds ${budgets.js} B`);
assert.ok(tableGzip <= budgets.table, `Table gzip ${tableGzip} B exceeds ${budgets.table} B`);
assert.ok(chartGzip <= budgets.chart, `Chart gzip ${chartGzip} B exceeds ${budgets.chart} B`);
console.log(
  `PASS phase-4.2 budgets [${browserName}]: CSS ${cssGzip} B (/${budgets.css}), JS ${jsGzip} B (/${budgets.js}), table ${tableGzip} B (/${budgets.table}), chart ${chartGzip} B (/${budgets.chart})`
);

mkdirSync(resolve("test/screenshots"), { recursive: true });

const browser = await browserType.launch();
const fixesUrl = pathToFileURL(resolve("test/fixes.html")).href;
const failures = [];

async function runCheck(name, fn) {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (err) {
    failures.push({ name, message: err.message });
    console.error(`FAIL ${name}: ${err.message}`);
  }
}

try {
  const page = await browser.newPage();
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") pageErrors.push(`console.error: ${msg.text()}`);
  });

  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto(fixesUrl, { waitUntil: "load" });
  await page.waitForFunction(() => Boolean(window.Chart && window.Chart.getChart("scoped-chart")));
  await page.screenshot({ path: resolve("test/screenshots/fixes-light-1200.png"), fullPage: true });

  // F1a: Dropdown in last row of .sc-table-wrap
  await runCheck("F1a. Dropdown in last row of .sc-table-wrap", async () => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.click("#row3-actions-btn");
    await page.waitForFunction(() => {
      const root = document.getElementById("row3-dropdown");
      const menu = document.getElementById("row3-menu");
      return root.getAttribute("data-state") === "open" && getComputedStyle(menu).opacity === "1";
    });

    await page.screenshot({ path: resolve("test/screenshots/fixes-table-dropdown.png"), fullPage: true });

    const info1200 = await page.evaluate(() => {
      const wrap = document.getElementById("f1-table-wrap");
      const menu = document.getElementById("row3-menu");
      const item = document.getElementById("row3-item-last");
      const itemRect = item.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const cx = itemRect.left + itemRect.width / 2;
      const cy = itemRect.top + itemRect.height / 2;
      const hit = document.elementFromPoint(cx, cy);
      return {
        scrollHeight: wrap.scrollHeight,
        clientHeight: wrap.clientHeight,
        hitReachable: Boolean(hit && (hit === item || item.contains(hit))),
        menuRect: {
          left: menuRect.left,
          right: menuRect.right,
          top: menuRect.top,
          bottom: menuRect.bottom,
        },
        vw: window.innerWidth,
        vh: window.innerHeight,
      };
    });
    assert.ok(
      info1200.scrollHeight <= info1200.clientHeight + 1,
      `#f1-table-wrap grew vertical scrollbar: scrollHeight=${info1200.scrollHeight}, clientHeight=${info1200.clientHeight}`
    );
    assert.equal(info1200.hitReachable, true, "#row3-item-last not reachable via elementFromPoint");
    assert.ok(info1200.menuRect.left >= 0, `1200px menu left ${info1200.menuRect.left} < 0`);
    assert.ok(info1200.menuRect.right <= info1200.vw, `1200px menu right ${info1200.menuRect.right} > ${info1200.vw}`);
    assert.ok(info1200.menuRect.top >= 0, `1200px menu top ${info1200.menuRect.top} < 0`);
    assert.ok(info1200.menuRect.bottom <= info1200.vh, `1200px menu bottom ${info1200.menuRect.bottom} > ${info1200.vh}`);

    // Scrolling inside the menu itself must NOT close it
    await page.evaluate(() => {
      document.getElementById("row3-menu").dispatchEvent(new Event("scroll", { bubbles: false }));
    });
    assert.equal(
      await page.evaluate(() => document.getElementById("row3-dropdown").getAttribute("data-state")),
      "open",
      "Scrolling inside menu should not close dropdown"
    );

    // Scrolling window closes open dropdown
    await page.evaluate(() => window.scrollBy(0, 60));
    await page.waitForFunction(
      () => document.getElementById("row3-dropdown").getAttribute("data-state") === "closed",
      null,
      { timeout: 1000 }
    );
    await page.evaluate(() => window.scrollTo(0, 0));

    // Check at 375px width
    await page.setViewportSize({ width: 375, height: 812 });
    await page.click("#row3-actions-btn");
    await page.waitForFunction(() => {
      const root = document.getElementById("row3-dropdown");
      const menu = document.getElementById("row3-menu");
      return root.getAttribute("data-state") === "open" && getComputedStyle(menu).opacity === "1";
    });
    const info375 = await page.evaluate(() => {
      const menuRect = document.getElementById("row3-menu").getBoundingClientRect();
      return {
        left: menuRect.left,
        right: menuRect.right,
        top: menuRect.top,
        bottom: menuRect.bottom,
        vw: window.innerWidth,
        vh: window.innerHeight,
      };
    });
    assert.ok(info375.left >= 0, `375px menu left ${info375.left} < 0`);
    assert.ok(info375.right <= info375.vw, `375px menu right ${info375.right} > ${info375.vw}`);
    assert.ok(info375.top >= 0, `375px menu top ${info375.top} < 0`);
    assert.ok(info375.bottom <= info375.vh, `375px menu bottom ${info375.bottom} > ${info375.vh}`);

    await page.screenshot({ path: resolve("test/screenshots/fixes-375.png"), fullPage: true });
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 1200, height: 900 });
  });

  // F1b: Listbox inside <dialog>
  await runCheck("F1b. Listbox inside <dialog>", async () => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.click("#open-f1-dialog");
    await page.waitForFunction(() => {
      const d = document.getElementById("f1-dialog");
      return d.open && getComputedStyle(d).opacity === "1";
    });
    await page.click("#dialog-select-btn");
    await page.waitForFunction(() => {
      const root = document.getElementById("dialog-select");
      const menu = document.getElementById("dialog-select-menu");
      return root.getAttribute("data-state") === "open" && getComputedStyle(menu).opacity === "1";
    });

    await page.screenshot({ path: resolve("test/screenshots/fixes-dialog-listbox.png"), fullPage: true });

    const dlgInfo = await page.evaluate(() => {
      const item = document.getElementById("dialog-select-last");
      const rect = item.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const hit = document.elementFromPoint(cx, cy);
      return {
        hitReachable: Boolean(hit && (hit === item || item.contains(hit))),
        inViewport: rect.left >= 0 && rect.right <= window.innerWidth && rect.top >= 0 && rect.bottom <= window.innerHeight,
      };
    });
    assert.equal(dlgInfo.hitReachable, true, "#dialog-select-last not reachable via elementFromPoint");
    assert.equal(dlgInfo.inViewport, true, "#dialog-select-last outside viewport");

    await page.click("#dialog-select-last");
    const afterPick = await page.evaluate(() => ({
      val: document.querySelector('#dialog-select input[name="category"]').value,
      state: document.getElementById("dialog-select").getAttribute("data-state"),
      dialogOpen: document.getElementById("f1-dialog").open,
    }));
    assert.equal(afterPick.val, "f");
    assert.equal(afterPick.state, "closed");
    assert.equal(afterPick.dialogOpen, true, "Dialog should remain open after picking option");

    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.getElementById("f1-dialog").open);
  });

  // F2: Numeric sort without data-sort-value
  await runCheck("F2. Numeric sort (Indonesian & formatted numbers)", async () => {
    const getLabels = () =>
      page.evaluate(() =>
        Array.from(
          document.querySelectorAll("#num-table tbody tr:not(.sc-datatable-empty):not([hidden])")
        ).map((r) => r.cells[0].textContent.trim())
      );

    await page.click("#num-sort-btn");
    assert.deepEqual(await getLabels(), [
      "neg-thousands",
      "acct-negative",
      "sub-one",
      "percent",
      "id-999",
      "us-currency",
      "plain-decimal",
      "id-250k",
      "id-million",
      "id-decimal",
      "id-12m",
      "empty-dash",
    ]);

    await page.click("#num-sort-btn");
    assert.deepEqual(await getLabels(), [
      "id-12m",
      "id-decimal",
      "id-million",
      "id-250k",
      "us-currency",
      "plain-decimal",
      "id-999",
      "percent",
      "sub-one",
      "acct-negative",
      "neg-thousands",
      "empty-dash",
    ]);
  });

  // F3: Required & disabled listbox/combobox
  await runCheck("F3. Required & disabled listbox/combobox", async () => {
    assert.equal(
      await page.evaluate(() => document.getElementById("req-form").checkValidity()),
      false,
      "Empty required form checkValidity() should be false"
    );

    await page.click("#req-submit");
    const afterFirstSubmit = await page.evaluate(() => ({
      submitCount: window.__submitCount,
      invalid: document.getElementById("req-select-btn").getAttribute("aria-invalid"),
      activeId: document.activeElement?.id,
    }));
    assert.equal(afterFirstSubmit.submitCount, 0, "Submit blocked when dept empty");
    assert.equal(afterFirstSubmit.invalid, "true", "#req-select-btn aria-invalid=true");
    assert.equal(afterFirstSubmit.activeId, "req-select-btn", "Focus moved to #req-select-btn");

    // Select Engineering
    await page.click("#req-select-btn");
    await page.waitForFunction(() => document.getElementById("req-select").getAttribute("data-state") === "open");
    await page.click('#req-select [data-value="eng"]');
    assert.notEqual(
      await page.evaluate(() => document.getElementById("req-select-btn").getAttribute("aria-invalid")),
      "true",
      "#req-select-btn aria-invalid cleared"
    );

    // Submit again -> blocked on combobox
    await page.click("#req-submit");
    const afterSecondSubmit = await page.evaluate(() => ({
      submitCount: window.__submitCount,
      invalid: document.getElementById("req-combo-btn").getAttribute("aria-invalid"),
      activeId: document.activeElement?.id,
    }));
    assert.equal(afterSecondSubmit.submitCount, 0, "Submit blocked when city empty");
    assert.equal(afterSecondSubmit.invalid, "true", "#req-combo-btn aria-invalid=true");
    assert.equal(afterSecondSubmit.activeId, "req-combo-btn", "Focus moved to #req-combo-btn");

    // Open combobox, type "ban", press Enter
    await page.click("#req-combo-btn");
    await page.waitForFunction(() => document.getElementById("req-combo").getAttribute("data-state") === "open");
    await page.keyboard.type("ban");
    await page.keyboard.press("Enter");
    assert.notEqual(
      await page.evaluate(() => document.getElementById("req-combo-btn").getAttribute("aria-invalid")),
      "true",
      "#req-combo-btn aria-invalid cleared"
    );
    assert.equal(
      await page.evaluate(() => document.getElementById("req-form").checkValidity()),
      true,
      "Form checkValidity() should be true"
    );

    // Submit succeeds; disabled listbox omitted
    await page.click("#req-submit");
    const afterThirdSubmit = await page.evaluate(() => ({
      submitCount: window.__submitCount,
      out: document.getElementById("req-form-out").textContent,
    }));
    assert.equal(afterThirdSubmit.submitCount, 1);
    assert.ok(afterThirdSubmit.out.includes("department=eng"), `Expected department=eng in "${afterThirdSubmit.out}"`);
    assert.ok(afterThirdSubmit.out.includes("city=bdg"), `Expected city=bdg in "${afterThirdSubmit.out}"`);
    assert.ok(!afterThirdSubmit.out.includes("locked="), `Disabled listbox should be omitted from "${afterThirdSubmit.out}"`);

    // Reset restores placeholders, empty values, clears aria-invalid
    await page.click("#req-reset");
    await page.waitForFunction(
      () =>
        document.querySelector('#req-select input[name="department"]').value === "" &&
        document.querySelector('#req-combo input[name="city"]').value === ""
    );
    const afterReset = await page.evaluate(() => ({
      deptText: document.querySelector("#req-select .sc-listbox-value").textContent.trim(),
      cityText: document.querySelector("#req-combo .sc-listbox-value").textContent.trim(),
      deptInvalid: document.getElementById("req-select-btn").getAttribute("aria-invalid"),
      cityInvalid: document.getElementById("req-combo-btn").getAttribute("aria-invalid"),
    }));
    assert.equal(afterReset.deptText, "Select department");
    assert.equal(afterReset.cityText, "Select city…");
    assert.notEqual(afterReset.deptInvalid, "true");
    assert.notEqual(afterReset.cityInvalid, "true");
  });

  // F4: Dialog drag-to-backdrop
  await runCheck("F4. Dialog drag-to-backdrop", async () => {
    await page.click("#open-f1-dialog");
    await page.waitForFunction(() => document.getElementById("f1-dialog").open);

    const inputRect = await page.evaluate(() => {
      const r = document.getElementById("f4-input").getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    });
    await page.mouse.move(inputRect.cx, inputRect.cy);
    await page.mouse.down();
    await page.mouse.move(5, 5);
    await page.mouse.up();
    assert.equal(
      await page.evaluate(() => document.getElementById("f1-dialog").open),
      true,
      "Dialog must stay open after drag from inside to backdrop"
    );

    await page.mouse.click(5, 5);
    await page.waitForFunction(() => !document.getElementById("f1-dialog").open, null, { timeout: 1000 });
  });

  // F5: Scoped dark chart & zero spurious updates
  await runCheck("F5. Scoped dark chart & zero spurious updates", async () => {
    const initial = await page.evaluate(() => {
      const ch = window.Chart.getChart("scoped-chart");
      window.__chartUpdates = 0;
      const orig = ch.update.bind(ch);
      ch.update = function (...args) {
        window.__chartUpdates += 1;
        return orig(...args);
      };
      return {
        bg: ch.data.datasets[0].backgroundColor,
        grid: ch.options.scales.y.grid.color,
      };
    });

    // Open and close dialog (toggles sc-scroll-locked on <html>) -> 0 chart updates
    await page.click("#open-f1-dialog");
    await page.waitForFunction(() => document.getElementById("f1-dialog").open);
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.getElementById("f1-dialog").open);
    assert.equal(
      await page.evaluate(() => window.__chartUpdates),
      0,
      "Opening/closing dialog must trigger 0 chart updates"
    );

    // Toggle .sc-dark on #chart-scope -> 1 update with dark palette
    await page.click("#toggle-scope-dark");
    await page.waitForFunction(() => window.__chartUpdates >= 1, null, { timeout: 1000 });
    const darkState = await page.evaluate(() => {
      const ch = window.Chart.getChart("scoped-chart");
      const scope = document.getElementById("chart-scope");
      return {
        updates: window.__chartUpdates,
        bg: ch.data.datasets[0].backgroundColor,
        grid: ch.options.scales.y.grid.color,
        expectedBg: window.SlickCSS.chartPalette(scope)[0],
      };
    });
    assert.equal(darkState.updates, 1, "Toggling #chart-scope dark triggers exactly 1 update");
    assert.equal(darkState.bg, darkState.expectedBg, "Scoped dark chart uses dark palette");
    assert.notEqual(darkState.bg, initial.bg, "Scoped dark chart bg changed from light");
    assert.notEqual(darkState.grid, initial.grid, "Scoped dark chart grid changed from light");

    // Toggle back to light -> 2 updates, colors restored
    await page.click("#toggle-scope-dark");
    await page.waitForFunction(() => window.__chartUpdates >= 2, null, { timeout: 1000 });
    const lightState = await page.evaluate(() => {
      const ch = window.Chart.getChart("scoped-chart");
      return {
        updates: window.__chartUpdates,
        bg: ch.data.datasets[0].backgroundColor,
        grid: ch.options.scales.y.grid.color,
      };
    });
    assert.equal(lightState.updates, 2, "Toggling back to light triggers 2nd update");
    assert.equal(lightState.bg, initial.bg, "Chart bg returned to light");
    assert.equal(lightState.grid, initial.grid, "Chart grid returned to light");
  });

  assert.equal(pageErrors.length, 0, `Unexpected page/console errors:\n${pageErrors.join("\n")}`);
} finally {
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}

console.log("ALL FIX TESTS PASSED");
