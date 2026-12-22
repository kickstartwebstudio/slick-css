import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import * as playwright from "playwright";
import { contrastRatio } from "../scripts/theme-derive.mjs";

const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = playwright[browserName];
if (!browserType) throw new Error(`Unknown PLAYWRIGHT_BROWSER: ${browserName}`);

const budgets = JSON.parse(readFileSync(resolve("test/budgets.json"), "utf8"));
const cssGzip = gzipSync(readFileSync(resolve("dist/slick.min.css"))).length;
const jsGzip = gzipSync(readFileSync(resolve("dist/slick.min.js"))).length;
assert.ok(cssGzip <= budgets.css, `dist/slick.min.css gzip ${cssGzip} B exceeds ${budgets.css} B`);
assert.ok(jsGzip <= budgets.js, `dist/slick.min.js gzip ${jsGzip} B exceeds ${budgets.js} B`);
console.log(`PASS nav-overlays budgets (${browserName}): CSS ${cssGzip} B (/${budgets.css}), JS ${jsGzip} B (/${budgets.js})`);

const url = pathToFileURL(resolve("test/nav-overlays.html")).href;

const browser = await browserType.launch();
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load" });

  // 1. Navbar sticky, flex, and overflow checks at 1200px & 375px
  for (const w of [1200, 375]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForTimeout(30);
    const nav = await page.evaluate(() => {
      const hdr = document.getElementById("nav-hdr");
      const cs = getComputedStyle(hdr);
      const inner = hdr.querySelector(".sc-navbar-inner");
      return {
        pos: cs.position,
        z: cs.zIndex,
        innerDisp: getComputedStyle(inner).display,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    });
    assert.equal(nav.pos, "sticky", `[${w}px] .sc-navbar-sticky position`);
    assert.equal(nav.z, "20", `[${w}px] .sc-navbar-sticky z-index`);
    assert.equal(nav.innerDisp, "flex", `[${w}px] .sc-navbar-inner display`);
    assert.ok(nav.scrollWidth <= nav.innerWidth, `[${w}px] no horizontal overflow`);
  }
  await page.setViewportSize({ width: 1200, height: 900 });

  // 2. Menubar: click opens, hover switches while open, ArrowRight/Left switches & focuses first item, Escape closes
  await page.click("#mb-t-1");
  await page.waitForTimeout(180);
  assert.equal(await page.locator("#mb-dd-1").getAttribute("data-state"), "open", "menubar 1 opens on click");
  await page.hover("#mb-t-2");
  await page.waitForTimeout(180);
  assert.equal(await page.locator("#mb-dd-2").getAttribute("data-state"), "open", "menubar switches to 2 on hover");
  assert.equal(await page.locator("#mb-dd-1").getAttribute("data-state"), "closed", "menubar closes 1 on hover");
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(180);
  assert.equal(await page.locator("#mb-dd-1").getAttribute("data-state"), "open", "ArrowLeft switches back to 1");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "mb-item-1", "ArrowLeft focuses first item");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(180);
  assert.equal(await page.locator("#mb-dd-1").getAttribute("data-state"), "closed", "Escape closes menubar dropdown");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "mb-t-1", "Escape restores focus to trigger");

  // 3. Alert Dialog: backdrop click & Escape do NOT close; [data-sc-close] DOES close
  await page.click("#adlg-open");
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(() => document.getElementById("adlg").open), true, "alert dialog opens");
  await page.mouse.click(5, 5);
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(() => document.getElementById("adlg").open), true, "alert dialog ignores backdrop click");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(() => document.getElementById("adlg").open), true, "alert dialog ignores Escape");
  await page.click("#adlg-cancel");
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(() => document.getElementById("adlg").open), false, "alert dialog closes on [data-sc-close]");

  // 4. Sheets dock to right, left, bottom edges and close on Escape
  for (const [btnId, dlgId, edge] of [
    ["#sh-right-open", "sh-right", "right"],
    ["#sh-left-open", "sh-left", "left"],
    ["#sh-bottom-open", "sh-bottom", "bottom"],
  ]) {
    await page.click(btnId);
    await page.waitForFunction(
      (id) => {
        const el = document.getElementById(id);
        return el.open && getComputedStyle(el).transform === "none";
      },
      dlgId,
      { timeout: 1500 }
    );
    const info = await page.evaluate((id) => {
      const el = document.getElementById(id);
      const r = el.getBoundingClientRect();
      return { open: el.open, r, iw: window.innerWidth, ih: window.innerHeight };
    }, dlgId);
    assert.equal(info.open, true, `${dlgId} opens`);
    if (edge === "right") assert.ok(Math.abs(info.r.right - info.iw) <= 1, `${dlgId} docks right (right=${info.r.right}, iw=${info.iw})`);
    if (edge === "left") assert.ok(Math.abs(info.r.left) <= 1, `${dlgId} docks left (left=${info.r.left})`);
    if (edge === "bottom") assert.ok(Math.abs(info.r.bottom - info.ih) <= 1, `${dlgId} docks bottom (bottom=${info.r.bottom}, ih=${info.ih})`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(240);
    assert.equal(await page.evaluate((id) => document.getElementById(id).open, dlgId), false, `${dlgId} closes on Escape`);
  }

  // 5. Popover: opens, stays open when clicking inner input, closes on Escape & outside click
  await page.click("#pop-toggle");
  await page.waitForTimeout(180);
  assert.equal(await page.locator("#pop").getAttribute("data-state"), "open", "popover opens");
  await page.click("#pop-q");
  assert.equal(await page.locator("#pop").getAttribute("data-state"), "open", "popover stays open on inner input click");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(180);
  assert.equal(await page.locator("#pop").getAttribute("data-state"), "closed", "popover closes on Escape");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "pop-toggle", "popover Escape restores focus");
  await page.click("#pop-toggle");
  await page.waitForTimeout(180);
  await page.mouse.click(5, 5);
  await page.waitForTimeout(180);
  assert.equal(await page.locator("#pop").getAttribute("data-state"), "closed", "popover closes on outside click");

  // 6. Tooltip ::after visibility on hover
  await page.hover("#tt-btn");
  await page.waitForTimeout(160);
  const tt = await page.evaluate(() => {
    const cs = getComputedStyle(document.getElementById("tt-btn"), "::after");
    return { content: cs.content, opacity: cs.opacity, visibility: cs.visibility };
  });
  assert.ok(tt.content.includes("Copy link"), "tooltip content reads data-sc-tooltip");
  assert.equal(tt.opacity, "1", "tooltip ::after visible on hover");
  assert.equal(tt.visibility, "visible", "tooltip ::after visibility visible on hover");

  // 7. Primitive styles + WCAG AA contrast (>= 4.5:1) in light & dark
  for (const mode of ["light", "dark"]) {
    await page.evaluate((d) => document.documentElement.classList.toggle("sc-dark", d), mode === "dark");
    await page.waitForTimeout(240);
    const check = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const parseColor = (str) => {
        if (!str || str === "transparent" || str === "rgba(0, 0, 0, 0)") return [0, 0, 0, 0];
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = "rgba(0,0,0,0)";
        ctx.fillStyle = str;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3] / 255];
      };
      const over = (fg, bg) => {
        const a = fg[3];
        if (a >= 0.999) return [fg[0], fg[1], fg[2], 1];
        if (a <= 0.001) return bg;
        const oa = a + bg[3] * (1 - a);
        return [(fg[0] * a + bg[0] * bg[3] * (1 - a)) / oa, (fg[1] * a + bg[1] * bg[3] * (1 - a)) / oa, (fg[2] * a + bg[2] * bg[3] * (1 - a)) / oa, oa];
      };
      const hex = (c) => "#" + [c[0], c[1], c[2]].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
      const effBg = (el) => {
        const chain = [];
        for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) chain.push(cur);
        chain.reverse();
        let bg = [255, 255, 255, 1];
        for (const n of chain) {
          const c = parseColor(getComputedStyle(n).backgroundColor);
          if (c[3] > 0) bg = over(c, bg);
        }
        return bg;
      };
      const ids = ["al-default", "al-destr", "acc-t-1", "av-md", "empty-title", "empty-desc"];
      const pairs = ids.map((id) => {
        const el = document.getElementById(id);
        const fg = over(parseColor(getComputedStyle(el).color), effBg(el));
        const bg = effBg(el);
        return { id, fg: hex(fg), bg: hex(bg) };
      });
      return {
        pairs,
        progW: getComputedStyle(document.getElementById("prog-bar")).width,
        sepH: getComputedStyle(document.getElementById("sep-h")).height,
        spAnim: getComputedStyle(document.getElementById("sp-md")).animationName,
        skelAnim: getComputedStyle(document.getElementById("skel")).animationName,
      };
    });

    for (const p of check.pairs) {
      const r = contrastRatio(p.fg, p.bg);
      assert.ok(r >= 4.5, `[${mode}] #${p.id} contrast ${r.toFixed(2)}:1 (${p.fg} on ${p.bg}) must be >= 4.5:1`);
    }
    assert.notEqual(check.progW, "0px", `[${mode}] .sc-progress-bar width`);
    assert.equal(check.sepH, "1px", `[${mode}] .sc-separator height`);
    assert.ok(check.spAnim && check.spAnim !== "none", `[${mode}] .sc-spinner animates`);
    assert.ok(check.skelAnim && check.skelAnim !== "none", `[${mode}] .sc-skeleton animates`);
  }

  console.log(`ALL NAV-OVERLAYS TESTS PASSED (${browserName})`);
} finally {
  await browser.close();
}
