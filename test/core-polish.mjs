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
const cssGzip = gzipSync(readFileSync(resolve("dist/slick.min.css"))).length;
assert.ok(cssGzip <= budgets.css, `dist/slick.min.css gzip ${cssGzip} B exceeds ${budgets.css} B`);
console.log(`PASS core-polish CSS budget (${browserName}): ${cssGzip} B (/${budgets.css})`);

const url = pathToFileURL(resolve("test/core-polish.html")).href;

const browser = await browserType.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load" });

  // Checks across light and dark modes
  for (const mode of ["light", "dark"]) {
    await page.evaluate((m) => {
      document.documentElement.classList.toggle("sc-dark", m === "dark");
    }, mode);

    // 1200px layout checks
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.waitForTimeout(30);

    const desktop = await page.evaluate(() => {
      const rect = (id) => {
        const r = document.getElementById(id).getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width };
      };
      const cs = (el) => getComputedStyle(el);

      const tblDef = document.getElementById("table-default");
      const tblTop = document.getElementById("table-top");
      const bareDd = document.querySelector("#bare-dl dd");
      const dlBasic = document.getElementById("dl-basic");
      const dlBasicDts = dlBasic.querySelectorAll("dt");
      const dlBasicDds = dlBasic.querySelectorAll("dd");
      const dlDiv = document.getElementById("dl-divider");
      const dlDivDts = dlDiv.querySelectorAll("dt");
      const dlGrid = document.getElementById("dl-grid");
      const dlGridItems = [...dlGrid.children].map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, width: r.width };
      });
      const dlGridDds = [...dlGrid.querySelectorAll("dd")].map((el) => cs(el).marginInlineStart);
      const dlSt1 = document.getElementById("dl-stacked-1");
      const dlSt2 = document.getElementById("dl-stacked-2");
      const nbCenter = document.getElementById("nb-center");
      const nbInner = nbCenter.querySelector(".sc-navbar-inner");
      const nbNav = nbCenter.querySelector("nav");
      const nbBrand = nbCenter.querySelector(".sc-navbar-brand");
      const nbActions = nbCenter.querySelector(".sc-navbar-actions");
      const nbInnerRect = nbInner.getBoundingClientRect();
      const nbNavRect = nbNav.getBoundingClientRect();
      const nbBrandRect = nbBrand.getBoundingClientRect();
      const nbActionsRect = nbActions.getBoundingClientRect();
      const nbInnerPadL = parseFloat(cs(nbInner).paddingLeft);
      const nbInnerPadR = parseFloat(cs(nbInner).paddingRight);

      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        standaloneContainerW: rect("standalone-container").width,
        standaloneFieldW: rect("standalone-field").width,
        fieldGridW: rect("field-grid").width,
        gf1: rect("grid-field-1"),
        gf2: rect("grid-field-2"),
        gg1: rect("grid-group-1"),
        gg2: rect("grid-group-2"),
        tblDefThVa: cs(tblDef.querySelector("th")).verticalAlign,
        tblDefTdVa: cs(tblDef.querySelector("td")).verticalAlign,
        tblTopThVa: cs(tblTop.querySelector("th")).verticalAlign,
        tblTopTdVa: cs(tblTop.querySelector("td")).verticalAlign,
        bareDdMarginStart: parseFloat(cs(bareDd).marginInlineStart),
        dlBasicMarginTop: parseFloat(cs(dlBasic).marginTop),
        dlBasicMarginBottom: parseFloat(cs(dlBasic).marginBottom),
        dlBasicDdMarginStart: parseFloat(cs(dlBasicDds[0]).marginInlineStart),
        dlBasicDtLeft: dlBasicDts[0].getBoundingClientRect().left,
        dlBasicDdLeft: dlBasicDds[0].getBoundingClientRect().left,
        dlBasicDtTransform: cs(dlBasicDts[0]).textTransform,
        dlBasicDtFontSize: parseFloat(cs(dlBasicDts[0]).fontSize),
        dlBasicDt2MarginTop: parseFloat(cs(dlBasicDts[1]).marginTop),
        dlDivDt1BorderTop: parseFloat(cs(dlDivDts[0]).borderTopWidth),
        dlDivDt2BorderTop: parseFloat(cs(dlDivDts[1]).borderTopWidth),
        dlDivDt2PaddingTop: parseFloat(cs(dlDivDts[1]).paddingTop),
        dlGridItems,
        dlGridDds,
        dlSt1MarginTop: parseFloat(cs(dlSt1).marginTop),
        dlSt1MarginBottom: parseFloat(cs(dlSt1).marginBottom),
        dlSt2MarginBottom: parseFloat(cs(dlSt2).marginBottom),
        nbInnerDisplay: cs(nbInner).display,
        nbInnerCenterX: nbInnerRect.left + nbInnerRect.width / 2,
        nbNavCenterX: nbNavRect.left + nbNavRect.width / 2,
        nbBrandLeft: nbBrandRect.left,
        nbInnerContentLeft: nbInnerRect.left + nbInnerPadL,
        nbActionsRight: nbActionsRect.right,
        nbInnerContentRight: nbInnerRect.right - nbInnerPadR,
      };
    });

    assert.ok(desktop.scrollWidth <= desktop.innerWidth, `[${mode} 1200px] no horizontal overflow`);
    assert.ok(Math.abs(desktop.standaloneFieldW - desktop.standaloneContainerW) <= 1, `[${mode}] standalone field full width`);

    assert.ok(Math.abs(desktop.gf1.top - desktop.gf2.top) < 1, `[${mode}] .sc-field grid items share one row`);
    assert.ok(Math.abs(desktop.gf1.width - desktop.gf2.width) <= 1, `[${mode}] .sc-field grid items equal width`);
    const expectedHalf = (desktop.fieldGridW - 15) / 2;
    assert.ok(Math.abs(desktop.gf1.width - expectedHalf) <= 2, `[${mode}] .sc-field width ~half grid (${desktop.gf1.width} vs ${expectedHalf})`);

    assert.ok(Math.abs(desktop.gg1.top - desktop.gg2.top) < 1, `[${mode}] .sc-field-group grid items share one row`);
    assert.ok(Math.abs(desktop.gg1.width - desktop.gg2.width) <= 1, `[${mode}] .sc-field-group grid items equal width`);

    assert.equal(desktop.tblDefThVa, "middle", `[${mode}] default table th vertical-align`);
    assert.equal(desktop.tblDefTdVa, "middle", `[${mode}] default table td vertical-align`);
    assert.equal(desktop.tblTopThVa, "top", `[${mode}] .sc-table-top th vertical-align`);
    assert.equal(desktop.tblTopTdVa, "top", `[${mode}] .sc-table-top td vertical-align`);

    assert.ok(desktop.bareDdMarginStart > 0, `[${mode}] bare <dl> dd keeps browser margin-inline-start`);

    assert.equal(desktop.dlBasicMarginTop, 0, `[${mode}] .sc-description-list margin-top 0`);
    assert.equal(desktop.dlBasicMarginBottom, 0, `[${mode}] .sc-description-list margin-bottom 0`);
    assert.equal(desktop.dlBasicDdMarginStart, 0, `[${mode}] .sc-description-list dd margin-inline-start 0`);
    assert.ok(Math.abs(desktop.dlBasicDtLeft - desktop.dlBasicDdLeft) <= 0.5, `[${mode}] .sc-description-list dd flush left with dt`);
    assert.equal(desktop.dlBasicDtTransform, "uppercase", `[${mode}] .sc-description-list dt uppercase`);
    assert.equal(desktop.dlBasicDtFontSize, 12, `[${mode}] .sc-description-list dt 12px`);
    assert.equal(desktop.dlBasicDt2MarginTop, 16, `[${mode}] .sc-description-list second dt margin-top 16px`);

    assert.equal(desktop.dlDivDt1BorderTop, 0, `[${mode}] .sc-description-list-divider first dt no border`);
    assert.equal(desktop.dlDivDt2BorderTop, 1, `[${mode}] .sc-description-list-divider second dt 1px border`);
    assert.equal(desktop.dlDivDt2PaddingTop, 16, `[${mode}] .sc-description-list-divider second dt padding-top 16px`);

    assert.ok(Math.abs(desktop.dlGridItems[0].top - desktop.dlGridItems[1].top) < 1, `[${mode}] #dl-grid items share one row`);
    assert.deepEqual(desktop.dlGridDds, ["0px", "0px"], `[${mode}] #dl-grid dd margin-inline-start 0px`);

    assert.equal(desktop.dlSt1MarginTop, 0, `[${mode}] #dl-stacked-1 margin-top 0px`);
    assert.equal(desktop.dlSt1MarginBottom, 20, `[${mode}] #dl-stacked-1 margin-bottom 20px`);
    assert.equal(desktop.dlSt2MarginBottom, 0, `[${mode}] #dl-stacked-2 (:last-child) margin-bottom 0px`);

    assert.equal(desktop.nbInnerDisplay, "grid", `[${mode} 1200px] .sc-navbar-center .sc-navbar-inner display: grid`);
    assert.ok(
      Math.abs(desktop.nbNavCenterX - desktop.nbInnerCenterX) <= 2,
      `[${mode} 1200px] .sc-navbar-center <nav> centered (${desktop.nbNavCenterX} vs ${desktop.nbInnerCenterX})`
    );
    assert.ok(
      Math.abs(desktop.nbBrandLeft - desktop.nbInnerContentLeft) <= 2,
      `[${mode} 1200px] .sc-navbar-center brand aligned start`
    );
    assert.ok(
      Math.abs(desktop.nbActionsRight - desktop.nbInnerContentRight) <= 2,
      `[${mode} 1200px] .sc-navbar-center actions aligned end`
    );

    // 375px layout checks
    await page.setViewportSize({ width: 375, height: 900 });
    await page.waitForTimeout(30);
    const mobile = await page.evaluate(() => {
      const r1 = document.getElementById("grid-field-1").getBoundingClientRect();
      const r2 = document.getElementById("grid-field-2").getBoundingClientRect();
      const gw = document.getElementById("field-grid").getBoundingClientRect().width;
      const nbInnerDisp = getComputedStyle(document.querySelector("#nb-center .sc-navbar-inner")).display;
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        r1: { bottom: r1.bottom, width: r1.width },
        r2: { top: r2.top, width: r2.width },
        gw,
        nbInnerDisp,
      };
    });
    assert.ok(mobile.scrollWidth <= mobile.innerWidth, `[${mode} 375px] no horizontal overflow`);
    assert.equal(mobile.nbInnerDisp, "flex", `[${mode} 375px] .sc-navbar-center falls back to flex`);
    assert.ok(mobile.r2.top > mobile.r1.bottom - 1, `[${mode} 375px] .sc-field grid items stack vertically`);
    assert.ok(Math.abs(mobile.r1.width - mobile.gw) <= 1, `[${mode} 375px] .sc-field 1 full width`);
    assert.ok(Math.abs(mobile.r2.width - mobile.gw) <= 1, `[${mode} 375px] .sc-field 2 full width`);

    // 6. [hidden] attribute checks
    const hiddenCheck = await page.evaluate(() => {
      const ids = ["hid-field-group", "hid-badge", "hid-flex", "hid-grid", "hid-button", "hid-card"];
      const hidden = ids.map((id) => {
        const el = document.getElementById(id);
        return {
          id,
          display: getComputedStyle(el).display,
          height: el.getBoundingClientRect().height,
        };
      });
      const untilFound = getComputedStyle(document.getElementById("hid-until-found")).display;
      return { hidden, untilFound };
    });
    for (const item of hiddenCheck.hidden) {
      assert.equal(item.display, "none", `[${mode}] #${item.id}[hidden] display must be none`);
      assert.equal(item.height, 0, `[${mode}] #${item.id}[hidden] height must be 0`);
    }
    assert.notEqual(
      hiddenCheck.untilFound,
      "none",
      `[${mode}] #hid-until-found[hidden="until-found"] must not be forced to display: none`
    );
  }

  console.log(`ALL CORE-POLISH TESTS PASSED (${browserName})`);
} finally {
  await browser.close();
}
