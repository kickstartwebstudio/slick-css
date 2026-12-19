import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import * as playwright from "playwright";
import { checkVersionSync } from "../build.mjs";
import { contrastRatio } from "../scripts/theme-derive.mjs";

const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = playwright[browserName];
if (!browserType) throw new Error(`Unknown PLAYWRIGHT_BROWSER: ${browserName}`);

const VIEWPORTS = [375, 640, 960, 1200];
const budgets = JSON.parse(readFileSync(resolve("test/budgets.json"), "utf8"));
const MAX_GZIP_BYTES = budgets.css;

// Verify build.mjs version sync check fails when versions differ
{
  const dir = mkdtempSync(join(tmpdir(), "slick-ver-"));
  try {
    const tmpPkg = join(dir, "package.json");
    const tmpJs = join(dir, "slick.js");
    writeFileSync(tmpPkg, JSON.stringify({ version: "9.9.9" }), "utf8");
    writeFileSync(tmpJs, 'window.SlickCSS = { version: "0.0.1" };', "utf8");
    assert.throws(() => checkVersionSync(tmpPkg, tmpJs), /Version mismatch/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
console.log("PASS build version sync check");

function approxEqual(actual, expected, tolerance, label) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} (±${tolerance}), got ${actual}`
  );
}

// 10. Check gzipped size budget
const minCss = readFileSync(resolve("dist/slick.min.css"));
const gzipBytes = gzipSync(minCss).length;
assert.ok(
  gzipBytes <= MAX_GZIP_BYTES,
  `dist/slick.min.css gzipped size ${gzipBytes} B exceeds ${MAX_GZIP_BYTES} B`
);
console.log(
  `PASS phase-2 size budget: dist/slick.min.css is ${gzipBytes} B gzipped (limit ${MAX_GZIP_BYTES} B)`
);

mkdirSync(resolve("test/screenshots"), { recursive: true });

const browser = await browserType.launch();
const dashboardUrl = pathToFileURL(resolve("test/dashboard.html")).href;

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

async function measureSwitch(page) {
  return page.evaluate(() => {
    const el = document.getElementById("s-marketing");
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const before = getComputedStyle(el, "::before");

    const borderLeft = parseFloat(cs.borderLeftWidth);
    const borderTop = parseFloat(cs.borderTopWidth);
    const left = parseFloat(before.left);
    const top = parseFloat(before.top);
    const width = parseFloat(before.width);
    const height = parseFloat(before.height);

    let tx = 0;
    let ty = 0;
    if (before.transform && before.transform !== "none") {
      const m = new DOMMatrixReadOnly(before.transform);
      tx = m.m41;
      ty = m.m42;
    }

    const thumbLeft = rect.left + borderLeft + left + tx;
    const thumbTop = rect.top + borderTop + top + ty;
    const thumbRight = thumbLeft + width;
    const thumbBottom = thumbTop + height;

    return {
      bg: cs.backgroundColor,
      track: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
      thumb: { left: thumbLeft, top: thumbTop, right: thumbRight, bottom: thumbBottom },
    };
  });
}

try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  for (const mode of ["light", "dark"]) {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto(dashboardUrl, { waitUntil: "load" });

    if (mode === "dark") {
      await page.click("#theme-toggle");
      await page.waitForFunction(
        () =>
          document.documentElement.classList.contains("sc-dark") &&
          document.getAnimations().every((a) => a.playState !== "running"),
        null,
        { timeout: 3000 }
      );
      const isDark = await page.evaluate(() =>
        document.documentElement.classList.contains("sc-dark")
      );
      assert.equal(isDark, true, "dark mode class .sc-dark should be active");
    }

    // Check color-scheme matches active theme
    const colorScheme = await page.evaluate(() =>
      getComputedStyle(document.documentElement).colorScheme
    );
    assert.equal(colorScheme, mode, `[${mode}] html color-scheme should be ${mode}`);

    // Take 1200px screenshot
    await page.screenshot({
      path: resolve(`test/screenshots/dashboard-${mode}.png`),
      fullPage: true,
    });

    // 1. Computed heights
    const heights = await page.evaluate(() => {
      const h = (sel) => document.querySelector(sel).getBoundingClientRect().height;
      const iconRect = document.querySelector(".sc-button-icon").getBoundingClientRect();
      return {
        name: h("#name"),
        roleTrigger: h(".sc-listbox-trigger"),
        tzNative: h("#tz"),
        buttonDefault: h("#button-gallery .sc-button"),
        inputGroup: h(".sc-input-group"),
        buttonSmall: h(".sc-button-small"),
        buttonLarge: h(".sc-button-large"),
        iconWidth: iconRect.width,
        iconHeight: iconRect.height,
      };
    });
    approxEqual(heights.name, 36, 0.5, `[${mode}] #name height`);
    approxEqual(heights.roleTrigger, 36, 0.5, `[${mode}] .sc-listbox-trigger height`);
    approxEqual(heights.tzNative, 36, 0.5, `[${mode}] #tz native select height`);
    approxEqual(heights.buttonDefault, 36, 0.5, `[${mode}] .sc-button height`);
    approxEqual(heights.inputGroup, 36, 0.5, `[${mode}] .sc-input-group height`);
    approxEqual(heights.buttonSmall, 32, 0.5, `[${mode}] .sc-button-small height`);
    approxEqual(heights.buttonLarge, 40, 0.5, `[${mode}] .sc-button-large height`);
    approxEqual(heights.iconWidth, 36, 0.5, `[${mode}] .sc-button-icon width`);
    approxEqual(heights.iconHeight, 36, 0.5, `[${mode}] .sc-button-icon height`);

    // 1b. Input-group addon WCAG AA contrast (>= 4.5:1)
    const addonColors = await page.evaluate(() => {
      const el = document.querySelector(".sc-input-group-addon");
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const toRgb = (cssColor) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = "rgba(0,0,0,0)";
        ctx.fillStyle = cssColor;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        return "#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("");
      };
      const cs = getComputedStyle(el);
      return { fg: toRgb(cs.color), bg: toRgb(cs.backgroundColor) };
    });
    const addonRatio = contrastRatio(addonColors.fg, addonColors.bg);
    assert.ok(
      addonRatio >= 4.5,
      `[${mode}] .sc-input-group-addon contrast ${addonRatio.toFixed(2)}:1 (${addonColors.fg} on ${addonColors.bg}) must be >= 4.5:1`
    );

    // Role custom select interaction: selecting Admin updates hidden input and trigger text
    await page.click(".sc-listbox-trigger");
    await page.waitForFunction(
      () => document.querySelector(".sc-listbox").getAttribute("data-state") === "open"
    );
    await page.click('.sc-listbox-option[data-value="admin"]');
    const roleAfter = await page.evaluate(() => ({
      val: document.querySelector('input[name="role"]').value,
      text: document.querySelector(".sc-listbox-value").textContent.trim(),
    }));
    assert.equal(roleAfter.val, "admin", `[${mode}] role hidden input should be admin`);
    assert.equal(roleAfter.text, "Admin", `[${mode}] role trigger text should be Admin`);

    // 2. Border colors for #email (invalid) and #name (normal)
    const destructiveColor = await resolveTokenColor(page, "--sc-destructive");
    const inputColor = await resolveTokenColor(page, "--sc-input");
    const primaryColor = await resolveTokenColor(page, "--sc-primary");

    const borders = await page.evaluate(() => ({
      email: getComputedStyle(document.getElementById("email")).borderTopColor,
      name: getComputedStyle(document.getElementById("name")).borderTopColor,
    }));
    assert.equal(borders.email, destructiveColor, `[${mode}] #email border should be --sc-destructive`);
    assert.equal(borders.name, inputColor, `[${mode}] #name border should be --sc-input`);

    // 3. Focus #name via keyboard: box-shadow is not none, outline-style is none
    await page.focus("#theme-toggle");
    await page.keyboard.press("Tab");
    await page.waitForFunction(
      () =>
        document.activeElement?.id === "name" &&
        getComputedStyle(document.activeElement).boxShadow !== "none",
      null,
      { timeout: 3000 }
    );
    const focusInfo = await page.evaluate(() => {
      const el = document.activeElement;
      const cs = getComputedStyle(el);
      return { id: el.id, boxShadow: cs.boxShadow, outlineStyle: cs.outlineStyle };
    });
    assert.equal(focusInfo.id, "name", `[${mode}] Tab from #theme-toggle should focus #name`);
    assert.notEqual(focusInfo.boxShadow, "none", `[${mode}] #name focus box-shadow should not be none`);
    assert.equal(focusInfo.outlineStyle, "none", `[${mode}] #name focus outline-style should be none`);
    await page.evaluate(() => document.activeElement.blur());

    // 4. #email-error is visible and has destructive color
    const errorInfo = await page.evaluate(() => {
      const el = document.getElementById("email-error");
      const rect = el.getBoundingClientRect();
      return {
        visible: rect.width > 0 && rect.height > 0,
        color: getComputedStyle(el).color,
      };
    });
    assert.equal(errorInfo.visible, true, `[${mode}] #email-error should be visible`);
    assert.equal(errorInfo.color, destructiveColor, `[${mode}] #email-error should use --sc-destructive`);

    // 5. Switch: toggle #s-marketing, thumb inside track with equal left/right gaps (±0.75px)
    const swOff = await measureSwitch(page);
    assert.equal(swOff.bg, inputColor, `[${mode}] unchecked switch bg should be --sc-input`);
    assert.ok(swOff.thumb.left >= swOff.track.left, `[${mode}] switch off thumb left inside track`);
    assert.ok(swOff.thumb.right <= swOff.track.right, `[${mode}] switch off thumb right inside track`);
    assert.ok(swOff.thumb.top >= swOff.track.top, `[${mode}] switch off thumb top inside track`);
    assert.ok(swOff.thumb.bottom <= swOff.track.bottom, `[${mode}] switch off thumb bottom inside track`);
    const offLeftGap = swOff.thumb.left - swOff.track.left;

    await page.click("#s-marketing");
    await page.waitForFunction(
      (expectedBg) => {
        const el = document.getElementById("s-marketing");
        return (
          getComputedStyle(el).backgroundColor === expectedBg &&
          el.getAnimations({ subtree: true }).every((a) => a.playState !== "running")
        );
      },
      primaryColor,
      { timeout: 3000 }
    );
    const swOn = await measureSwitch(page);
    assert.equal(swOn.bg, primaryColor, `[${mode}] checked switch bg should be --sc-primary`);
    assert.ok(swOn.thumb.left >= swOn.track.left, `[${mode}] switch on thumb left inside track`);
    assert.ok(swOn.thumb.right <= swOn.track.right, `[${mode}] switch on thumb right inside track`);
    assert.ok(swOn.thumb.top >= swOn.track.top, `[${mode}] switch on thumb top inside track`);
    assert.ok(swOn.thumb.bottom <= swOn.track.bottom, `[${mode}] switch on thumb bottom inside track`);
    const onRightGap = swOn.track.right - swOn.thumb.right;
    approxEqual(onRightGap, offLeftGap, 0.75, `[${mode}] switch equal left (off) and right (on) gaps`);

    // Toggle back off
    await page.click("#s-marketing");
    await page.waitForFunction(
      (expectedBg) => {
        const el = document.getElementById("s-marketing");
        return (
          getComputedStyle(el).backgroundColor === expectedBg &&
          el.getAnimations({ subtree: true }).every((a) => a.playState !== "running")
        );
      },
      inputColor,
      { timeout: 3000 }
    );

    // 6. Checkbox #n-mentions checked (::after opacity 1) and #n-reports unchecked (::after opacity 0)
    const checkboxes = await page.evaluate(() => ({
      mentionsChecked: document.getElementById("n-mentions").checked,
      mentionsOpacity: getComputedStyle(document.getElementById("n-mentions"), "::after").opacity,
      reportsChecked: document.getElementById("n-reports").checked,
      reportsOpacity: getComputedStyle(document.getElementById("n-reports"), "::after").opacity,
    }));
    assert.equal(checkboxes.mentionsChecked, true, `[${mode}] #n-mentions should be checked`);
    assert.equal(checkboxes.mentionsOpacity, "1", `[${mode}] #n-mentions::after opacity should be 1`);
    assert.equal(checkboxes.reportsChecked, false, `[${mode}] #n-reports should be unchecked`);
    assert.equal(checkboxes.reportsOpacity, "0", `[${mode}] #n-reports::after opacity should be 0`);

    // 7. Radios: only one of plan checked; clicking #plan-pro unchecks #plan-free; disabled #plan-team does nothing
    const getPlanState = () =>
      page.evaluate(() => ({
        free: document.getElementById("plan-free").checked,
        pro: document.getElementById("plan-pro").checked,
        team: document.getElementById("plan-team").checked,
      }));
    const initialPlan = await getPlanState();
    assert.deepEqual(initialPlan, { free: true, pro: false, team: false }, `[${mode}] initial radio state`);

    await page.click("#plan-pro");
    const afterPro = await getPlanState();
    assert.deepEqual(afterPro, { free: false, pro: true, team: false }, `[${mode}] clicking #plan-pro unchecks #plan-free`);

    await page.click("#plan-team", { force: true });
    const afterTeam = await getPlanState();
    assert.deepEqual(afterTeam, { free: false, pro: true, team: false }, `[${mode}] clicking disabled #plan-team does nothing`);

    // 8 & 9. Responsive checks at 375, 640, 960, 1200px
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await page.evaluate(() => {
        const nameRect = document.getElementById("name").getBoundingClientRect();
        const emailRect = document.getElementById("email").getBoundingClientRect();
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          nameTop: nameRect.top,
          emailTop: emailRect.top,
        };
      });
      assert.ok(
        layout.scrollWidth <= layout.innerWidth,
        `[${mode} ${width}px] horizontal scroll detected: scrollWidth=${layout.scrollWidth} > innerWidth=${layout.innerWidth}`
      );
      if (width >= 640) {
        approxEqual(layout.emailTop, layout.nameTop, 0.5, `[${mode} ${width}px] #name and #email on one row`);
      } else {
        assert.ok(
          layout.emailTop > layout.nameTop + 20,
          `[${mode} ${width}px] #name and #email should stack below 640px (nameTop=${layout.nameTop}, emailTop=${layout.emailTop})`
        );
      }
    }

    console.log(`PASS dashboard.html (${mode})`);
  }

  assert.equal(errors.length, 0, `Unexpected dashboard.html errors:\n${errors.join("\n")}`);
} finally {
  await browser.close();
}

console.log("ALL FORM TESTS PASSED");
