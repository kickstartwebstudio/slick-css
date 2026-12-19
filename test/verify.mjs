import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import * as playwright from "playwright";

const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = playwright[browserName];
if (!browserType) throw new Error(`Unknown PLAYWRIGHT_BROWSER: ${browserName}`);

const VIEWPORTS = [375, 640, 960, 1200, 1600];
const TOLERANCE = 0.5;
const budgets = JSON.parse(readFileSync(resolve("test/budgets.json"), "utf8"));
const MAX_GZIP_BYTES = budgets.css;

function approxEqual(actual, expected, label) {
  assert.ok(
    Math.abs(actual - expected) <= TOLERANCE,
    `${label}: expected ${expected} (±${TOLERANCE}), got ${actual}`
  );
}

// 6. Check gzipped size budget
const minCss = readFileSync(resolve("dist/slick.min.css"));
const gzipBytes = gzipSync(minCss).length;
assert.ok(
  gzipBytes <= MAX_GZIP_BYTES,
  `dist/slick.min.css gzipped size ${gzipBytes} B exceeds ${MAX_GZIP_BYTES} B`
);
console.log(`PASS size budget: dist/slick.min.css is ${gzipBytes} B gzipped (limit ${MAX_GZIP_BYTES} B)`);

const browser = await browserType.launch();
const layoutUrl = pathToFileURL(resolve("test/layout.html")).href;
const coexistUrl = pathToFileURL(resolve("test/coexist.html")).href;

try {
  const page = await browser.newPage();

  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(layoutUrl, { waitUntil: "load" });

    const expectedDefaultGap = width >= 1200 ? 40 : 30;
    const expectedLargeGap = width >= 1200 ? 70 : 40;

    // 1. Three sc-width-1-3@s cells share one row from 640px up, with equal widths (±0.5px)
    const threeCells = await page.locator('[data-test="three-1-3-s"] > *').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, left: r.left, right: r.right, width: r.width };
      })
    );
    assert.equal(threeCells.length, 3, `[${width}px] expected 3 cells in three-1-3-s`);
    if (width >= 640) {
      approxEqual(threeCells[1].top, threeCells[0].top, `[${width}px] 1-3@s cell 2 top`);
      approxEqual(threeCells[2].top, threeCells[0].top, `[${width}px] 1-3@s cell 3 top`);
      approxEqual(threeCells[1].width, threeCells[0].width, `[${width}px] 1-3@s cell 2 width`);
      approxEqual(threeCells[2].width, threeCells[0].width, `[${width}px] 1-3@s cell 3 width`);
    }

    // 2. 1-2, 1-4, 1-5 and 1-6 rows do not wrap; gap matches section 4 (±0.5px)
    for (const [testId, count] of [
      ["row-1-2", 2],
      ["row-1-4", 4],
      ["row-1-5", 5],
      ["row-1-6", 6],
    ]) {
      const cells = await page.locator(`[data-test="${testId}"] > *`).evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { top: r.top, left: r.left, right: r.right, width: r.width };
        })
      );
      assert.equal(cells.length, count, `[${width}px] ${testId} cell count`);
      for (let i = 1; i < cells.length; i++) {
        approxEqual(cells[i].top, cells[0].top, `[${width}px] ${testId} cell ${i} did not wrap`);
        const gap = cells[i].left - cells[i - 1].right;
        approxEqual(gap, expectedDefaultGap, `[${width}px] ${testId} gap ${i}`);
      }
    }

    // Verify all gap modifiers match section 4 (±0.5px)
    for (const [testId, expectedGap] of [
      ["gap-default", expectedDefaultGap],
      ["gap-small", 15],
      ["gap-medium", 30],
      ["gap-large", expectedLargeGap],
      ["gap-collapse", 0],
    ]) {
      const cells = await page.locator(`[data-test="${testId}"] > *`).evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { top: r.top, left: r.left, right: r.right, width: r.width };
        })
      );
      approxEqual(cells[1].top, cells[0].top, `[${width}px] ${testId} same row`);
      approxEqual(cells[1].left - cells[0].right, expectedGap, `[${width}px] ${testId} gap`);
    }

    // 3. Nested sc-grid-small inside a 1-2 cell has 15px gaps and fills its parent
    const nested = await page.evaluate(() => {
      const parent = document.querySelector('[data-test="nested-parent"]').getBoundingClientRect();
      const cells = Array.from(document.querySelectorAll('[data-test="nested-inner"] > *')).map(
        (el) => el.getBoundingClientRect()
      );
      return {
        parentLeft: parent.left,
        parentRight: parent.right,
        parentWidth: parent.width,
        cells: cells.map((r) => ({ top: r.top, left: r.left, right: r.right, width: r.width })),
      };
    });
    approxEqual(nested.cells[1].top, nested.cells[0].top, `[${width}px] nested cells same row`);
    approxEqual(nested.cells[1].left - nested.cells[0].right, 15, `[${width}px] nested gap`);
    approxEqual(nested.cells[0].left, nested.parentLeft, `[${width}px] nested aligns left`);
    approxEqual(nested.cells[1].right, nested.parentRight, `[${width}px] nested fills right`);

    // 4. A sc-width-1-2 child inside sc-child-width-1-4 is half width
    const override = await page.evaluate(() => {
      const grid = document.querySelector('[data-test="child-width-override"]');
      const gridRect = grid.getBoundingClientRect();
      const child = grid.querySelector('[data-test="override-1-2"]').getBoundingClientRect();
      return { gridWidth: gridRect.width, childWidth: child.width };
    });
    const expectedHalfWidth = (override.gridWidth + expectedDefaultGap) / 2 - expectedDefaultGap;
    approxEqual(
      override.childWidth,
      expectedHalfWidth,
      `[${width}px] sc-width-1-2 inside sc-child-width-1-4`
    );

    // 5. No horizontal page scroll
    const scrollInfo = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.ok(
      scrollInfo.scrollWidth <= scrollInfo.innerWidth,
      `[${width}px] layout.html horizontal scroll detected: scrollWidth=${scrollInfo.scrollWidth} > innerWidth=${scrollInfo.innerWidth}`
    );

    // Coexistence check: legacy stylesheet + Slick side by side with no horizontal scroll
    await page.goto(coexistUrl, { waitUntil: "load" });
    await page.locator('[data-test="coexist-legacy-grid"]').waitFor();
    const coexistScroll = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    assert.ok(
      coexistScroll.scrollWidth <= coexistScroll.innerWidth,
      `[${width}px] coexist.html horizontal scroll detected: scrollWidth=${coexistScroll.scrollWidth} > innerWidth=${coexistScroll.innerWidth}`
    );

    if (width >= 640) {
      for (const testId of ["coexist-legacy-grid", "coexist-sc-grid"]) {
        const cells = await page.locator(`[data-test="${testId}"] > *`).evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect())
        );
        approxEqual(cells[1].top, cells[0].top, `[${width}px] ${testId} cell 2 same row`);
        approxEqual(cells[2].top, cells[0].top, `[${width}px] ${testId} cell 3 same row`);
      }
    }

    console.log(`PASS viewport ${width}px`);
  }
} finally {
  await browser.close();
}

console.log("ALL TESTS PASSED");
