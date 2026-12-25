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
const jsGzip = gzipSync(readFileSync(resolve("dist/slick.min.js"))).length;
assert.ok(cssGzip <= budgets.css, `dist/slick.min.css gzip ${cssGzip} B exceeds ${budgets.css} B`);
assert.ok(jsGzip <= budgets.js, `dist/slick.min.js gzip ${jsGzip} B exceeds ${budgets.js} B`);
console.log(`PASS nav-mobile budgets (${browserName}): CSS ${cssGzip} B (/${budgets.css}), JS ${jsGzip} B (/${budgets.js})`);

const url = pathToFileURL(resolve("test/nav-mobile.html")).href;

const browser = await browserType.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 844 } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load" });

  // 1. Desktop .sc-navmenu checks across light & dark
  for (const mode of ["light", "dark"]) {
    await page.evaluate((m) => document.documentElement.classList.toggle("sc-dark", m === "dark"), mode);
    await page.setViewportSize({ width: 1200, height: 844 });
    await page.waitForTimeout(30);

    const deskBase = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
      mobToggleDisp: getComputedStyle(document.getElementById("mob-toggle")).display,
      mobBarDisp: getComputedStyle(document.getElementById("mob-bar")).display,
    }));
    assert.ok(deskBase.sw <= deskBase.iw, `[${mode} 1200px] no horizontal overflow`);
    assert.equal(deskBase.mobToggleDisp, "none", `[${mode} 1200px] .sc-mobile-toggle hidden on desktop`);
    assert.equal(deskBase.mobBarDisp, "none", `[${mode} 1200px] .sc-mobile-bar hidden on desktop`);

    // Open first item via click
    await page.click("#nm-t-1");
    await page.waitForTimeout(40);
    const open1 = await page.evaluate(() => {
      const it = document.getElementById("nm-1");
      const p = document.getElementById("nm-p-1");
      const t = document.getElementById("nm-t-1");
      const r = p.getBoundingClientRect();
      return {
        state: it.getAttribute("data-state"),
        expanded: t.getAttribute("aria-expanded"),
        disp: getComputedStyle(p).display,
        left: r.left,
        right: r.right,
      };
    });
    assert.equal(open1.state, "open", `[${mode}] nm-1 opens on click`);
    assert.equal(open1.expanded, "true", `[${mode}] nm-t-1 aria-expanded true`);
    assert.equal(open1.disp, "block", `[${mode}] nm-p-1 visible`);
    assert.ok(open1.left >= 0 && open1.right <= 1200, `[${mode}] nm-p-1 clamped inside viewport`);

    // Opening second closes first
    await page.click("#nm-t-2");
    await page.waitForTimeout(40);
    assert.equal(await page.locator("#nm-1").getAttribute("data-state"), null, `[${mode}] nm-1 closes when nm-2 opens`);
    assert.equal(await page.locator("#nm-2").getAttribute("data-state"), "open", `[${mode}] nm-2 opens`);

    // Escape closes and returns focus to toggle
    await page.keyboard.press("Escape");
    await page.waitForTimeout(40);
    assert.equal(await page.locator("#nm-2").getAttribute("data-state"), null, `[${mode}] Escape closes nm-2`);
    assert.equal(await page.evaluate(() => document.activeElement?.id), "nm-t-2", `[${mode}] Escape focuses nm-t-2`);

    // Click outside closes
    await page.click("#nm-t-1");
    await page.waitForTimeout(40);
    assert.equal(await page.locator("#nm-1").getAttribute("data-state"), "open", `[${mode}] nm-1 reopened`);
    await page.mouse.click(20, 400);
    await page.waitForTimeout(40);
    assert.equal(await page.locator("#nm-1").getAttribute("data-state"), null, `[${mode}] outside click closes nm-1`);
  }

  // 2. Dynamic DOM injection (delegation check for CMS/server-injected markup)
  await page.evaluate(() => {
    const nm = document.getElementById("nm");
    const li = document.createElement("li");
    li.className = "sc-navmenu-item";
    li.setAttribute("data-sc-navmenu-item", "");
    li.id = "nm-dyn";
    li.innerHTML = `<button class="sc-navbar-link sc-navmenu-trigger" type="button" data-sc-navmenu-toggle aria-expanded="false" id="nm-t-dyn">Dynamic</button><div class="sc-navmenu-panel"><a class="sc-navmenu-card" href="#dyn"><span class="sc-navmenu-title">Injected</span></a></div>`;
    nm.append(li);
  });
  await page.click("#nm-t-dyn");
  await page.waitForTimeout(40);
  assert.equal(await page.locator("#nm-dyn").getAttribute("data-state"), "open", "dynamically injected navmenu opens");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(30);

  // 3. Mobile checks at 375px
  for (const mode of ["light", "dark"]) {
    await page.evaluate((m) => document.documentElement.classList.toggle("sc-dark", m === "dark"), mode);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(40);

    const mobBase = await page.evaluate(() => {
      const tog = document.getElementById("mob-toggle");
      const bar = document.getElementById("mob-bar");
      const tr = tog.getBoundingClientRect();
      const br = bar.getBoundingClientRect();
      return {
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
        vh: window.innerHeight,
        togDisp: getComputedStyle(tog).display,
        togRight: tr.right,
        togBottom: tr.bottom,
        barDisp: getComputedStyle(bar).display,
        barBottom: br.bottom,
        barHeight: br.height,
      };
    });
    assert.ok(mobBase.sw <= mobBase.iw, `[${mode} 375px] no horizontal overflow`);
    assert.notEqual(mobBase.togDisp, "none", `[${mode} 375px] .sc-mobile-toggle visible`);
    assert.ok(Math.abs(mobBase.togRight - 355) <= 2, `[${mode} 375px] toggle anchored right: 20px (${mobBase.togRight})`);
    assert.ok(Math.abs(mobBase.togBottom - (mobBase.vh - 20)) <= 2, `[${mode} 375px] toggle anchored bottom: 20px (${mobBase.togBottom})`);
    assert.equal(mobBase.barDisp, "flex", `[${mode} 375px] .sc-mobile-bar visible`);
    assert.ok(Math.abs(mobBase.barBottom - mobBase.vh) <= 2, `[${mode} 375px] .sc-mobile-bar docked at bottom`);
    assert.ok(mobBase.barHeight >= 48, `[${mode} 375px] .sc-mobile-bar height >= 48px`);

    // Test floating toggle variant with #mob-bar hidden (sites pick one variant)
    await page.evaluate(() => {
      document.getElementById("mob-toggle").style.display = "";
      document.getElementById("mob-bar").style.display = "none";
    });
    await page.click("#mob-toggle");
    await page.waitForTimeout(200);
    const ovOpen = await page.evaluate(() => {
      const dlg = document.getElementById("mobile-menu");
      const cls = document.getElementById("mob-close");
      const dr = dlg.getBoundingClientRect();
      const cr = cls.getBoundingClientRect();
      return {
        open: dlg.open,
        dlgW: dr.width,
        dlgH: dr.height,
        scrollLocked: document.documentElement.classList.contains("sc-scroll-locked"),
        closeRight: cr.right,
        closeBottom: cr.bottom,
      };
    });
    assert.equal(ovOpen.open, true, `[${mode}] mobile overlay opens`);
    assert.ok(Math.abs(ovOpen.dlgW - 375) <= 1, `[${mode}] mobile overlay fills width`);
    assert.ok(Math.abs(ovOpen.dlgH - mobBase.vh) <= 1, `[${mode}] mobile overlay fills height`);
    assert.equal(ovOpen.scrollLocked, true, `[${mode}] body scroll locked while overlay open`);
    assert.ok(Math.abs(ovOpen.closeRight - mobBase.togRight) <= 2, `[${mode}] close button right matches toggle (${ovOpen.closeRight} vs ${mobBase.togRight})`);
    assert.ok(Math.abs(ovOpen.closeBottom - mobBase.togBottom) <= 2, `[${mode}] close button bottom matches toggle (${ovOpen.closeBottom} vs ${mobBase.togBottom})`);

    // Expand nested submenu
    await page.evaluate(() => { document.getElementById("mob-grp-1").open = false; });
    await page.click("#mob-sum-1");
    await page.waitForTimeout(40);
    assert.equal(await page.evaluate(() => document.getElementById("mob-grp-1").open), true, `[${mode}] submenu <details> opens`);
    assert.ok(
      await page.evaluate(() => document.getElementById("mob-sub-1").getBoundingClientRect().height > 0),
      `[${mode}] nested submenu visible`
    );

    // Close overlay
    await page.click("#mob-close");
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => document.getElementById("mobile-menu").open), false, `[${mode}] mobile overlay closes`);
    assert.equal(await page.evaluate(() => document.activeElement?.id), "mob-toggle", `[${mode}] focus restored to toggle`);

    // Open same overlay from .sc-mobile-bar Menu button (with floating toggle hidden)
    await page.evaluate(() => {
      document.getElementById("mob-toggle").style.display = "none";
      document.getElementById("mob-bar").style.display = "";
    });
    await page.click("#mob-bar-menu");
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => document.getElementById("mobile-menu").open), true, `[${mode}] .sc-mobile-bar opens overlay`);
    await page.click("#mob-close");
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      document.getElementById("mob-toggle").style.display = "";
      document.getElementById("mob-bar").style.display = "";
    });
  }

  console.log(`ALL NAV-MOBILE TESTS PASSED (${browserName})`);
} finally {
  await browser.close();
}
