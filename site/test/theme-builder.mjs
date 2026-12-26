import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import * as playwright from "playwright";
import { SITE_DIR, getOutDir, getSlickCssDir } from "./helpers.mjs";
import { pathToFileURL } from "node:url";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

function startServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = (req.url || "/").split("?")[0];
      const fullPath = path.join(rootDir, cleanPath);
      const target =
        fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()
          ? fullPath
          : path.join(fullPath, "index.html");
      if (!fs.existsSync(target)) {
        res.statusCode = 404;
        res.end("Not found");
        return;
      }
      res.setHeader("Content-Type", MIME[path.extname(target)] || "application/octet-stream");
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

function normColor(str) {
  return String(str || "").trim().toLowerCase();
}

export async function runThemeBuilderChecks() {
  const errors = [];
  const outDir = getOutDir();
  const slickDir = getSlickCssDir();
  const cssPath = path.join(SITE_DIR, "theme-builder/theme-builder.css");
  const browserName = process.env.PLAYWRIGHT_BROWSER === "webkit" ? "webkit" : "chromium";
  const browserType = playwright[browserName];

  // 1. Raw CSS budget <= 4608 B
  let cssRawBytes = 0;
  if (!fs.existsSync(cssPath)) {
    errors.push(`Missing ${cssPath}`);
  } else {
    cssRawBytes = fs.statSync(cssPath).size;
    if (cssRawBytes > 4608) {
      errors.push(`theme-builder.css raw size ${cssRawBytes} B exceeds 4608 B budget.`);
    }
  }

  const { deriveTheme } = await import(
    pathToFileURL(path.join(slickDir, "scripts/theme-derive.mjs")).href
  );

  const server = await startServer(outDir);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  const tbUrl = `${baseUrl}/theme-builder/index.html`;

  const browser = await browserType.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];
    const badRequests = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("request", (req) => {
      const url = req.url();
      if (!url.startsWith(baseUrl) && !url.startsWith("data:") && !url.startsWith("blob:")) {
        badRequests.push(url);
      }
    });

    await page.goto(tbUrl, { waitUntil: "networkidle" });

    // 2. Live hex input
    await page.fill("#tb-primary-hex", "#0f766e");
    await page.fill("#tb-highlight-hex", "#e11d48");
    await page.waitForTimeout(300);

    const expectedCustom = deriveTheme({
      name: "harbor",
      primary: "#0f766e",
      highlight: "#e11d48",
      tint: 0.5,
      sidebar: "brand",
      ringFollows: "primary",
      radius: "0.625rem",
    });

    const liveVals = await page.evaluate(() => {
      const pv = document.getElementById("tb-preview");
      const priBtn = document.getElementById("tb-pv-primary");
      const hiBtn = document.getElementById("tb-pv-highlight");
      const card = document.getElementById("tb-pv-card");
      return {
        priToken: getComputedStyle(pv).getPropertyValue("--sc-primary").trim(),
        priBg: getComputedStyle(priBtn).backgroundColor,
        hiBg: getComputedStyle(hiBtn).backgroundColor,
        cardBg: getComputedStyle(card).backgroundColor,
        cssOut: document.getElementById("tb-css-output").textContent,
      };
    });

    if (normColor(liveVals.priToken) !== normColor(expectedCustom.tokens.light["--sc-primary"])) {
      errors.push(
        `Live --sc-primary mismatch: got "${liveVals.priToken}", expected "${expectedCustom.tokens.light["--sc-primary"]}"`
      );
    }

    // Check probe color equality in browser context for primary button bg
    const expectedPriRgb = await page.evaluate((hex) => {
      const d = document.createElement("div");
      d.style.backgroundColor = hex;
      document.body.append(d);
      const c = getComputedStyle(d).backgroundColor;
      d.remove();
      return c;
    }, expectedCustom.tokens.light["--sc-primary"]);

    if (liveVals.priBg !== expectedPriRgb) {
      errors.push(`Live primary button bg mismatch: got "${liveVals.priBg}", expected "${expectedPriRgb}"`);
    }

    // 3. Round-trip parity (light & dark) on blank page loading dist/slick.min.css + copied CSS
    const exportedCss = liveVals.cssOut;
    const rtPage = await context.newPage();
    await rtPage.goto(`${baseUrl}/index.html`, { waitUntil: "load" });
    const readBlankColors = async (mode) => {
      await rtPage.evaluate(
        ({ css, m }) => {
          document.head.innerHTML = `<link rel="stylesheet" id="rt-css" href="/assets/dist/slick.min.css"><style>${css}</style>`;
          document.documentElement.className = "";
          document.body.innerHTML = `<div id="host" data-sc-theme="harbor" class="${m === "dark" ? "sc-dark" : ""}"><div class="sc-card" id="c"><button class="sc-button" id="p">P</button><button class="sc-button sc-button-highlight" id="h">H</button></div></div>`;
          return new Promise((resolve) => {
            const lnk = document.getElementById("rt-css");
            const done = () => setTimeout(resolve, 250);
            if (lnk.sheet) done();
            else lnk.addEventListener("load", done, { once: true });
          });
        },
        { css: exportedCss, m: mode }
      );
      return rtPage.evaluate(() => ({
        priBg: getComputedStyle(document.getElementById("p")).backgroundColor,
        hiBg: getComputedStyle(document.getElementById("h")).backgroundColor,
        cardBg: getComputedStyle(document.getElementById("c")).backgroundColor,
      }));
    };

    const rtLight = await readBlankColors("light");
    if (rtLight.priBg !== liveVals.priBg || rtLight.hiBg !== liveVals.hiBg || rtLight.cardBg !== liveVals.cardBg) {
      errors.push(`Round-trip light mismatch: preview=${JSON.stringify(liveVals)}, blank=${JSON.stringify(rtLight)}`);
    }

    await page.click('[data-tb-mode="dark"]');
    await page.waitForTimeout(300);
    const liveDark = await page.evaluate(() => ({
      priBg: getComputedStyle(document.getElementById("tb-pv-primary")).backgroundColor,
      hiBg: getComputedStyle(document.getElementById("tb-pv-highlight")).backgroundColor,
      cardBg: getComputedStyle(document.getElementById("tb-pv-card")).backgroundColor,
    }));
    const rtDark = await readBlankColors("dark");
    if (rtDark.priBg !== liveDark.priBg || rtDark.hiBg !== liveDark.hiBg || rtDark.cardBg !== liveDark.cardBg) {
      errors.push(`Round-trip dark mismatch: preview=${JSON.stringify(liveDark)}, blank=${JSON.stringify(rtDark)}`);
    }
    await rtPage.close();

    // Switch back to light for sidebar brand toggle check
    await page.click('[data-tb-mode="light"]');
    await page.waitForTimeout(300);

    // 4. Sidebar brand toggle (light -> brand)
    await page.selectOption("#tb-sidebar", "light");
    await page.waitForTimeout(40);
    const sbLightBg = await page.evaluate(() =>
      getComputedStyle(document.querySelector(".tb-mini-sidebar")).backgroundColor
    );
    await page.selectOption("#tb-sidebar", "brand");
    await page.waitForTimeout(40);
    const sbBrand = await page.evaluate(() => {
      const pv = document.getElementById("tb-preview");
      const priHex = getComputedStyle(pv).getPropertyValue("--sc-primary").trim();
      const d = document.createElement("div");
      d.style.backgroundColor = priHex;
      document.body.append(d);
      const priRgb = getComputedStyle(d).backgroundColor;
      d.remove();
      return {
        sbBg: getComputedStyle(document.querySelector(".tb-mini-sidebar")).backgroundColor,
        priRgb,
      };
    });
    if (sbBrand.sbBg === sbLightBg) {
      errors.push("Sidebar background did not change when switching from light to brand.");
    }
    if (sbBrand.sbBg !== sbBrand.priRgb) {
      errors.push(`Brand sidebar bg "${sbBrand.sbBg}" does not match --sc-primary "${sbBrand.priRgb}".`);
    }

    // 5. Re-import from pasted CSS
    const cobaltCss = deriveTheme({
      name: "cobalt",
      primary: "#1d4ed8",
      highlight: "#f59e0b",
      tint: 0.25,
      ringFollows: "highlight",
      sidebar: "light",
      radius: "0.5rem",
    }).css;

    await page.click("#tb-import-open");
    await page.fill("#tb-import-input", cobaltCss);
    await page.click("#tb-import-apply");
    await page.waitForTimeout(300);

    const imported = await page.evaluate(() => ({
      name: document.getElementById("tb-name").value,
      primary: document.getElementById("tb-primary-hex").value,
      highlight: document.getElementById("tb-highlight-hex").value,
      tint: Number(document.getElementById("tb-tint").value),
      ring: document.getElementById("tb-ring").value,
      sidebar: document.getElementById("tb-sidebar").value,
      radius: document.getElementById("tb-radius").value,
      priBg: getComputedStyle(document.getElementById("tb-pv-primary")).backgroundColor,
    }));

    const expectedImported = {
      name: "cobalt",
      primary: "#1d4ed8",
      highlight: "#f59e0b",
      tint: 0.25,
      ring: "highlight",
      sidebar: "light",
      radius: "0.5rem",
    };
    for (const [k, v] of Object.entries(expectedImported)) {
      if (imported[k] !== v) {
        errors.push(`Import mismatch for "${k}": got ${JSON.stringify(imported[k])}, expected ${JSON.stringify(v)}`);
      }
    }

    // 6. Hash restore
    const savedUrl = page.url();
    if (!savedUrl.includes("#")) {
      errors.push("URL hash was not updated after state change.");
    } else {
      await page.goto("about:blank");
      await page.goto(savedUrl, { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      const restored = await page.evaluate(() => ({
        name: document.getElementById("tb-name").value,
        primary: document.getElementById("tb-primary-hex").value,
        highlight: document.getElementById("tb-highlight-hex").value,
        tint: Number(document.getElementById("tb-tint").value),
        ring: document.getElementById("tb-ring").value,
        sidebar: document.getElementById("tb-sidebar").value,
        radius: document.getElementById("tb-radius").value,
        priBg: getComputedStyle(document.getElementById("tb-pv-primary")).backgroundColor,
      }));
      for (const [k, v] of Object.entries(expectedImported)) {
        if (restored[k] !== v) {
          errors.push(`Hash restore mismatch for "${k}": got ${JSON.stringify(restored[k])}, expected ${JSON.stringify(v)}`);
        }
      }
      if (restored.priBg !== imported.priBg) {
        errors.push(`Hash restore preview primary bg mismatch: got "${restored.priBg}", expected "${imported.priBg}"`);
      }
    }

    // 7. Responsive overflow checks at 1280px & 375px
    for (const w of [1280, 375]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.waitForTimeout(40);
      const ov = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
      }));
      if (ov.sw > ov.iw) {
        errors.push(`Horizontal overflow at ${w}px: scrollWidth=${ov.sw} > innerWidth=${ov.iw}`);
      }
    }

    // 8. Advanced mode overrides, live Fail contrast, per-token Reset & Reset all
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.click('[data-tb-builder="advanced"]');
    await page.waitForTimeout(100);
    await page.fill('[data-tb-token="--sc-primary"]', "#0f766e");
    await page.fill('[data-tb-token="--sc-highlight"]', "#eab308");
    await page.fill('[data-tb-token="--sc-highlight-foreground"]', "#ffffff");
    await page.waitForTimeout(200);

    const advState = await page.evaluate(() => {
      const pv = document.getElementById("tb-preview");
      const summary = document.getElementById("tb-adv-summary").textContent;
      const failBadges = Array.from(document.querySelectorAll("#tb-contrast-list .sc-badge-destructive")).map(
        (el) => el.textContent.trim()
      );
      const priRowDot = document
        .querySelector('[data-tb-token="--sc-primary"]')
        .closest(".tb-token-row")
        .querySelector(".tb-dot-edited");
      return {
        priToken: getComputedStyle(pv).getPropertyValue("--sc-primary").trim(),
        summary,
        failBadges,
        dotVisible: priRowDot && !priRowDot.hidden,
        cssOut: document.getElementById("tb-css-output").textContent,
      };
    });

    if (normColor(advState.priToken) !== "#0f766e") {
      errors.push(`Advanced override --sc-primary mismatch: got "${advState.priToken}", expected "#0f766e"`);
    }
    if (!advState.summary.includes("3 overridden")) {
      errors.push(`Advanced summary did not show 3 overridden: "${advState.summary}"`);
    }
    if (!advState.dotVisible) {
      errors.push("Edited dot indicator not visible for overridden --sc-primary.");
    }
    if (!advState.failBadges.includes("Fail")) {
      errors.push(`Expected Fail contrast badge for #eab308/#ffffff, got ${JSON.stringify(advState.failBadges)}`);
    }
    if (!advState.cssOut.includes('"overrides"')) {
      errors.push("Exported CSS missing overrides in header.");
    }

    // Per-token reset clears Fail badge
    await page.click('[data-tb-reset="--sc-highlight-foreground"]');
    await page.waitForTimeout(150);
    const afterOneReset = await page.evaluate(() => ({
      summary: document.getElementById("tb-adv-summary").textContent,
      failCount: document.querySelectorAll("#tb-contrast-list .sc-badge-destructive").length,
    }));
    if (!afterOneReset.summary.includes("2 overridden")) {
      errors.push(`Expected 2 overridden after single reset, got "${afterOneReset.summary}"`);
    }
    if (afterOneReset.failCount !== 0) {
      errors.push(`Expected 0 Fail badges after resetting highlight-foreground, got ${afterOneReset.failCount}`);
    }

    // Brand-only export toggle + round-trip
    await page.click('[data-tb-scope="brand"]');
    await page.waitForTimeout(150);
    const brandCss = await page.evaluate(() => document.getElementById("tb-css-output").textContent);
    if (!brandCss.includes('"scope":"brand"')) {
      errors.push('Brand-only CSS missing "scope":"brand" header.');
    }
    if (!brandCss.includes("--sc-primary:")) {
      errors.push("Brand-only CSS missing --sc-primary.");
    }
    if (brandCss.includes("--sc-background:") || brandCss.includes("--sc-chart-1:")) {
      errors.push("Brand-only CSS must omit --sc-background and --sc-chart-1.");
    }

    // Import CSS & Hash restore preserve overrides + scope
    const ovHashUrl = page.url();
    await page.goto("about:blank");
    await page.goto(ovHashUrl, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    const ovRestored = await page.evaluate(() => ({
      builderPressed: document.querySelector('[data-tb-builder="advanced"]').getAttribute("aria-pressed"),
      scopePressed: document.querySelector('[data-tb-scope="brand"]').getAttribute("aria-pressed"),
      summary: document.getElementById("tb-adv-summary").textContent,
      cssOut: document.getElementById("tb-css-output").textContent,
    }));
    if (ovRestored.builderPressed !== "true" || ovRestored.scopePressed !== "true") {
      errors.push(`Hash restore did not preserve builder/scope: ${JSON.stringify(ovRestored)}`);
    }
    if (!ovRestored.summary.includes("2 overridden")) {
      errors.push(`Hash restore lost overrides: "${ovRestored.summary}"`);
    }
    if (!ovRestored.cssOut.includes('"scope":"brand"') || !ovRestored.cssOut.includes('"overrides"')) {
      errors.push("Hash restore CSS missing scope/overrides.");
    }

    // Import CSS round-trip with overrides + scope
    await page.click("#tb-reset-all");
    await page.click('[data-tb-scope="full"]');
    await page.waitForTimeout(100);
    await page.click("#tb-import-open");
    await page.fill("#tb-import-input", brandCss);
    await page.click("#tb-import-apply");
    await page.waitForTimeout(150);
    const reimportedOv = await page.evaluate(() => ({
      scopePressed: document.querySelector('[data-tb-scope="brand"]').getAttribute("aria-pressed"),
      summary: document.getElementById("tb-adv-summary").textContent,
    }));
    if (reimportedOv.scopePressed !== "true" || !reimportedOv.summary.includes("2 overridden")) {
      errors.push(`Import CSS lost scope/overrides: ${JSON.stringify(reimportedOv)}`);
    }

    // Responsive overflow with Advanced panel open at 1280px & 375px
    for (const w of [1280, 375]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.waitForTimeout(40);
      const ov = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
      }));
      if (ov.sw > ov.iw) {
        errors.push(`Advanced mode horizontal overflow at ${w}px: scrollWidth=${ov.sw} > innerWidth=${ov.iw}`);
      }
    }

    // Reset all clears overrides
    await page.click("#tb-reset-all");
    await page.waitForTimeout(100);
    const clearedSummary = await page.evaluate(() => document.getElementById("tb-adv-summary").textContent);
    if (!clearedSummary.includes("Derived")) {
      errors.push(`Reset all did not return to Derived state: "${clearedSummary}"`);
    }

    // 9. Errors & network hygiene
    for (const e of consoleErrors) errors.push(`console.error: ${e}`);
    for (const e of pageErrors) errors.push(`pageerror: ${e}`);
    for (const u of badRequests) errors.push(`External request forbidden: ${u}`);
  } finally {
    await browser.close();
    server.close();
  }

  return [
    {
      id: 13,
      name: `Theme builder (${browserName})`,
      pass: errors.length === 0,
      details: `theme-builder.css raw=${cssRawBytes} B (limit 4608 B), basic/advanced/overrides/brand-only/import/hash/responsive`,
      errors,
    },
  ];
}
