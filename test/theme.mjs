import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import * as playwright from "playwright";

const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = playwright[browserName];
if (!browserType) {
  throw new Error(`Unknown PLAYWRIGHT_BROWSER: ${browserName}`);
}

const failures = [];
function runSyncCheck(name, fn) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (err) {
    failures.push({ name, message: err.message });
    console.error(`FAIL ${name}: ${err.message}`);
  }
}

async function runAsyncCheck(name, fn) {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (err) {
    failures.push({ name, message: err.message });
    console.error(`FAIL ${name}: ${err.message}`);
  }
}

// Helper to parse OKLCH strings like "oklch(0.702 0.189 47.6)" or "oklch(1 0 0 / 10%)"
function parseOklch(str) {
  const m = String(str)
    .trim()
    .match(/^oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*([0-9.]+%?))?\s*\)$/);
  if (!m) return null;
  let alpha = 1;
  if (m[4] !== undefined) {
    alpha = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  }
  return {
    l: parseFloat(m[1]),
    c: parseFloat(m[2]),
    h: parseFloat(m[3]),
    alpha,
  };
}

function oklchToOklab({ l, c, h }) {
  const rad = (h * Math.PI) / 180;
  return { L: l, a: c * Math.cos(rad), b: c * Math.sin(rad) };
}

function oklabDistance(c1, c2) {
  const p1 = oklchToOklab(c1);
  const p2 = oklchToOklab(c2);
  return Math.hypot(p1.L - p2.L, p1.a - p2.a, p1.b - p2.b);
}

function oklchToLinearSrgb({ l, c, h }) {
  const { L, a, b } = oklchToOklab({ l, c, h });
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;
  return [
    +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3,
  ];
}

function isInSrgbGamut(oklch) {
  const [r, g, b] = oklchToLinearSrgb(oklch);
  const eps = 1e-4;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && b >= -eps && b <= 1 + eps;
}

function parseHexRgb(hex) {
  const clean = hex.replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function parseColorTokensFromCss(cssText) {
  const nonColor = new Set([
    "--sc-radius",
    "--sc-radius-sm",
    "--sc-radius-md",
    "--sc-radius-lg",
    "--sc-radius-xl",
    "--sc-shadow-xs",
    "--sc-shadow-sm",
    "--sc-shadow-md",
    "--sc-shadow-lg",
    "--sc-ring-width",
    "--sc-sidebar-width",
    "--sc-header-height",
  ]);
  const rootMatch = cssText.match(/:root\s*\{([^}]*)\}/);
  const darkMatch = cssText.match(/\.sc-dark\s*\{([^}]*)\}/);
  const extract = (block) => {
    const map = {};
    if (!block) return map;
    for (const m of block.matchAll(/(--sc-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      if (!nonColor.has(m[1])) map[m[1]] = m[2].trim();
    }
    return map;
  };
  return {
    light: extract(rootMatch ? rootMatch[1] : ""),
    dark: extract(darkMatch ? darkMatch[1] : ""),
  };
}

// ============================================================================
// Part A: Pure Node tests (no browser)
// ============================================================================
let deriveMod = null;
try {
  deriveMod = await import("../scripts/theme-derive.mjs");
} catch (err) {
  failures.push({ name: "Part A: import scripts/theme-derive.mjs", message: err.message });
  console.error(`FAIL Part A: import scripts/theme-derive.mjs: ${err.message}`);
}

if (deriveMod) {
  const { deriveTheme, parseThemeHeader, hexToOklch, oklchToHex, contrastRatio, BRAND_TOKENS } = deriveMod;

  runSyncCheck("A1. Color math (hexToOklch, contrastRatio, round-trip)", () => {
    const orange = hexToOklch("#f97316");
    assert.ok(orange.l >= 0.68 && orange.l <= 0.72, `orange L=${orange.l} out of [0.68, 0.72]`);
    assert.ok(orange.c >= 0.17 && orange.c <= 0.21, `orange C=${orange.c} out of [0.17, 0.21]`);
    assert.ok(orange.h >= 45 && orange.h <= 55, `orange H=${orange.h} out of [45, 55]`);

    const bw = contrastRatio("#000000", "#ffffff");
    assert.ok(Math.abs(bw - 21) <= 0.05, `black/white contrast=${bw} expected 21±0.05`);

    const samples = [
      "#000000",
      "#ffffff",
      "#12274d",
      "#f97316",
      "#14532d",
      "#d97706",
      "#dc2626",
      "#22c55e",
      "#3b82f6",
      "#fbcfe8",
      "#737373",
      "#ffff00",
      "#06b6d4",
      "#8b5cf6",
    ];
    for (const hex of samples) {
      const round = oklchToHex(hexToOklch(hex));
      const [r1, g1, b1] = parseHexRgb(hex);
      const [r2, g2, b2] = parseHexRgb(round);
      assert.ok(
        Math.abs(r1 - r2) <= 1 && Math.abs(g1 - g2) <= 1 && Math.abs(b1 - b2) <= 1,
        `Round-trip mismatch for ${hex} -> ${round}`
      );
    }
  });

  runSyncCheck("A2. Invariants across >= 40 brand pairs", () => {
    const basePairs = [
      { name: "ocean", primary: "#12274d", highlight: "#f97316" },
      { name: "forest", primary: "#14532d", highlight: "#d97706" },
      { name: "white-black", primary: "#ffffff", highlight: "#000000" },
      { name: "black-white", primary: "#000000", highlight: "#ffffff" },
      { name: "yellow-navy", primary: "#ffff00", highlight: "#1e3a8a" },
      { name: "gray-neutral", primary: "#737373", highlight: "#737373" },
      { name: "blue-sat", primary: "#0000ff", highlight: "#ff00ff" },
      { name: "red-warn", primary: "#dc2626", highlight: "#2563eb" },
      { name: "same-brand", primary: "#0f766e", highlight: "#0f766e" },
      { name: "pastel-pink", primary: "#fbcfe8", highlight: "#be185d" },
      { name: "neon-green", primary: "#22c55e", highlight: "#16a34a" },
      { name: "cyan-amber", primary: "#06b6d4", highlight: "#f59e0b" },
      { name: "violet-rose", primary: "#7c3aed", highlight: "#f43f5e" },
      { name: "slate-sky", primary: "#334155", highlight: "#0284c7" },
      { name: "amber-teal", primary: "#b45309", highlight: "#0d9488" },
      { name: "indigo-lime", primary: "#4338ca", highlight: "#84cc16" },
      { name: "all-white", primary: "#ffffff", highlight: "#ffffff" },
      { name: "all-black", primary: "#000000", highlight: "#000000" },
      { name: "near-red-hl", primary: "#1e293b", highlight: "#ef4444" },
      { name: "gold-plum", primary: "#eab308", highlight: "#6b21a8" },
    ];

    const cases = [];
    basePairs.forEach((p, idx) => {
      cases.push({
        ...p,
        tint: idx % 3 === 0 ? 0 : idx % 3 === 1 ? 0.5 : 1,
        sidebar: idx % 2 === 0 ? "light" : "brand",
        ringFollows: idx % 2 === 0 ? "primary" : "highlight",
        extra: idx % 4 === 0 ? ["#10b981", "#6366f1", "#ec4899"] : undefined,
      });
      cases.push({
        ...p,
        name: `${p.name}-alt`,
        tint: idx % 2 === 0 ? 1 : 0.25,
        sidebar: idx % 2 === 0 ? "brand" : "light",
        ringFollows: idx % 2 === 0 ? "highlight" : "primary",
        radius: idx % 5 === 0 ? "0.5rem" : undefined,
      });
    });
    assert.ok(cases.length >= 40, `Expected >= 40 cases, got ${cases.length}`);

    let sawRedWarning = false;
    for (const c of cases) {
      const res = deriveTheme(c);
      assert.equal(res.report.pass, true, `Theme ${c.name} failed report.pass`);
      for (const pair of res.report.pairs) {
        assert.ok(
          pair.ratio >= pair.min,
          `Theme ${c.name} [${pair.mode}] ${pair.name}: ratio ${pair.ratio} < ${pair.min}`
        );
      }

      for (const mode of ["light", "dark"]) {
        const tokMap = res.tokens[mode];
        for (const [k, v] of Object.entries(tokMap)) {
          const parsed = v.startsWith("#") ? { ...hexToOklch(v), alpha: 1 } : parseOklch(v);
          assert.ok(parsed, `Theme ${c.name} [${mode}] ${k} not valid color: ${v}`);
          if (parsed.alpha === 1) {
            assert.ok(
              isInSrgbGamut(parsed),
              `Theme ${c.name} [${mode}] ${k}=${v} out of sRGB gamut`
            );
          }
        }
        const charts = [1, 2, 3, 4, 5].map((i) => {
          const v = tokMap[`--sc-chart-${i}`];
          return v.startsWith("#") ? { ...hexToOklch(v), alpha: 1 } : parseOklch(v);
        });
        for (let i = 0; i < 5; i++) {
          for (let j = i + 1; j < 5; j++) {
            const dist = oklabDistance(charts[i], charts[j]);
            assert.ok(
              dist >= 0.08,
              `Theme ${c.name} [${mode}] chart-${i + 1}/chart-${j + 1} OKLab distance ${dist.toFixed(4)} < 0.08`
            );
          }
        }
      }

      const bytes = Buffer.byteLength(res.css, "utf8");
      const maxBytes = c.radius ? 2760 : 2700;
      assert.ok(bytes < maxBytes, `Theme ${c.name} CSS size ${bytes} B >= ${maxBytes} B`);

      if (c.primary === "#dc2626" || c.highlight === "#ef4444") {
        assert.ok(
          res.report.warnings.length > 0,
          `Theme ${c.name} should emit a near-destructive warning`
        );
        sawRedWarning = true;
      }
    }
    assert.ok(sawRedWarning, "Expected at least one near-destructive warning");
  });

  runSyncCheck("A3. Token-set parity with src/tokens.css (34 color tokens)", () => {
    const srcTokens = parseColorTokensFromCss(readFileSync(resolve("src/tokens.css"), "utf8"));
    const lightKeys = Object.keys(srcTokens.light).sort();
    const darkKeys = Object.keys(srcTokens.dark).sort();
    assert.equal(lightKeys.length, 34, `Expected 34 light tokens in src/tokens.css, got ${lightKeys.length}`);
    assert.deepEqual(lightKeys, darkKeys, "src/tokens.css light and dark color token sets differ");

    const derived = deriveTheme({ name: "parity", primary: "#12274d", highlight: "#f97316" });
    assert.deepEqual(Object.keys(derived.tokens.light).sort(), lightKeys);
    assert.deepEqual(Object.keys(derived.tokens.dark).sort(), darkKeys);
  });

  runSyncCheck("A4. Neutral baseline (tint: 0)", () => {
    const srcTokens = parseColorTokensFromCss(readFileSync(resolve("src/tokens.css"), "utf8"));
    const derived = deriveTheme({ name: "neutral", primary: "#171717", tint: 0 });
    const surfaces = ["--sc-background", "--sc-card", "--sc-secondary", "--sc-muted", "--sc-border"];
    for (const mode of ["light", "dark"]) {
      for (const tok of surfaces) {
        const expected = parseOklch(srcTokens[mode][tok]);
        const actualRaw = derived.tokens[mode][tok];
        const actual = actualRaw.startsWith("#") ? { ...hexToOklch(actualRaw), alpha: 1 } : parseOklch(actualRaw);
        assert.ok(expected && actual, `Missing parsed token ${tok} in ${mode}`);
        assert.ok(
          Math.abs(expected.l - actual.l) <= 0.015,
          `Neutral ${mode} ${tok} L=${actual.l} vs expected ${expected.l}`
        );
        assert.ok(
          Math.abs(expected.c - actual.c) <= 0.002,
          `Neutral ${mode} ${tok} C=${actual.c} vs expected ${expected.c}`
        );
      }
    }
  });

  runSyncCheck("A5. CLI & --from round-trip", () => {
    assert.ok(existsSync(resolve("scripts/theme.mjs")), "scripts/theme.mjs does not exist");
    const tmp = mkdtempSync(join(tmpdir(), "slick-theme-"));
    try {
      const outFile = join(tmp, "ocean.css");
      const gen = spawnSync(
        process.execPath,
        [
          "scripts/theme.mjs",
          "--name",
          "ocean",
          "--primary",
          "#12274d",
          "--highlight",
          "#f97316",
          "--tint",
          "0.5",
          "--sidebar",
          "brand",
          "--out",
          outFile,
        ],
        { encoding: "utf8" }
      );
      assert.equal(gen.status, 0, `CLI exited ${gen.status}: ${gen.stderr}`);
      const css1 = readFileSync(outFile, "utf8");
      assert.ok(Buffer.byteLength(css1, "utf8") < 2500, "Generated CLI theme >= 2500 B");
      const parsed = parseThemeHeader(css1);
      assert.equal(parsed.name, "ocean");

      const regen = spawnSync(process.execPath, ["scripts/theme.mjs", "--from", outFile], {
        encoding: "utf8",
      });
      assert.equal(regen.status, 0, `CLI --from exited ${regen.status}: ${regen.stderr}`);
      assert.equal(regen.stdout, css1, "--from output is not byte-identical");

      const badHex = spawnSync(
        process.execPath,
        ["scripts/theme.mjs", "--name", "bad", "--primary", "not-a-hex"],
        { encoding: "utf8" }
      );
      assert.equal(badHex.status, 1, "Invalid hex should exit 1");

      const badFlag = spawnSync(
        process.execPath,
        ["scripts/theme.mjs", "--unknown-flag", "1"],
        { encoding: "utf8" }
      );
      assert.equal(badFlag.status, 1, "Unknown flag should exit 1");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  runSyncCheck("A7. overrides, derived baseline & live Fail contrast", () => {
    const res = deriveTheme({
      name: "override-test",
      primary: "#12274d",
      highlight: "#f97316",
      overrides: {
        light: {
          "--sc-primary": "#0f766e",
          "--sc-highlight": "#eab308",
          "--sc-highlight-foreground": "#ffffff",
        },
      },
    });
    assert.equal(res.tokens.light["--sc-primary"], "#0f766e");
    assert.equal(res.tokens.light["--sc-highlight"], "#eab308");
    assert.equal(res.tokens.light["--sc-highlight-foreground"], "#ffffff");
    assert.ok(res.derived.light["--sc-primary"] !== "#0f766e", "derived baseline should keep original primary");
    assert.ok(res.css.includes("--sc-primary:#0f766e;"), "CSS should emit overridden primary");

    const hiPair = res.report.pairs.find(
      (p) => p.mode === "light" && p.name === "highlight-foreground/highlight"
    );
    assert.ok(hiPair, "Expected highlight-foreground/highlight contrast pair");
    assert.equal(hiPair.pass, false);
    assert.equal(hiPair.level, "Fail");
    assert.equal(res.report.pass, false);

    const parsed = parseThemeHeader(res.css);
    assert.deepEqual(parsed.overrides, {
      light: {
        "--sc-primary": "#0f766e",
        "--sc-highlight": "#eab308",
        "--sc-highlight-foreground": "#ffffff",
      },
    });
    const round = deriveTheme(parsed);
    assert.equal(round.css, res.css);

    assert.throws(
      () => deriveTheme({ name: "bad", primary: "#12274d", overrides: { light: { "--sc-nope": "#000000" } } }),
      /Unknown override token/
    );
    assert.throws(
      () => deriveTheme({ name: "bad", primary: "#12274d", overrides: { light: { "--sc-primary": "red; color: blue" } } }),
      /Invalid override value/
    );
    assert.throws(
      () => deriveTheme({ name: "bad", primary: "#12274d", scope: "invalid" }),
      /Invalid scope/
    );
  });

  runSyncCheck("A8. scope: 'brand' emits 6 brand tokens and round-trips", () => {
    const res = deriveTheme({
      name: "brand-only",
      primary: "#12274d",
      highlight: "#f97316",
      radius: "0.5rem",
      scope: "brand",
    });
    assert.equal(BRAND_TOKENS.length, 6);
    for (const tok of BRAND_TOKENS) {
      assert.ok(res.css.includes(`${tok}:`), `Expected ${tok} in brand-only CSS`);
    }
    assert.ok(res.css.includes("--sc-radius:0.5rem;"), "Expected radius in brand-only CSS");
    assert.ok(!res.css.includes("--sc-background:"), "brand-only CSS must omit --sc-background");
    assert.ok(!res.css.includes("--sc-sidebar:"), "brand-only CSS must omit --sc-sidebar");
    assert.ok(!res.css.includes("--sc-chart-1:"), "brand-only CSS must omit --sc-chart-1");
    assert.ok(!res.css.includes("background-color:var(--sc-background);"), "brand-only CSS must omit surface background-color");
    assert.ok(res.css.includes('"scope":"brand"'), "header must include scope:brand");

    const parsed = parseThemeHeader(res.css);
    assert.equal(parsed.scope, "brand");
    assert.equal(deriveTheme(parsed).css, res.css);

    const full = deriveTheme({ name: "full-check", primary: "#12274d", highlight: "#f97316" });
    assert.ok(!full.css.includes('"scope"'), "full scope must omit scope key from header");
  });
}

runSyncCheck("A6. Budgets (budgets.json)", () => {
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
    `  sizes: CSS ${cssGzip} B (/${budgets.css}), JS ${jsGzip} B (/${budgets.js}), table ${tableGzip} B (/${budgets.table}), chart ${chartGzip} B (/${budgets.chart})`
  );
});

// ============================================================================
// Part B: Playwright browser matrix (test/theme.html)
// ============================================================================
mkdirSync(resolve("test/screenshots"), { recursive: true });
const browser = await browserType.launch();
const themeUrl = pathToFileURL(resolve("test/theme.html")).href;

try {
  const page = await browser.newPage();
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") pageErrors.push(`console.error: ${msg.text()}`);
  });

  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto(themeUrl, { waitUntil: "load" });
  await page.waitForFunction(() => Boolean(window.Chart && window.Chart.getChart("theme-chart")));

  async function resolveCssColor(cssExpr) {
    return page.evaluate((expr) => {
      const probe = document.createElement("div");
      probe.style.color = expr;
      document.body.appendChild(probe);
      const out = getComputedStyle(probe).color;
      probe.remove();
      return out;
    }, cssExpr);
  }

  async function getStyles(selector) {
    return page.evaluate((sel) => {
      const el = document.querySelector(sel);
      const cs = getComputedStyle(el);
      return {
        bg: cs.backgroundColor,
        color: cs.color,
        borderColor: cs.borderColor,
        textDecorationLine: cs.textDecorationLine,
        ringVar: cs.getPropertyValue("--sc-ring").trim(),
      };
    }, selector);
  }

  // B1: No-theme default parity
  await runAsyncCheck("B1. No-theme default parity", async () => {
    const btnPrimary = await getStyles("#root-btn-primary");
    const btnHighlight = await getStyles("#root-btn-highlight");
    const badgePrimary = await getStyles("#root-badge-primary");
    const badgeHighlight = await getStyles("#root-badge-highlight");
    const link = await getStyles("#root-link");
    const bodyColor = await page.evaluate(() => getComputedStyle(document.body).color);

    assert.equal(btnHighlight.bg, btnPrimary.bg, "#root-btn-highlight bg should equal primary");
    assert.equal(btnHighlight.color, btnPrimary.color, "#root-btn-highlight color should equal primary");
    assert.equal(badgeHighlight.bg, badgePrimary.bg, "#root-badge-highlight bg should equal primary");
    assert.equal(link.color, bodyColor, "#root-link color should equal body foreground");
  });

  if (deriveMod) {
    const ocean = deriveMod.deriveTheme({
      name: "ocean",
      primary: "#12274d",
      highlight: "#f97316",
      sidebar: "brand",
    });
    const forest = deriveMod.deriveTheme({
      name: "forest",
      primary: "#14532d",
      highlight: "#d97706",
    });

    await page.addStyleTag({ content: `${ocean.css}\n${forest.css}` });

    // B2: Theme x mode matrix
    await runAsyncCheck("B2a. Ocean light on <html>", async () => {
      const expectedPrimary = await resolveCssColor(ocean.tokens.light["--sc-primary"]);
      await page.evaluate(() => {
        document.documentElement.classList.remove("sc-dark");
        document.documentElement.setAttribute("data-sc-theme", "ocean");
        document.body.removeAttribute("data-sc-theme");
      });
      await page.waitForFunction(
        (exp) =>
          getComputedStyle(document.querySelector("#root-btn-primary")).backgroundColor === exp &&
          document.getAnimations().every((a) => a.playState !== "running"),
        expectedPrimary,
        { timeout: 3000 }
      );
      const expectedHighlight = await resolveCssColor(ocean.tokens.light["--sc-highlight"]);
      const expectedHighlightText = await resolveCssColor(ocean.tokens.light["--sc-highlight-text"]);
      const expectedBorder = await resolveCssColor(ocean.tokens.light["--sc-border"]);
      const expectedRing = await resolveCssColor(ocean.tokens.light["--sc-ring"]);

      const btnPrimary = await getStyles("#root-btn-primary");
      const btnHighlight = await getStyles("#root-btn-highlight");
      const badgeHighlight = await getStyles("#root-badge-highlight");
      const link = await getStyles("#root-link");
      const card = await getStyles("#stage-root");

      assert.equal(btnPrimary.bg, expectedPrimary);
      assert.equal(btnHighlight.bg, expectedHighlight);
      assert.equal(badgeHighlight.bg, expectedHighlight);
      assert.equal(link.color, expectedHighlightText);
      assert.equal(card.borderColor, expectedBorder);

      // Focus ring on #root-input uses --sc-ring
      await page.focus("#root-input");
      const inputRing = await page.evaluate(() => {
        const el = document.getElementById("root-input");
        const probe = document.createElement("div");
        probe.style.color = getComputedStyle(el).getPropertyValue("--sc-ring").trim();
        document.body.appendChild(probe);
        const resolved = getComputedStyle(probe).color;
        probe.remove();
        return {
          resolved,
          boxShadow: getComputedStyle(el).boxShadow,
        };
      });
      assert.equal(inputRing.resolved, expectedRing);
      assert.notEqual(inputRing.boxShadow, "none");

      await page.screenshot({ path: resolve("test/screenshots/theme-matrix-light.png"), fullPage: true });
    });

    await runAsyncCheck("B2b. Ocean dark on <html>", async () => {
      const expectedDarkPrimary = await resolveCssColor(ocean.tokens.dark["--sc-primary"]);
      await page.evaluate(() => {
        document.documentElement.classList.add("sc-dark");
        document.documentElement.setAttribute("data-sc-theme", "ocean");
      });
      await page.waitForFunction(
        (exp) =>
          getComputedStyle(document.querySelector("#root-btn-primary")).backgroundColor === exp &&
          document.getAnimations().every((a) => a.playState !== "running"),
        expectedDarkPrimary,
        { timeout: 3000 }
      );
      const btnPrimary = await getStyles("#root-btn-primary");
      assert.equal(btnPrimary.bg, expectedDarkPrimary);
      await page.screenshot({ path: resolve("test/screenshots/theme-matrix-dark.png"), fullPage: true });
    });

    await runAsyncCheck("B2c. Ocean light & dark on <body>", async () => {
      const expectedLightPrimary = await resolveCssColor(ocean.tokens.light["--sc-primary"]);
      await page.evaluate(() => {
        document.documentElement.classList.remove("sc-dark");
        document.documentElement.removeAttribute("data-sc-theme");
        document.body.setAttribute("data-sc-theme", "ocean");
      });
      await page.waitForFunction(
        (exp) => getComputedStyle(document.querySelector("#root-btn-primary")).backgroundColor === exp,
        expectedLightPrimary,
        { timeout: 3000 }
      );
      assert.equal((await getStyles("#root-btn-primary")).bg, expectedLightPrimary);

      const expectedDarkPrimary = await resolveCssColor(ocean.tokens.dark["--sc-primary"]);
      await page.evaluate(() => {
        document.documentElement.classList.add("sc-dark");
      });
      await page.waitForFunction(
        (exp) => getComputedStyle(document.querySelector("#root-btn-primary")).backgroundColor === exp,
        expectedDarkPrimary,
        { timeout: 3000 }
      );
      assert.equal((await getStyles("#root-btn-primary")).bg, expectedDarkPrimary);
    });

    await runAsyncCheck("B2d. Nested dark section inside light themed page (#nested-dark)", async () => {
      const expectedDarkPrimary = await resolveCssColor(ocean.tokens.dark["--sc-primary"]);
      await page.evaluate(() => {
        document.body.removeAttribute("data-sc-theme");
        document.documentElement.classList.remove("sc-dark");
        document.documentElement.setAttribute("data-sc-theme", "ocean");
      });
      const expectedLightPrimary = await resolveCssColor(ocean.tokens.light["--sc-primary"]);
      await page.waitForFunction(
        ([expLight, expDark]) =>
          getComputedStyle(document.querySelector("#root-btn-primary")).backgroundColor === expLight &&
          getComputedStyle(document.querySelector("#nd-btn-primary")).backgroundColor === expDark &&
          document.getAnimations().every((a) => a.playState !== "running"),
        [expectedLightPrimary, expectedDarkPrimary],
        { timeout: 3000 }
      );
      const ndBtn = await getStyles("#nd-btn-primary");
      assert.equal(ndBtn.bg, expectedDarkPrimary);
    });

    await runAsyncCheck("B2e. Themed section inside dark ancestor (#dark-host -> #nested-themed)", async () => {
      const expectedDarkPrimary = await resolveCssColor(ocean.tokens.dark["--sc-primary"]);
      const dtBtn = await getStyles("#dt-btn-primary");
      assert.equal(dtBtn.bg, expectedDarkPrimary);
    });

    await runAsyncCheck("B2f. Two themes side by side (#side-a ocean vs #side-b forest)", async () => {
      const expOcean = await resolveCssColor(ocean.tokens.light["--sc-primary"]);
      const expForest = await resolveCssColor(forest.tokens.light["--sc-primary"]);
      await page.waitForFunction(
        ([a, b]) =>
          getComputedStyle(document.querySelector("#a-btn-primary")).backgroundColor === a &&
          getComputedStyle(document.querySelector("#b-btn-primary")).backgroundColor === b &&
          document.getAnimations().every((anim) => anim.playState !== "running"),
        [expOcean, expForest],
        { timeout: 3000 }
      );
      const aPrimary = await getStyles("#a-btn-primary");
      const bPrimary = await getStyles("#b-btn-primary");
      const aHighlight = await getStyles("#a-btn-highlight");
      const bHighlight = await getStyles("#b-btn-highlight");
      const aBadge = await getStyles("#a-badge-highlight");
      const bBadge = await getStyles("#b-badge-highlight");
      const aLink = await getStyles("#a-link");
      const bLink = await getStyles("#b-link");

      assert.equal(aPrimary.bg, await resolveCssColor(ocean.tokens.light["--sc-primary"]));
      assert.equal(bPrimary.bg, await resolveCssColor(forest.tokens.light["--sc-primary"]));
      assert.equal(aHighlight.bg, await resolveCssColor(ocean.tokens.light["--sc-highlight"]));
      assert.equal(bHighlight.bg, await resolveCssColor(forest.tokens.light["--sc-highlight"]));
      assert.equal(aBadge.bg, await resolveCssColor(ocean.tokens.light["--sc-highlight"]));
      assert.equal(bBadge.bg, await resolveCssColor(forest.tokens.light["--sc-highlight"]));
      assert.equal(aLink.color, await resolveCssColor(ocean.tokens.light["--sc-highlight-text"]));
      assert.equal(bLink.color, await resolveCssColor(forest.tokens.light["--sc-highlight-text"]));
      assert.notEqual(aPrimary.bg, bPrimary.bg);
      assert.notEqual(aHighlight.bg, bHighlight.bg);
    });

    // B3: Runtime chart re-theming & F5 preservation
    await runAsyncCheck("B3. Runtime chart re-theming & F5 preservation", async () => {
      await page.evaluate(() => {
        document.documentElement.classList.remove("sc-dark");
        document.documentElement.removeAttribute("data-sc-theme");
        document.body.removeAttribute("data-sc-theme");
      });
      await page.waitForTimeout(50);

      await page.evaluate(() => {
        const ch = window.Chart.getChart("theme-chart");
        window.__chartUpdateCount = 0;
        const orig = ch.update.bind(ch);
        ch.update = function (...args) {
          window.__chartUpdateCount += 1;
          return orig(...args);
        };
      });

      // Open & close #theme-dialog -> sc-scroll-locked -> 0 chart updates
      await page.click("#open-theme-dialog");
      await page.waitForFunction(() => document.getElementById("theme-dialog").open);
      await page.click("#theme-dialog [data-sc-close]");
      await page.waitForFunction(() => !document.getElementById("theme-dialog").open);
      await page.waitForTimeout(50);

      const countAfterDialog = await page.evaluate(() => window.__chartUpdateCount);
      assert.equal(countAfterDialog, 0, `Expected 0 chart updates on dialog, got ${countAfterDialog}`);

      // Switch to ocean
      await page.evaluate(() => {
        document.documentElement.setAttribute("data-sc-theme", "ocean");
      });
      await page.waitForFunction(() => window.__chartUpdateCount === 1);
      const oceanChart = await page.evaluate(() => {
        const ch = window.Chart.getChart("theme-chart");
        const pal = window.SlickCSS.chartPalette(document.getElementById("theme-chart").parentElement);
        return { ds0: ch.data.datasets[0].backgroundColor, pal0: pal[0] };
      });
      assert.equal(oceanChart.ds0, oceanChart.pal0);

      // Switch to forest
      await page.evaluate(() => {
        document.documentElement.setAttribute("data-sc-theme", "forest");
      });
      await page.waitForFunction(() => window.__chartUpdateCount === 2);
      const forestChart = await page.evaluate(() => {
        const ch = window.Chart.getChart("theme-chart");
        const pal = window.SlickCSS.chartPalette(document.getElementById("theme-chart").parentElement);
        return { ds0: ch.data.datasets[0].backgroundColor, pal0: pal[0] };
      });
      assert.equal(forestChart.ds0, forestChart.pal0);
      assert.notEqual(forestChart.ds0, oceanChart.ds0);
    });
  }

  assert.equal(pageErrors.length, 0, `Browser errors: ${pageErrors.join("; ")}`);
} finally {
  await browser.close();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log("ALL THEME TESTS PASSED");
