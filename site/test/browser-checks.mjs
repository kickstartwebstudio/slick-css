import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, webkit } from "playwright";
import {
  getOutDir,
  getSlickCssDir,
  assertSlickCssReady,
  walkFiles,
} from "./helpers.mjs";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function startStaticServer(outDir) {
  const rootAbs = path.resolve(outDir);
  const server = http.createServer((req, res) => {
    const rawUrl = (req.url || "/").split("?")[0];
    let relPath = rawUrl;
    if (relPath === "/slick-css" || relPath === "/slick-css/") {
      relPath = "/index.html";
    } else if (relPath.startsWith("/slick-css/")) {
      relPath = relPath.slice("/slick-css".length);
    } else if (relPath === "/") {
      relPath = "/index.html";
    }

    const decoded = decodeURIComponent(relPath).replace(/^\/+/, "");
    const target = path.resolve(rootAbs, decoded);
    if (!target.startsWith(rootAbs) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(target).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function rgbToHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

async function auditPageHygiene(page, rel, mode, contrastRatio, browserName) {
  const errors = [];

  await page.evaluate(async (isDark) => {
    document.documentElement.classList.toggle("sc-dark", isDark);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const anims =
      typeof document.getAnimations === "function"
        ? document.getAnimations().filter((a) => {
            if (typeof CSSTransition !== "undefined") return a instanceof CSSTransition;
            const timing = a.effect && a.effect.getTiming ? a.effect.getTiming() : null;
            return timing && timing.iterations !== Infinity;
          })
        : [];
    if (anims.length) {
      await Promise.all(anims.map((a) => a.finished.catch(() => {})));
    }
    await new Promise((r) => requestAnimationFrame(r));
  }, mode === "dark");

  const report = await page.evaluate(() => {
    const out = {
      lang: document.documentElement.getAttribute("lang") || "",
      title: document.title || "",
      metaDesc:
        document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
      h1Count: document.querySelectorAll("h1").length,
      headingSkips: [],
      missingLandmarks: [],
      missingAlt: [],
      unnamedButtons: [],
      unhiddenSvgs: [],
      contrastSamples: [],
    };

    // Heading hierarchy check (visible headings outside closed dialogs)
    const isVisibleEl = (el) => {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest("dialog:not([open]), [hidden], [inert]")) return false;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    const headings = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).filter(
      isVisibleEl
    );
    let prev = 0;
    for (const h of headings) {
      const lvl = parseInt(h.tagName[1], 10);
      if (prev > 0 && lvl > prev + 1) {
        out.headingSkips.push(`h${prev} -> h${lvl} ("${h.textContent.trim().slice(0, 40)}")`);
      }
      prev = lvl;
    }

    // Landmarks
    for (const tag of ["header", "nav", "main", "footer"]) {
      if (!document.querySelector(tag)) {
        out.missingLandmarks.push(tag);
      }
    }

    // Images alt
    for (const img of document.querySelectorAll("img")) {
      if (!img.hasAttribute("alt")) {
        out.missingAlt.push(img.getAttribute("src") || "(inline img)");
      }
    }

    // Buttons accessible names
    for (const btn of document.querySelectorAll('button, [role="button"]')) {
      if (btn.closest("dialog:not([open]), [hidden]")) continue;
      const ariaLabel = (btn.getAttribute("aria-label") || "").trim();
      const labelledBy = btn.getAttribute("aria-labelledby");
      const text = (btn.textContent || "").trim();
      if (!ariaLabel && !labelledBy && !text) {
        out.unnamedButtons.push(btn.outerHTML.slice(0, 100));
      }
    }

    // Decorative SVGs must have aria-hidden="true" unless role="img" with label
    for (const svg of document.querySelectorAll("svg")) {
      if (svg.closest("dialog:not([open]), [hidden]")) continue;
      const hidden = svg.getAttribute("aria-hidden") === "true";
      const isImg =
        svg.getAttribute("role") === "img" &&
        Boolean((svg.getAttribute("aria-label") || "").trim() || svg.querySelector("title"));
      if (!hidden && !isImg) {
        out.unhiddenSvgs.push(svg.outerHTML.slice(0, 100));
      }
    }

    // Color resolver via 1x1 canvas (handles oklch, color(srgb ...), color-mix, rgba identically)
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const colorCache = new Map();

    const parseColor = (cssColor) => {
      if (!cssColor || cssColor === "transparent" || cssColor === "rgba(0, 0, 0, 0)") {
        return [0, 0, 0, 0];
      }
      if (colorCache.has(cssColor)) return colorCache.get(cssColor);
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "rgba(0,0,0,0)";
      ctx.fillStyle = cssColor;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      const res = [d[0], d[1], d[2], d[3] / 255];
      colorCache.set(cssColor, res);
      return res;
    };

    const compositeOver = (fg, bg) => {
      const a = fg[3];
      if (a >= 0.999) return [fg[0], fg[1], fg[2], 1];
      if (a <= 0.001) return bg;
      const outA = a + bg[3] * (1 - a);
      if (outA <= 0) return [255, 255, 255, 1];
      return [
        (fg[0] * a + bg[0] * bg[3] * (1 - a)) / outA,
        (fg[1] * a + bg[1] * bg[3] * (1 - a)) / outA,
        (fg[2] * a + bg[2] * bg[3] * (1 - a)) / outA,
        outA,
      ];
    };

    const effectiveBg = (el) => {
      const chain = [];
      let cur = el;
      while (cur && cur.nodeType === 1) {
        chain.push(cur);
        cur = cur.parentElement;
      }
      chain.reverse();
      let bg = [255, 255, 255, 1];
      for (const node of chain) {
        const cs = getComputedStyle(node);
        const c = parseColor(cs.backgroundColor);
        if (c[3] > 0) {
          bg = compositeOver(c, bg);
        }
      }
      return bg;
    };

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    let node;
    while ((node = walker.nextNode())) {
      const txt = node.nodeValue.trim();
      if (!txt) continue;
      const el = node.parentElement;
      if (!el || seen.has(el)) continue;
      seen.add(el);
      if (!isVisibleEl(el)) continue;
      if (el.closest(":disabled, [aria-disabled='true']")) continue;

      // Skip elements with reduced opacity from disabled ancestor
      let disabledOpacity = false;
      let p = el;
      while (p && p.nodeType === 1) {
        if (p.matches(":disabled, [aria-disabled='true']")) {
          disabledOpacity = true;
          break;
        }
        p = p.parentElement;
      }
      if (disabledOpacity) continue;

      const cs = getComputedStyle(el);
      const fgRaw = parseColor(cs.color);
      const bg = effectiveBg(el);
      const fg = compositeOver(fgRaw, bg);
      const fontSize = parseFloat(cs.fontSize) || 16;
      const fontWeight = parseInt(cs.fontWeight, 10) || 400;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);

      out.contrastSamples.push({
        fg: [fg[0], fg[1], fg[2]],
        bg: [bg[0], bg[1], bg[2]],
        isLarge,
        text: txt.slice(0, 35),
        tag: el.tagName.toLowerCase(),
        cls: (typeof el.className === "string" ? el.className : "").slice(0, 50),
      });
    }

    return out;
  });

  if (!report.lang) errors.push(`${rel} [${mode}]: missing html[lang]`);
  if (!report.title.trim()) errors.push(`${rel} [${mode}]: empty <title>`);
  if (!report.metaDesc.trim()) errors.push(`${rel} [${mode}]: missing <meta name="description">`);
  if (report.h1Count !== 1) errors.push(`${rel} [${mode}]: expected 1 <h1>, found ${report.h1Count}`);
  for (const s of report.headingSkips) errors.push(`${rel} [${mode}]: skipped heading level (${s})`);
  if (report.missingLandmarks.length) {
    errors.push(`${rel} [${mode}]: missing landmarks (${report.missingLandmarks.join(", ")})`);
  }
  for (const img of report.missingAlt) errors.push(`${rel} [${mode}]: img missing alt (${img})`);
  for (const btn of report.unnamedButtons) errors.push(`${rel} [${mode}]: unnamed button (${btn})`);
  for (const svg of report.unhiddenSvgs) errors.push(`${rel} [${mode}]: decorative SVG missing aria-hidden="true" (${svg})`);

  let checkedSamples = 0;
  for (const s of report.contrastSamples) {
    checkedSamples += 1;
    const fgHex = rgbToHex(s.fg[0], s.fg[1], s.fg[2]);
    const bgHex = rgbToHex(s.bg[0], s.bg[1], s.bg[2]);
    const ratio = contrastRatio(fgHex, bgHex);
    const min = s.isLarge ? 3.0 : 4.5;
    if (ratio < min) {
      errors.push(
        `${rel} [${mode}]: low contrast ${ratio.toFixed(2)}:1 (< ${min}:1) on <${s.tag}${s.cls ? "." + s.cls.split(" ")[0] : ""}> "${s.text}" (${fgHex} on ${bgHex})`
      );
    }
  }

  // Keyboard reachability & visible focus (once in light mode)
  // On macOS WebKit, Option+Tab (Alt+Tab) moves focus through links and buttons.
  if (mode === "light") {
    await page.evaluate(() => {
      if (document.activeElement && document.activeElement !== document.body) {
        document.activeElement.blur();
      }
    });
    const tabKey = browserName === "webkit" ? "Alt+Tab" : "Tab";
    let focusedCount = 0;
    let visibleFocusCount = 0;
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press(tabKey);
      const focusInfo = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body || el === document.documentElement) return null;
        const cs = getComputedStyle(el);
        const hasOutline =
          cs.outlineStyle !== "none" &&
          parseFloat(cs.outlineWidth) > 0 &&
          cs.outlineColor !== "rgba(0, 0, 0, 0)";
        const hasShadow = cs.boxShadow && cs.boxShadow !== "none";
        return { tag: el.tagName, hasVisibleFocus: hasOutline || hasShadow };
      });
      if (focusInfo) {
        focusedCount += 1;
        if (focusInfo.hasVisibleFocus) visibleFocusCount += 1;
      }
    }
    if (focusedCount === 0) {
      errors.push(`${rel}: ${tabKey} did not reach any focusable interactive control.`);
    } else if (visibleFocusCount === 0) {
      errors.push(`${rel}: focused controls showed no visible outline or box-shadow focus indicator.`);
    }
  }

  return { errors, checkedSamples };
}

export async function runBrowserChecks() {
  const slickDir = getSlickCssDir();
  const outDir = getOutDir();
  assertSlickCssReady(slickDir);

  const themeDeriveUrl = pathToFileURL(path.join(slickDir, "scripts/theme-derive.mjs")).href;
  const { contrastRatio } = await import(themeDeriveUrl);

  const browserName = process.env.PLAYWRIGHT_BROWSER === "webkit" ? "webkit" : "chromium";
  const browserType = browserName === "webkit" ? webkit : chromium;

  const { server, port } = await startStaticServer(outDir);
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await browserType.launch();

  const results = [];

  try {
    const allBuiltHtml = walkFiles(outDir, (f) => {
      if (!f.endsWith(".html")) return false;
      const rel = path.relative(outDir, f);
      return !rel.startsWith("theme-builder" + path.sep);
    });
    const mainPages = allBuiltHtml.filter((f) => {
      const rel = path.relative(outDir, f);
      return !rel.startsWith("previews" + path.sep);
    });

    // =========================================================================
    // Test 4: Examples run & smoke interactions
    // =========================================================================
    {
      const errors = [];
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();

      const pageErrors = [];
      const consoleErrors = [];
      const netErrors = [];

      page.on("pageerror", (err) => pageErrors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("requestfailed", (req) => {
        netErrors.push(`requestfailed ${req.url()} (${req.failure()?.errorText})`);
      });
      page.on("response", (res) => {
        if (res.status() >= 400) netErrors.push(`HTTP ${res.status()} ${res.url()}`);
      });
      page.on("request", (req) => {
        const u = req.url();
        if (!u.startsWith(baseUrl) && !u.startsWith("data:") && !u.startsWith("about:")) {
          netErrors.push(`external network request forbidden: ${u}`);
        }
      });

      for (const file of allBuiltHtml) {
        const rel = path.relative(outDir, file).split(path.sep).join("/");
        pageErrors.length = 0;
        consoleErrors.length = 0;
        netErrors.length = 0;
        await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
        await page.waitForTimeout(50);
        for (const e of pageErrors) errors.push(`${rel}: pageerror: ${e}`);
        for (const e of consoleErrors) errors.push(`${rel}: console.error: ${e}`);
        for (const e of netErrors) errors.push(`${rel}: ${e}`);
      }

      // Smoke interactions on landing page
      const indexUrl = `${baseUrl}/index.html`;
      if (fs.existsSync(path.join(outDir, "index.html"))) {
        await page.goto(indexUrl, { waitUntil: "load" });

        // 1. Global dark toggle
        const themeToggle = page.locator("[data-doc-theme-toggle]").first();
        if ((await themeToggle.count()) === 0) {
          errors.push("index.html: missing [data-doc-theme-toggle] button.");
        } else {
          const before = await page.evaluate(() =>
            document.documentElement.classList.contains("sc-dark")
          );
          await themeToggle.click();
          const after = await page.evaluate(() =>
            document.documentElement.classList.contains("sc-dark")
          );
          if (before === after) {
            errors.push("index.html: global theme toggle did not toggle .sc-dark on <html>.");
          }
          await themeToggle.click(); // restore light
        }

        // 2. Data table filter + sort
        const filterInput = page.locator("[data-sc-table] input[data-sc-table-filter]").first();
        if ((await filterInput.count()) === 0) {
          errors.push("index.html: missing interactive data table filter input.");
        } else {
          const initialVisible = await page
            .locator("[data-sc-table] tbody tr:not(.sc-datatable-empty):not([hidden])")
            .count();
          await filterInput.fill("INV-1042");
          await page.waitForTimeout(180);
          const filteredVisible = await page
            .locator("[data-sc-table] tbody tr:not(.sc-datatable-empty):not([hidden])")
            .count();
          if (filteredVisible >= initialVisible || filteredVisible === 0) {
            errors.push(
              `index.html: data table filter failed (initial=${initialVisible}, filtered=${filteredVisible}).`
            );
          }
          await filterInput.fill("");
          await page.waitForTimeout(180);
        }

        const sortBtn = page.locator('[data-sc-table] [data-sc-sort="number"]').first();
        if ((await sortBtn.count()) === 0) {
          errors.push("index.html: missing numeric sort button in data table.");
        } else {
          await sortBtn.click();
          const sortState = await sortBtn.locator("..").getAttribute("aria-sort");
          if (sortState !== "ascending") {
            errors.push(`index.html: numeric sort click resulted in aria-sort="${sortState}".`);
          }
        }

        // 3. Row actions dropdown inside table (unclipped)
        const ddToggle = page
          .locator("[data-sc-table] [data-sc-dropdown] [data-sc-dropdown-toggle]")
          .first();
        if ((await ddToggle.count()) === 0) {
          errors.push("index.html: missing row actions dropdown inside data table.");
        } else {
          await ddToggle.scrollIntoViewIfNeeded();
          await page.waitForTimeout(60);
          await ddToggle.click();
          await page.waitForTimeout(200);
          const ddOk = await page.evaluate(() => {
            const open = document.querySelector('[data-sc-table] [data-sc-dropdown][data-state="open"]');
            if (!open) return false;
            const item = open.querySelector(".sc-dropdown-item");
            if (!item) return false;
            const r = item.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return Boolean(hit && (hit === item || item.contains(hit)));
          });
          if (!ddOk) {
            errors.push("index.html: row actions dropdown menu was not open or reachable via elementFromPoint.");
          }
          await page.keyboard.press("Escape");
        }

        // 4. Dialog open & close + toast
        const openBtn = page.locator("[data-sc-open]").first();
        if ((await openBtn.count()) === 0) {
          errors.push("index.html: missing [data-sc-open] dialog trigger.");
        } else {
          await openBtn.click();
          const dialogOpen = await page.evaluate(() =>
            Boolean(document.querySelector("dialog.sc-dialog[open]"))
          );
          if (!dialogOpen) {
            errors.push("index.html: clicking [data-sc-open] did not open dialog.sc-dialog.");
          } else {
            const closeBtn = page.locator("dialog.sc-dialog[open] [data-sc-close]").first();
            await closeBtn.click();
            const stillOpen = await page.evaluate(() =>
              Boolean(document.querySelector("dialog.sc-dialog[open]"))
            );
            if (stillOpen) {
              errors.push("index.html: clicking [data-sc-close] did not close dialog.sc-dialog.");
            }
          }
        }

        // 5. Toast trigger
        const toastBtn = page.locator("[data-sc-toast]").first();
        if ((await toastBtn.count()) === 0) {
          errors.push("index.html: missing [data-sc-toast] trigger.");
        } else {
          // Ensure trigger is visible (if inside dialog, open dialog first)
          if (!(await toastBtn.isVisible())) {
            await openBtn.click();
          }
          await toastBtn.click();
          const toastCount = await page.locator(".sc-toaster .sc-toast").count();
          if (toastCount === 0) {
            errors.push("index.html: clicking [data-sc-toast] did not render a .sc-toast.");
          }
        }

        // 6. Copy button feedback
        const copyBtn = page.locator("[data-doc-copy]").first();
        if ((await copyBtn.count()) === 0) {
          errors.push("index.html: missing [data-doc-copy] button.");
        } else {
          const origLabel = (await copyBtn.textContent())?.trim();
          await copyBtn.click();
          await page.waitForTimeout(50);
          const nextLabel = (await copyBtn.textContent())?.trim();
          if (nextLabel === origLabel) {
            errors.push("index.html: copy button did not update label to confirm copy.");
          }
        }
      } else {
        errors.push("Missing built index.html.");
      }

      // Smoke interactions on docs/layout/grid.html (inline preview toggle, iframe preview toggle, mobile sidebar)
      const gridPath = path.join(outDir, "docs/layout/grid.html");
      if (!fs.existsSync(gridPath)) {
        errors.push("Missing built docs/layout/grid.html.");
      } else {
        await page.goto(`${baseUrl}/docs/layout/grid.html`, { waitUntil: "load" });

        // Inline preview dark toggle
        const inlineToggle = page.locator(".doc-example:not(:has(iframe)) [data-doc-preview-toggle]").first();
        if ((await inlineToggle.count()) === 0) {
          errors.push("docs/layout/grid.html: missing inline html live preview dark toggle.");
        } else {
          await inlineToggle.click();
          const hasDark = await page.evaluate(() => {
            const ex = document.querySelector(".doc-example:not(:has(iframe)) .doc-preview");
            return Boolean(ex && ex.classList.contains("sc-dark"));
          });
          if (!hasDark) {
            errors.push("docs/layout/grid.html: inline preview dark toggle did not add .sc-dark.");
          }
        }

        // Iframe preview + postMessage dark toggle
        const iframeEl = page.locator("iframe.doc-iframe").first();
        if ((await iframeEl.count()) === 0) {
          errors.push("docs/layout/grid.html: missing html live iframe preview.");
        } else {
          const frame = page.frameLocator("iframe.doc-iframe").first();
          const gridDisplay = await frame.locator(".sc-grid").first().evaluate((el) => getComputedStyle(el).display);
          if (gridDisplay !== "flex") {
            errors.push(`docs/layout/grid.html: iframe .sc-grid computed display="${gridDisplay}" (expected "flex").`);
          }
          const iframeToggle = page.locator(".doc-example:has(iframe) [data-doc-preview-toggle]").first();
          await iframeToggle.click();
          await page.waitForTimeout(80);
          const iframeDark = await frame.locator("html").evaluate((el) => el.classList.contains("sc-dark"));
          if (!iframeDark) {
            errors.push("docs/layout/grid.html: iframe preview dark toggle did not toggle .sc-dark via postMessage.");
          }
        }

        // Mobile sidebar drawer at 375px
        await page.setViewportSize({ width: 375, height: 812 });
        await page.waitForTimeout(80);
        const closedState = await page.locator(".sc-app").getAttribute("data-sidebar");
        if (closedState !== "closed") {
          errors.push(`docs/layout/grid.html: sidebar expected data-sidebar="closed" at 375px, got "${closedState}".`);
        }
        await page.locator("header [data-sc-sidebar-toggle]").first().click();
        await page.waitForTimeout(250);
        const openState = await page.locator(".sc-app").getAttribute("data-sidebar");
        if (openState !== "open") {
          errors.push(`docs/layout/grid.html: sidebar did not open on mobile toggle (got "${openState}").`);
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(250);
        const afterEsc = await page.locator(".sc-app").getAttribute("data-sidebar");
        if (afterEsc !== "closed") {
          errors.push(`docs/layout/grid.html: sidebar did not close on Escape (got "${afterEsc}").`);
        }
      }

      // Reset viewport to desktop for component smoke tests
      await page.setViewportSize({ width: 1280, height: 900 });

      // 1. Tabs (docs/components/tabs.html)
      {
        const rel = "docs/components/tabs.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          const tabs = page.locator('[data-sc-tabs] [role="tab"]:not(:disabled)');
          if ((await tabs.count()) < 2) {
            errors.push(`${rel}: expected at least 2 enabled tabs.`);
          } else {
            await tabs.nth(1).click();
            const sel2 = await tabs.nth(1).getAttribute("aria-selected");
            if (sel2 !== "true") errors.push(`${rel}: clicking 2nd tab did not set aria-selected="true".`);
            await tabs.nth(1).press("ArrowLeft");
            const sel1 = await tabs.nth(0).getAttribute("aria-selected");
            if (sel1 !== "true") errors.push(`${rel}: ArrowLeft did not activate 1st tab.`);
          }
        }
      }

      // 2. Dropdown (docs/components/dropdown.html)
      {
        const rel = "docs/components/dropdown.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          const toggle = page.locator("[data-sc-dropdown] [data-sc-dropdown-toggle]").first();
          await toggle.scrollIntoViewIfNeeded();
          await page.waitForTimeout(40);
          await toggle.focus();
          await toggle.press("Enter");
          await page.waitForTimeout(180);
          const reachable = await page.evaluate(() => {
            const item = document.querySelector('[data-sc-dropdown][data-state="open"] .sc-dropdown-item');
            if (!item) return false;
            const r = item.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return Boolean(hit && (hit === item || item.contains(hit)));
          });
          if (!reachable) errors.push(`${rel}: dropdown item not reachable via elementFromPoint.`);
          await page.keyboard.press("Escape");
          await page.waitForTimeout(180);
          const closed = await page.evaluate(() => !document.querySelector('[data-sc-dropdown][data-state="open"]'));
          if (!closed) errors.push(`${rel}: Escape did not close dropdown.`);

          // Table-wrapped dropdown does not grow vertical scrollbar
          const tableToggle = page.locator(".sc-table-wrap [data-sc-dropdown] [data-sc-dropdown-toggle]").first();
          if ((await tableToggle.count()) === 0) {
            errors.push(`${rel}: missing table-wrapped dropdown example.`);
          } else {
            await tableToggle.scrollIntoViewIfNeeded();
            await page.waitForTimeout(40);
            await tableToggle.click();
            await page.waitForTimeout(180);
            const tableOk = await page.evaluate(() => {
              const wrap = document.querySelector(".sc-table-wrap");
              const open = wrap?.querySelector('[data-sc-dropdown][data-state="open"]');
              return Boolean(open && wrap.scrollHeight <= wrap.clientHeight + 2);
            });
            if (!tableOk) errors.push(`${rel}: table-wrapped dropdown failed or caused vertical table scroll.`);
            await page.keyboard.press("Escape");
          }
        }
      }

      // 3. Dialog (docs/components/dialog.html)
      {
        const rel = "docs/components/dialog.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          const opener = page.locator("[data-sc-open]").first();
          await opener.click();
          const isOpen = await page.evaluate(() => Boolean(document.querySelector("dialog.sc-dialog[open]")));
          if (!isOpen) {
            errors.push(`${rel}: [data-sc-open] did not open dialog.`);
          } else {
            // Drag from inside dialog to backdrop keeps dialog open
            const box = await page.locator("dialog.sc-dialog[open]").boundingBox();
            if (box) {
              await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
              await page.mouse.down();
              await page.mouse.move(5, 5);
              await page.mouse.up();
              const stillOpen = await page.evaluate(() => Boolean(document.querySelector("dialog.sc-dialog[open]")));
              if (!stillOpen) errors.push(`${rel}: drag from inside dialog to backdrop closed dialog.`);
            }
            await page.locator("dialog.sc-dialog[open] [data-sc-close]").first().click();
            const afterClose = await page.evaluate(() => Boolean(document.querySelector("dialog.sc-dialog[open]")));
            if (afterClose) errors.push(`${rel}: [data-sc-close] did not close dialog.`);
          }
          if ((await page.locator("iframe.doc-iframe").count()) === 0) {
            errors.push(`${rel}: missing isolated dialog iframe preview.`);
          }
        }
      }

      // 4. Toast (docs/components/toast.html)
      {
        const rel = "docs/components/toast.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          await page.locator("[data-sc-toast]").first().click();
          if ((await page.locator(".sc-toaster .sc-toast").count()) === 0) {
            errors.push(`${rel}: clicking [data-sc-toast] did not render .sc-toast.`);
          }
        }
      }

      // 5. Sidebar iframe (docs/components/sidebar.html)
      {
        const rel = "docs/components/sidebar.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          const iframe = page.locator("iframe.doc-iframe").first();
          if ((await iframe.count()) === 0) {
            errors.push(`${rel}: missing isolated sidebar iframe preview.`);
          } else {
            const frame = page.frameLocator("iframe.doc-iframe").first();
            const hasShell = await frame.locator(".sc-app .sc-sidebar").count();
            if (hasShell === 0) {
              errors.push(`${rel}: iframe missing .sc-app .sc-sidebar.`);
            } else {
              const toggle = frame.locator("button[data-sc-sidebar-toggle]").first();
              const before = await frame.locator(".sc-app").getAttribute("data-sidebar");
              await toggle.click();
              await page.waitForTimeout(100);
              const after = await frame.locator(".sc-app").getAttribute("data-sidebar");
              if (before === after) {
                errors.push(`${rel}: clicking [data-sc-sidebar-toggle] in iframe did not toggle data-sidebar.`);
              }
            }
          }
        }
      }

      // 6. Listbox Select & Combobox (docs/components/listbox.html)
      {
        const rel = "docs/components/listbox.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          // Custom select picks option & updates hidden input
          const sel = page.locator("[data-sc-select]").first();
          await sel.locator(".sc-listbox-trigger").click();
          await page.waitForTimeout(180);
          await sel.locator('[role="option"]:not([aria-disabled="true"])').nth(1).click();
          const val = await sel.locator('input[type="hidden"]').inputValue();
          if (!val) errors.push(`${rel}: selecting option did not update hidden input.`);

          // Required empty listbox blocks submit & sets aria-invalid="true"
          const reqForm = page.locator("form:has([data-sc-select] input[required])").first();
          if ((await reqForm.count()) === 0) {
            errors.push(`${rel}: missing required listbox form example.`);
          } else {
            const valid = await reqForm.evaluate((f) => f.checkValidity());
            if (valid) errors.push(`${rel}: required empty listbox reported checkValidity() === true.`);
            await reqForm.locator('button[type="submit"]').click();
            const invalidAttr = await reqForm.locator(".sc-listbox-trigger").first().getAttribute("aria-invalid");
            if (invalidAttr !== "true") errors.push(`${rel}: submit on empty required listbox did not set aria-invalid="true".`);
          }

          // Combobox search filters options & reveals .sc-listbox-empty
          const combo = page.locator("[data-sc-combobox]").first();
          await combo.locator(".sc-listbox-trigger").scrollIntoViewIfNeeded();
          await page.waitForTimeout(60);
          await combo.locator(".sc-listbox-trigger").click();
          await page.waitForTimeout(180);
          await combo.locator(".sc-listbox-search").fill("zzzz-no-match");
          await page.waitForTimeout(80);
          const emptyVisible = await combo.locator(".sc-listbox-empty").isVisible();
          if (!emptyVisible) errors.push(`${rel}: combobox unmatched search did not show .sc-listbox-empty.`);
        }
      }

      // 7. Data table (docs/components/datatable.html)
      {
        const rel = "docs/components/datatable.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          const dt = page.locator("[data-sc-table]").first();
          const filter = dt.locator("input[data-sc-table-filter]");
          const initialCount = await dt.locator("tbody tr:not(.sc-datatable-empty):not([hidden])").count();
          await filter.fill("INV-");
          await page.waitForTimeout(180);
          await filter.fill("INV-2001");
          await page.waitForTimeout(180);
          const oneCount = await dt.locator("tbody tr:not(.sc-datatable-empty):not([hidden])").count();
          if (oneCount >= initialCount || oneCount === 0) {
            errors.push(`${rel}: filter failed (initial=${initialCount}, filtered=${oneCount}).`);
          }
          await filter.fill("");
          await page.waitForTimeout(180);

          const numSort = dt.locator('[data-sc-sort="number"]').first();
          await numSort.click();
          const sortDir = await numSort.locator("..").getAttribute("aria-sort");
          if (sortDir !== "ascending") errors.push(`${rel}: numeric sort did not set aria-sort="ascending".`);

          await dt.locator("tbody input[data-sc-table-select]").first().click();
          const countText = (await dt.locator("[data-sc-table-count]").textContent()) || "";
          if (!countText.startsWith("1 of ")) {
            errors.push(`${rel}: row selection count expected "1 of ...", got "${countText}".`);
          }

          const page2Btn = dt.locator('[data-sc-table-pages] [data-sc-page="2"]').first();
          if ((await page2Btn.count()) === 0) {
            errors.push(`${rel}: missing pagination page 2 button.`);
          } else {
            await page2Btn.click();
            const cur = await dt.locator('[data-sc-table-pages] [aria-current="page"]').textContent();
            if (cur?.trim() !== "2") errors.push(`${rel}: pagination did not switch to page 2.`);
          }
        }
      }

      // 8. Charts (docs/components/charts.html)
      {
        const rel = "docs/components/charts.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          const iframe = page.locator("iframe.doc-iframe").first();
          if ((await iframe.count()) === 0) {
            errors.push(`${rel}: missing isolated charts iframe preview.`);
          } else {
            const frame = page.frameLocator("iframe.doc-iframe").first();
            await frame.locator("canvas").first().waitFor({ state: "visible", timeout: 3000 });
            await page.waitForTimeout(350);
            const chartInfo = await frame.locator("canvas").first().evaluate((c) => {
              const dataUrl = c.toDataURL();
              return { w: c.width, h: c.height, hasPixels: dataUrl.length > 100 };
            });
            if (!chartInfo.w || !chartInfo.h || !chartInfo.hasPixels) {
              errors.push(`${rel}: Chart.js canvas did not render non-blank pixels.`);
            }
            const toggle = page.locator(".doc-example:has(iframe) [data-doc-preview-toggle]").first();
            await toggle.click();
            await page.waitForTimeout(120);
            const iframeDark = await frame.locator("html").evaluate((el) => el.classList.contains("sc-dark"));
            if (!iframeDark) errors.push(`${rel}: Dark preview toggle did not set .sc-dark in chart iframe.`);
          }
        }
      }

      // 9. Menubar (docs/components/menubar.html)
      {
        const rel = "docs/components/menubar.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          const triggers = page.locator("[data-sc-menubar] .sc-menubar-trigger");
          if ((await triggers.count()) < 2) {
            errors.push(`${rel}: expected at least 2 menubar triggers.`);
          } else {
            await triggers.nth(0).click();
            await page.waitForTimeout(160);
            await triggers.nth(1).hover();
            await page.waitForTimeout(160);
            const secondOpen = await page.locator("[data-sc-menubar] [data-sc-dropdown]").nth(1).getAttribute("data-state");
            if (secondOpen !== "open") errors.push(`${rel}: hovering 2nd menubar trigger did not switch open menu.`);
            await page.keyboard.press("Escape");
            await page.waitForTimeout(160);
          }
        }
      }

      // 10. Alert Dialog (docs/components/dialog.html)
      {
        const rel = "docs/components/dialog.html";
        await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
        const alertBtn = page.locator('[data-sc-open="#dlg-alert"]').first();
        if ((await alertBtn.count()) === 0) {
          errors.push(`${rel}: missing [data-sc-open="#dlg-alert"] trigger.`);
        } else {
          await alertBtn.click();
          await page.waitForTimeout(160);
          await page.mouse.click(5, 5);
          await page.keyboard.press("Escape");
          await page.waitForTimeout(120);
          const stillOpen = await page.evaluate(() => Boolean(document.getElementById("dlg-alert")?.open));
          if (!stillOpen) errors.push(`${rel}: alert dialog dismissed on backdrop/Escape.`);
          await page.locator("#dlg-alert [data-sc-close]").first().click();
        }
      }

      // 11. Sheet (docs/components/sheet.html)
      {
        const rel = "docs/components/sheet.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          await page.locator("[data-sc-open]").first().click();
          await page.waitForTimeout(220);
          const open = await page.evaluate(() => Boolean(document.querySelector("dialog.sc-sheet[open]")));
          if (!open) errors.push(`${rel}: clicking [data-sc-open] did not open .sc-sheet.`);
          else await page.locator("dialog.sc-sheet[open] [data-sc-close]").first().click();
        }
      }

      // 12. Popover (docs/components/popover.html)
      {
        const rel = "docs/components/popover.html";
        if (!fs.existsSync(path.join(outDir, rel))) {
          errors.push(`Missing built ${rel}.`);
        } else {
          await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
          await page.locator("[data-sc-popover-toggle]").first().click();
          await page.waitForTimeout(160);
          await page.locator(".sc-popover-content input").first().click();
          const stillOpen = await page.locator("[data-sc-popover]").first().getAttribute("data-state");
          if (stillOpen !== "open") errors.push(`${rel}: clicking inner input closed popover.`);
          await page.keyboard.press("Escape");
          await page.waitForTimeout(160);
          const closed = await page.locator("[data-sc-popover]").first().getAttribute("data-state");
          if (closed !== "closed") errors.push(`${rel}: Escape did not close popover.`);
        }
      }

      await context.close();
      results.push({
        id: 4,
        name: `Examples run & smoke interactions (${browserName})`,
        pass: errors.length === 0,
        details: `${allBuiltHtml.length} pages/previews loaded cleanly + interactive smoke tests`,
        errors,
      });
    }

    // =========================================================================
    // Test 7: Page hygiene & in-house accessibility (light + dark)
    // =========================================================================
    {
      const errors = [];
      let totalSamples = 0;
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();

      if (mainPages.length === 0) {
        errors.push("No built pages to audit.");
      }

      for (const file of mainPages) {
        const rel = path.relative(outDir, file).split(path.sep).join("/");
        await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
        for (const mode of ["light", "dark"]) {
          const audit = await auditPageHygiene(page, rel, mode, contrastRatio, browserName);
          totalSamples += audit.checkedSamples;
          errors.push(...audit.errors);
        }
      }

      await context.close();
      results.push({
        id: 7,
        name: `Page hygiene & contrast a11y (${browserName})`,
        pass: errors.length === 0,
        details: `${mainPages.length} pages x 2 modes, ${totalSamples} contrast samples checked`,
        errors,
      });
    }

    // =========================================================================
    // Test 8: Responsive (zero horizontal overflow at 375/640/960/1200/1600)
    // =========================================================================
    {
      const errors = [];
      const widths = [375, 640, 960, 1200, 1600];
      const context = await browser.newContext();
      const page = await context.newPage();

      if (mainPages.length === 0) {
        errors.push("No built pages to check responsiveness.");
      }

      for (const file of mainPages) {
        const rel = path.relative(outDir, file).split(path.sep).join("/");
        await page.setViewportSize({ width: 375, height: 900 });
        await page.goto(`${baseUrl}/${rel}`, { waitUntil: "load" });
        for (const w of widths) {
          await page.setViewportSize({ width: w, height: 900 });
          await page.waitForTimeout(w === 960 ? 220 : 30);
          const overflow = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          }));
          if (overflow.scrollWidth > overflow.innerWidth) {
            errors.push(
              `${rel} @ ${w}px: horizontal overflow (scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth})`
            );
          }
        }
      }

      await context.close();
      results.push({
        id: 8,
        name: `Responsive layout (${browserName})`,
        pass: errors.length === 0,
        details: `${mainPages.length} pages x ${widths.length} widths (${widths.join("/")})`,
        errors,
      });
    }

    // =========================================================================
    // Test 12: Works from three entry points (file://, /slick-css/, /)
    // =========================================================================
    {
      const errors = [];
      const entryPoints = [
        {
          label: "file://",
          indexUrl: pathToFileURL(path.join(outDir, "index.html")).href,
          isFile: true,
        },
        {
          label: "/slick-css/",
          indexUrl: `${baseUrl}/slick-css/index.html`,
          isFile: false,
        },
        {
          label: "/",
          indexUrl: `${baseUrl}/index.html`,
          isFile: false,
        },
      ];

      for (const ep of entryPoints) {
        const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        const page = await context.newPage();
        const epErrs = [];
        page.on("pageerror", (e) => epErrs.push(`pageerror: ${e.message}`));
        page.on("console", (m) => {
          if (m.type() === "error") epErrs.push(`console.error: ${m.text()}`);
        });
        page.on("response", (res) => {
          if (res.status() >= 400) epErrs.push(`HTTP ${res.status()} ${res.url()}`);
        });

        try {
          // 1. Landing page
          await page.goto(ep.indexUrl, { waitUntil: "load" });
          const landingOk = await page.evaluate(() => ({
            hasSlick: Boolean(window.SlickCSS && window.SlickCSS.version),
            hasTokens: Boolean(
              getComputedStyle(document.documentElement).getPropertyValue("--sc-background").trim()
            ),
          }));
          if (!landingOk.hasSlick || !landingOk.hasTokens) {
            epErrs.push(`landing assets missing (SlickCSS=${landingOk.hasSlick}, tokens=${landingOk.hasTokens})`);
          }

          // 2. Navigate to Start page (Introduction)
          const docsLink = page.locator('a[href$="docs/introduction.html"]').first();
          if ((await docsLink.count()) === 0) {
            epErrs.push("no link to docs/introduction.html on landing page");
          } else {
            await Promise.all([page.waitForNavigation({ waitUntil: "load" }), docsLink.click()]);
            const introOk = await page.evaluate(() => ({
              hasSlick: Boolean(window.SlickCSS),
              hasTokens: Boolean(
                getComputedStyle(document.documentElement).getPropertyValue("--sc-background").trim()
              ),
              isIntro: window.location.href.endsWith("docs/introduction.html"),
            }));
            if (!introOk.hasSlick || !introOk.hasTokens || !introOk.isIntro) {
              epErrs.push(`introduction navigation failed (${page.url()})`);
            }

            // 3. Navigate via sidebar to Layout page (Grid)
            const gridLink = page.locator('a[href$="layout/grid.html"]').first();
            if ((await gridLink.count()) === 0) {
              epErrs.push("no sidebar link to layout/grid.html on introduction page");
            } else {
              await Promise.all([page.waitForNavigation({ waitUntil: "load" }), gridLink.click()]);
              const gridOk = await page.evaluate(() => ({
                hasSlick: Boolean(window.SlickCSS),
                hasTokens: Boolean(
                  getComputedStyle(document.documentElement).getPropertyValue("--sc-background").trim()
                ),
                hasIframe: Boolean(document.querySelector("iframe.doc-iframe")),
              }));
              if (!gridOk.hasSlick || !gridOk.hasTokens || !gridOk.hasIframe) {
                epErrs.push(`grid page load failed (SlickCSS=${gridOk.hasSlick}, tokens=${gridOk.hasTokens}, iframe=${gridOk.hasIframe})`);
              }

              // 4. Navigate back to landing page
              const homeLink = page.locator('a[href$="index.html"]').first();
              if ((await homeLink.count()) === 0) {
                epErrs.push("no link back to index.html on grid page");
              } else {
                await Promise.all([page.waitForNavigation({ waitUntil: "load" }), homeLink.click()]);
                if (!page.url().endsWith("index.html")) {
                  epErrs.push(`home navigation failed (ended at ${page.url()})`);
                }
              }
            }
          }
        } catch (err) {
          epErrs.push(err.message);
        }

        for (const e of epErrs) {
          errors.push(`[${ep.label}] ${e}`);
        }
        await context.close();
      }

      results.push({
        id: 12,
        name: `Three entry points: file://, /slick-css/, / (${browserName})`,
        pass: errors.length === 0,
        details: "landing -> start -> layout (with iframe) -> landing across all 3 origins",
        errors,
      });
    }
  } finally {
    await browser.close();
    server.close();
  }

  return results;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = await runBrowserChecks();
  let failed = 0;
  for (const r of res) {
    console.log(`${r.pass ? "PASS" : "FAIL"} [Test ${r.id}] ${r.name} — ${r.details}`);
    for (const e of r.errors) console.error(`  - ${e}`);
    if (!r.pass) failed += 1;
  }
  process.exit(failed ? 1 : 0);
}
