import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import * as playwright from "playwright";

const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = playwright[browserName];
if (!browserType) throw new Error(`Unknown PLAYWRIGHT_BROWSER: ${browserName}`);

const budgets = JSON.parse(readFileSync(resolve("test/budgets.json"), "utf8"));
const minCss = readFileSync(resolve("dist/slick.min.css"));
const gzipBytes = gzipSync(minCss).length;
assert.ok(
  gzipBytes <= budgets.css,
  `dist/slick.min.css gzipped size ${gzipBytes} B exceeds ${budgets.css} B`
);
console.log(`PASS layout-v2 CSS budget: ${gzipBytes} B gzipped (limit ${budgets.css} B)`);

const WIDTHS = [375, 640, 960, 1200, 1600];
const url = pathToFileURL(resolve("test/layout-v2.html")).href;

function approx(actual, expected, tol, label) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected} (±${tol}), got ${actual}`
  );
}

const browser = await browserType.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1600, height: 900 } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load" });

  // Light vs Dark muted section background
  for (const mode of ["light", "dark"]) {
    await page.evaluate((isDark) => {
      document.documentElement.classList.toggle("sc-dark", isDark);
    }, mode === "dark");
    const mutedMatch = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--sc-muted)";
      document.body.appendChild(probe);
      const expected = getComputedStyle(probe).backgroundColor;
      probe.remove();
      const actual = getComputedStyle(document.getElementById("s-muted")).backgroundColor;
      return { actual, expected };
    });
    assert.equal(mutedMatch.actual, mutedMatch.expected, `[${mode}] .sc-section-muted background matches --sc-muted`);
  }
  await page.evaluate(() => document.documentElement.classList.remove("sc-dark"));

  for (const w of WIDTHS) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForTimeout(30);

    const m = await page.evaluate(() => {
      const g = (id) => document.getElementById(id);
      const cs = (id) => getComputedStyle(g(id));
      const rect = (id) => g(id).getBoundingClientRect();
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        cDefMaxW: cs("c-default").maxWidth,
        cDefPadL: parseFloat(cs("c-default").paddingLeft),
        cDefPadR: parseFloat(cs("c-default").paddingRight),
        cXsMaxW: cs("c-xsmall").maxWidth,
        cSmMaxW: cs("c-small").maxWidth,
        cLgMaxW: cs("c-large").maxWidth,
        sDefPadT: parseFloat(cs("s-default").paddingTop),
        sDefPadB: parseFloat(cs("s-default").paddingBottom),
        sSmPadT: parseFloat(cs("s-small").paddingTop),
        sLgPadT: parseFloat(cs("s-large").paddingTop),
        wSoloParentW: rect("w-solo-parent").width,
        w23W: rect("w-2-3-at-s").width,
        cwParentW: rect("cw-parent").width,
        cwChild1W: rect("cw-child-1").width,
        expAutoTop: rect("exp-auto").top,
        expExpandTop: rect("exp-expand").top,
        expSmallTop: rect("exp-small").top,
        expExpand2Top: rect("exp-expand-2").top,
        inMedW: rect("in-med").width,
        gmShortH: rect("gm-short").height,
        gmTallH: rect("gm-tall").height,
        gapSmall: parseFloat(cs("gap-small").gap),
        gapDef: parseFloat(cs("gap-default").gap),
        gapMed: parseFloat(cs("gap-medium").gap),
        gapLarge: parseFloat(cs("gap-large").gap),
        flexBetweenJustify: cs("flex-between-s").justifyContent,
        mSt: parseFloat(cs("m-st").marginTop),
        mMt: parseFloat(cs("m-mt").marginTop),
        mLt: parseFloat(cs("m-lt").marginTop),
        mSb: parseFloat(cs("m-sb").marginBottom),
        mMb: parseFloat(cs("m-mb").marginBottom),
        mLb: parseFloat(cs("m-lb").marginBottom),
        mL: parseFloat(cs("m-l").marginLeft),
        mR: parseFloat(cs("m-r").marginRight),
        mSl: parseFloat(cs("m-sl").marginLeft),
        mSr: parseFloat(cs("m-sr").marginRight),
        nowrap: cs("t-nowrap").whiteSpace,
        truncOv: cs("t-trunc").overflow,
        truncEll: cs("t-trunc").textOverflow,
        truncWs: cs("t-trunc").whiteSpace,
        visS: cs("vis-s").display,
        visM: cs("vis-m").display,
        visL: cs("vis-l").display,
        visXl: cs("vis-xl").display,
        hidS: cs("hid-s").display,
        hidM: cs("hid-m").display,
        hidL: cs("hid-l").display,
        hidXl: cs("hid-xl").display,
        ovAuto: cs("ov-auto").overflow,
        hVpMinH: parseFloat(cs("h-vp").minHeight),
      };
    });

    assert.ok(m.scrollWidth <= m.innerWidth, `[${w}px] horizontal overflow: ${m.scrollWidth} > ${m.innerWidth}`);

    // Containers
    assert.equal(m.cDefMaxW, "1200px", `[${w}px] .sc-container max-width`);
    assert.equal(m.cXsMaxW, "750px", `[${w}px] .sc-container-xsmall max-width`);
    assert.equal(m.cSmMaxW, "900px", `[${w}px] .sc-container-small max-width`);
    assert.equal(m.cLgMaxW, "1400px", `[${w}px] .sc-container-large max-width`);
    const expPad = w >= 960 ? 40 : w >= 640 ? 32 : 16;
    approx(m.cDefPadL, expPad, 0.5, `[${w}px] .sc-container paddingLeft`);
    approx(m.cDefPadR, expPad, 0.5, `[${w}px] .sc-container paddingRight`);

    // Sections
    approx(m.sDefPadT, w >= 960 ? 70 : 40, 0.5, `[${w}px] .sc-section paddingTop`);
    approx(m.sDefPadB, w >= 960 ? 70 : 40, 0.5, `[${w}px] .sc-section paddingBottom`);
    approx(m.sSmPadT, 24, 0.5, `[${w}px] .sc-section-small paddingTop`);
    approx(m.sLgPadT, w >= 960 ? 100 : 70, 0.5, `[${w}px] .sc-section-large paddingTop`);

    // Mobile full-width default & responsive switch
    if (w < 640) {
      approx(m.w23W, m.wSoloParentW, 1, `[${w}px] .sc-width-2-3@s defaults to 100% on mobile`);
    } else {
      approx(m.w23W, ((m.wSoloParentW + 15) * 2) / 3 - 15, 1.5, `[${w}px] .sc-width-2-3@s is 2/3 at >= 640px`);
    }
    if (w < 960) {
      approx(m.cwChild1W, m.cwParentW, 1, `[${w}px] .sc-child-width-1-3@m defaults to 100% below 960px`);
    } else {
      approx(m.cwChild1W, (m.cwParentW + 15) / 3 - 15, 1.5, `[${w}px] .sc-child-width-1-3@m is 1/3 at >= 960px`);
    }

    // Expand next to auto & small (no wrapping)
    approx(m.expExpandTop, m.expAutoTop, 1, `[${w}px] .sc-width-expand sits on same row as .sc-width-auto`);
    approx(m.expExpand2Top, m.expSmallTop, 1, `[${w}px] .sc-width-expand sits on same row as .sc-width-small`);

    // .sc-input.sc-width-medium
    if (w >= 960) {
      approx(m.inMedW, 300, 1, `[${w}px] .sc-input.sc-width-medium is 300px`);
    } else {
      assert.ok(m.inMedW <= w, `[${w}px] .sc-input.sc-width-medium fits viewport (${m.inMedW} <= ${w})`);
    }

    // .sc-grid-match equal height at >= 640px
    if (w >= 640) {
      approx(m.gmShortH, m.gmTallH, 1, `[${w}px] .sc-grid-match equalizes non-card panel heights`);
    }

    // Flex gaps & responsive flex-between
    approx(m.gapSmall, 8, 0.5, `[${w}px] .sc-gap-small`);
    approx(m.gapDef, 16, 0.5, `[${w}px] .sc-gap`);
    approx(m.gapMed, 24, 0.5, `[${w}px] .sc-gap-medium`);
    approx(m.gapLarge, 32, 0.5, `[${w}px] .sc-gap-large`);
    if (w >= 640) {
      assert.equal(m.flexBetweenJustify, "space-between", `[${w}px] .sc-flex-between@s active`);
    } else {
      assert.notEqual(m.flexBetweenJustify, "space-between", `[${w}px] .sc-flex-between@s inactive`);
    }

    // Sized directional & inline margins
    approx(m.mSt, 10, 0.5, `[${w}px] .sc-margin-small-top`);
    approx(m.mMt, 40, 0.5, `[${w}px] .sc-margin-medium-top`);
    approx(m.mLt, w >= 1200 ? 70 : 40, 0.5, `[${w}px] .sc-margin-large-top`);
    approx(m.mSb, 10, 0.5, `[${w}px] .sc-margin-small-bottom`);
    approx(m.mMb, 40, 0.5, `[${w}px] .sc-margin-medium-bottom`);
    approx(m.mLb, w >= 1200 ? 70 : 40, 0.5, `[${w}px] .sc-margin-large-bottom`);
    approx(m.mL, 20, 0.5, `[${w}px] .sc-margin-left`);
    approx(m.mR, 20, 0.5, `[${w}px] .sc-margin-right`);
    approx(m.mSl, 10, 0.5, `[${w}px] .sc-margin-small-left`);
    approx(m.mSr, 10, 0.5, `[${w}px] .sc-margin-small-right`);

    // Text wrapping
    assert.equal(m.nowrap, "nowrap", `[${w}px] .sc-text-nowrap`);
    assert.equal(m.truncOv, "hidden", `[${w}px] .sc-text-truncate overflow`);
    assert.equal(m.truncEll, "ellipsis", `[${w}px] .sc-text-truncate ellipsis`);
    assert.equal(m.truncWs, "nowrap", `[${w}px] .sc-text-truncate nowrap`);

    // Visibility utilities
    assert.equal(m.visS === "none", w < 640, `[${w}px] .sc-visible@s`);
    assert.equal(m.visM === "none", w < 960, `[${w}px] .sc-visible@m`);
    assert.equal(m.visL === "none", w < 1200, `[${w}px] .sc-visible@l`);
    assert.equal(m.visXl === "none", w < 1600, `[${w}px] .sc-visible@xl`);

    assert.equal(m.hidS === "none", w >= 640, `[${w}px] .sc-hidden@s`);
    assert.equal(m.hidM === "none", w >= 960, `[${w}px] .sc-hidden@m`);
    assert.equal(m.hidL === "none", w >= 1200, `[${w}px] .sc-hidden@l`);
    assert.equal(m.hidXl === "none", w >= 1600, `[${w}px] .sc-hidden@xl`);

    // Overflow & viewport height
    assert.equal(m.ovAuto, "auto", `[${w}px] .sc-overflow-auto`);
    assert.ok(m.hVpMinH >= 900, `[${w}px] .sc-height-viewport minHeight >= 900 (${m.hVpMinH})`);
  }

  console.log(`ALL LAYOUT-V2 TESTS PASSED (${browserName})`);
} finally {
  await browser.close();
}
