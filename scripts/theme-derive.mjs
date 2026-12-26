// Pure ES module: zero dependencies, no Node or DOM APIs.

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const OKLCH_RE = /^oklch\(\s*[0-9.]+\s+[0-9.]+\s+[0-9.]+(?:\s*\/\s*[0-9.]+%?)?\s*\)$/;
const NAME_RE = /^[a-z0-9][a-z0-9-]*$/;

export const BRAND_TOKENS = [
  "--sc-primary",
  "--sc-primary-foreground",
  "--sc-highlight",
  "--sc-highlight-foreground",
  "--sc-highlight-text",
  "--sc-ring",
];

function validateOverrideValue(val, key, mode) {
  if (typeof val !== "string" || /[;{}\r\n]/.test(val)) {
    throw new Error(`Invalid override value "${val}" for ${mode} ${key}.`);
  }
  const s = val.trim();
  if (HEX_RE.test(s)) return normalizeHex(s, `${mode} ${key}`);
  if (OKLCH_RE.test(s)) return s;
  throw new Error(`Invalid override value "${val}" for ${mode} ${key}. Expected #rgb, #rrggbb, or oklch(...).`);
}

function normalizeHex(hex, label = "color") {
  if (typeof hex !== "string" || !HEX_RE.test(hex.trim())) {
    throw new Error(`Invalid ${label} hex "${hex}". Expected #rgb or #rrggbb.`);
  }
  let clean = hex.trim().slice(1).toLowerCase();
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  return "#" + clean;
}

function hexToSrgb01(hex) {
  const n = normalizeHex(hex);
  return [
    parseInt(n.slice(1, 3), 16) / 255,
    parseInt(n.slice(3, 5), 16) / 255,
    parseInt(n.slice(5, 7), 16) / 255,
  ];
}

function srgbToLinear(u) {
  return u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4);
}

function linearToSrgb(u) {
  const c = Math.max(0, Math.min(1, u));
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function linearSrgbToOklab(r, g, b) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  };
}

function oklabToLinearSrgb(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

function oklchToOklab({ l, c, h }) {
  const rad = (h * Math.PI) / 180;
  return { L: l, a: c * Math.cos(rad), b: c * Math.sin(rad) };
}

function oklabToOklch({ L, a, b }) {
  const c = Math.hypot(a, b);
  if (c < 1e-6) return { l: L, c: 0, h: 0 };
  const h = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return { l: L, c, h };
}

function inSrgbGamut(l, c, h) {
  const { L, a, b } = oklchToOklab({ l, c, h });
  const [r, g, bl] = oklabToLinearSrgb(L, a, b);
  const eps = 1e-6;
  return r >= -eps && r <= 1 + eps && g >= -eps && g <= 1 + eps && bl >= -eps && bl <= 1 + eps;
}

function fitGamut({ l, c, h }) {
  const L = Math.max(0, Math.min(1, l));
  const H = ((h % 360) + 360) % 360;
  let C = Math.max(0, c);
  if (L <= 0) return { l: 0, c: 0, h: 0 };
  if (L >= 1) return { l: 1, c: 0, h: 0 };
  if (C === 0 || inSrgbGamut(L, C, H)) return { l: L, c: C, h: C < 1e-6 ? 0 : H };

  let lo = 0;
  let hi = C;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) * 0.5;
    if (inSrgbGamut(L, mid, H)) lo = mid;
    else hi = mid;
  }
  return { l: L, c: lo, h: lo < 1e-6 ? 0 : H };
}

export function hexToOklch(hex) {
  const [r, g, b] = hexToSrgb01(hex).map(srgbToLinear);
  return oklabToOklch(linearSrgbToOklab(r, g, b));
}

export function oklchToHex(oklch) {
  const fitted = fitGamut(oklch);
  const { L, a, b } = oklchToOklab(fitted);
  const rgb = oklabToLinearSrgb(L, a, b).map((u) => Math.round(linearToSrgb(u) * 255));
  return "#" + rgb.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("");
}

function relLuminance(oklch) {
  const fitted = fitGamut(oklch);
  const { L, a, b } = oklchToOklab(fitted);
  const [r, g, bl] = oklabToLinearSrgb(L, a, b).map((u) => Math.max(0, Math.min(1, u)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

function oklchContrast(c1, c2) {
  const l1 = relLuminance(c1);
  const l2 = relLuminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function contrastRatio(hex1, hex2) {
  return oklchContrast(hexToOklch(hex1), hexToOklch(hex2));
}

function nudgeToward(color, bg, minRatio, targetL) {
  let lo = color.l;
  let hi = targetL;
  let best = fitGamut({ l: targetL, c: color.c, h: color.h });
  if (oklchContrast(best, bg) < minRatio) return null;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) * 0.5;
    const cand = fitGamut({ l: mid, c: color.c, h: color.h });
    if (oklchContrast(cand, bg) >= minRatio) {
      best = cand;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return best;
}

function ensureContrast(color, bgs, minRatio, preferDir = "darker") {
  const targetMin = minRatio + 0.05;
  const list = Array.isArray(bgs) ? bgs : [bgs];
  const passes = (c) => list.every((bg) => oklchContrast(c, bg) >= targetMin);
  const base = fitGamut(color);
  if (passes(base)) return base;

  const dirs = preferDir === "lighter" ? [1, 0] : [0, 1];
  for (const targetL of dirs) {
    let lo = base.l;
    let hi = targetL;
    const extreme = fitGamut({ l: targetL, c: base.c, h: base.h });
    if (!passes(extreme)) continue;
    let best = extreme;
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) * 0.5;
      const cand = fitGamut({ l: mid, c: base.c, h: base.h });
      if (passes(cand)) {
        best = cand;
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return best;
  }
  // Fallback: pure black or pure white
  const w = { l: 1, c: 0, h: 0 };
  const bk = { l: 0, c: 0, h: 0 };
  const minW = Math.min(...list.map((bg) => oklchContrast(w, bg)));
  const minB = Math.min(...list.map((bg) => oklchContrast(bk, bg)));
  return minW >= minB ? w : bk;
}

function pickForeground(bg, minRatio = 4.5) {
  const targetMin = minRatio + 0.05;
  const nearWhite = { l: 0.985, c: 0, h: 0 };
  const nearBlack = { l: 0.145, c: 0, h: 0 };
  const cw = oklchContrast(nearWhite, bg);
  const cb = oklchContrast(nearBlack, bg);
  if (cw >= cb) {
    return cw >= targetMin ? nearWhite : nudgeToward(nearWhite, bg, targetMin, 1) || { l: 1, c: 0, h: 0 };
  }
  return cb >= targetMin ? nearBlack : nudgeToward(nearBlack, bg, targetMin, 0) || { l: 0, c: 0, h: 0 };
}

function roundNum(n, digits) {
  const f = Math.pow(10, digits);
  return Math.round(n * f) / f;
}

function fmtOklch(color) {
  let fitted = fitGamut(color);
  let l = roundNum(fitted.l, 3);
  let c = roundNum(fitted.c, 3);
  let h = c === 0 ? 0 : roundNum(fitted.h, 1);
  if (l > 0 && l < 1 && c > 0 && !inSrgbGamut(l, c, h)) {
    while (c > 0 && !inSrgbGamut(l, c, h)) {
      c = roundNum(c - 0.001, 3);
    }
    if (c <= 0) {
      c = 0;
      h = 0;
    }
  }
  return `oklch(${l} ${c} ${h})`;
}

function parseTokenColor(str) {
  const s = String(str).trim();
  if (s.startsWith("#")) return hexToOklch(s);
  const m = s.match(/^oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)/);
  if (!m) return { l: 0.5, c: 0, h: 0 };
  return { l: parseFloat(m[1]), c: parseFloat(m[2]), h: parseFloat(m[3]) };
}

function oklabDist(c1, c2) {
  const p1 = oklchToOklab(c1);
  const p2 = oklchToOklab(c2);
  return Math.hypot(p1.L - p2.L, p1.a - p2.a, p1.b - p2.b);
}

function hueDist(h1, h2) {
  const d = Math.abs(h1 - h2) % 360;
  return d > 180 ? 360 - d : d;
}

function deriveCharts(seeds, card, isDark) {
  const out = [];
  const hueOffsets = [0, 60, 140, 210, 280];
  const baseHue = seeds[0].c >= 0.02 ? seeds[0].h : seeds[1].c >= 0.02 ? seeds[1].h : 210;
  const baseChroma = Math.max(0.14, Math.min(0.20, seeds[0].c || seeds[1].c || 0.16));

  for (let i = 0; i < 5; i++) {
    let cand =
      i < seeds.length
        ? seeds[i]
        : fitGamut({
            l: isDark ? 0.68 : 0.58,
            c: baseChroma,
            h: (baseHue + hueOffsets[i]) % 360,
          });

    cand = ensureContrast(cand, card, 3.0, isDark ? "lighter" : "darker");

    const minDist = (c) =>
      out.length === 0 ? Infinity : Math.min(...out.map((prev) => oklabDist(c, prev)));

    if (minDist(cand) < 0.08) {
      const hShifts = [0, 35, -35, 75, -75, 115, -115, 155, -155, 180];
      const lSteps = isDark
        ? [cand.l, 0.72, 0.58, 0.84, 0.48, 0.92]
        : [cand.l, 0.56, 0.44, 0.68, 0.34, 0.22];
      const cSteps = [Math.max(cand.c, 0.14), 0.18, 0.10, 0];
      let found = null;
      outer: for (const cs of cSteps) {
        for (const hs of hShifts) {
          for (const ls of lSteps) {
            const tryC = ensureContrast(
              { l: ls, c: cs, h: (cand.h + hs + 360) % 360 },
              card,
              3.0,
              isDark ? "lighter" : "darker"
            );
            if (minDist(tryC) >= 0.085) {
              found = tryC;
              break outer;
            }
          }
        }
      }
      if (found) cand = found;
    }
    out.push(cand);
  }
  return out;
}

export function parseThemeHeader(css) {
  if (typeof css !== "string") throw new Error("Theme CSS must be a string.");
  const firstLine = css.split(/\r?\n/, 1)[0].trim();
  const m = firstLine.match(/^\/\*\s*slick-theme\s+(\{.*\})\s*\*\/$/);
  if (!m) {
    throw new Error("Missing or invalid /* slick-theme {...} */ header on line 1.");
  }
  let parsed;
  try {
    parsed = JSON.parse(m[1]);
  } catch (err) {
    throw new Error(`Invalid JSON in slick-theme header: ${err.message}`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("slick-theme header must be a JSON object.");
  }
  return parsed;
}

export function deriveTheme(options = {}) {
  if (!options || typeof options !== "object") {
    throw new Error("Options object is required.");
  }
  const name = typeof options.name === "string" ? options.name.trim() : "";
  if (!NAME_RE.test(name)) {
    throw new Error(`Invalid theme name "${options.name}". Must match /^[a-z0-9][a-z0-9-]*$/.`);
  }
  const primaryHex = normalizeHex(options.primary, "primary");
  const highlightHex =
    options.highlight !== undefined && options.highlight !== ""
      ? normalizeHex(options.highlight, "highlight")
      : primaryHex;

  let extraHexes = [];
  if (options.extra !== undefined) {
    if (!Array.isArray(options.extra)) throw new Error("extra must be an array of hex strings.");
    if (options.extra.length > 3) throw new Error("extra supports at most 3 colors.");
    extraHexes = options.extra.map((h, i) => normalizeHex(h, `extra[${i}]`));
  }

  const tint = options.tint === undefined ? 0.5 : Number(options.tint);
  if (!Number.isFinite(tint) || tint < 0 || tint > 1) {
    throw new Error(`Invalid tint "${options.tint}". Must be between 0 and 1.`);
  }

  const ringFollows = options.ringFollows === undefined ? "primary" : options.ringFollows;
  if (ringFollows !== "primary" && ringFollows !== "highlight") {
    throw new Error(`Invalid ringFollows "${ringFollows}". Use "primary" or "highlight".`);
  }

  const sidebarMode = options.sidebar === undefined ? "light" : options.sidebar;
  if (sidebarMode !== "light" && sidebarMode !== "brand") {
    throw new Error(`Invalid sidebar "${sidebarMode}". Use "light" or "brand".`);
  }

  let radius = undefined;
  if (options.radius !== undefined && options.radius !== "") {
    if (typeof options.radius !== "string" || /[;{}\r\n]/.test(options.radius)) {
      throw new Error(`Invalid radius "${options.radius}".`);
    }
    radius = options.radius.trim();
  }

  const scope = options.scope === undefined ? "full" : options.scope;
  if (scope !== "full" && scope !== "brand") {
    throw new Error(`Invalid scope "${options.scope}". Use "full" or "brand".`);
  }

  if (options.overrides !== undefined && (options.overrides === null || typeof options.overrides !== "object" || Array.isArray(options.overrides))) {
    throw new Error("overrides must be an object with optional light and dark maps.");
  }

  const pOklch = hexToOklch(primaryHex);
  const hOklch = hexToOklch(highlightHex);
  const extraOklch = extraHexes.map(hexToOklch);

  const adjustments = [];
  const warnings = [];

  if (pOklch.c > 0.04 && hueDist(pOklch.h, 27.325) <= 20) {
    warnings.push(`Primary ${primaryHex} is close in hue to destructive red (27.3°); error states may look similar.`);
  }
  if (highlightHex !== primaryHex && hOklch.c > 0.04 && hueDist(hOklch.h, 27.325) <= 20) {
    warnings.push(`Highlight ${highlightHex} is close in hue to destructive red (27.3°); error states may look similar.`);
  }

  const Hp = pOklch.c < 0.005 ? 0 : pOklch.h;
  const nc = pOklch.c < 0.005 ? 0 : tint * 0.02;

  // Light neutrals
  const lBg = tint === 0 ? { l: 1, c: 0, h: 0 } : fitGamut({ l: 0.992, c: nc * 0.25, h: Hp });
  const lCard = { l: 1, c: 0, h: 0 };
  const lPop = { l: 1, c: 0, h: 0 };
  const lFg = ensureContrast({ l: 0.145, c: nc * 0.5, h: Hp }, [lBg, lCard, lPop], 4.5, "darker");
  const lSec = fitGamut({ l: 0.97, c: nc * 0.6, h: Hp });
  const lSecFg = ensureContrast({ l: 0.205, c: nc * 0.8, h: Hp }, lSec, 4.5, "darker");
  const lMut = fitGamut({ l: 0.97, c: nc * 0.6, h: Hp });
  const lMutFg = ensureContrast({ l: 0.556, c: nc * 0.7, h: Hp }, [lBg, lCard, lMut], 4.5, "darker");
  const lAcc = fitGamut({ l: 0.97, c: nc * 0.6, h: Hp });
  const lAccFg = ensureContrast({ l: 0.205, c: nc * 0.8, h: Hp }, lAcc, 4.5, "darker");
  const lBorder = fitGamut({ l: 0.922, c: nc * 0.7, h: Hp });

  // Light primary & highlight
  const lPri = fitGamut(pOklch);
  const lPriFg = pickForeground(lPri, 4.5);
  const lHi = fitGamut(hOklch);
  const lHiFg = pickForeground(lHi, 4.5);
  let lHiText = lHi;
  if (oklchContrast(lHiText, lBg) < 4.5) {
    lHiText = ensureContrast(lHiText, lBg, 4.5, "darker");
    adjustments.push(`Light --sc-highlight-text darkened to ${fmtOklch(lHiText)} for >= 4.5:1 vs background.`);
  }

  // Dark neutrals
  const dBg = fitGamut({ l: 0.145, c: nc * 0.8, h: Hp });
  const dFg = ensureContrast({ l: 0.985, c: nc * 0.2, h: Hp }, dBg, 4.5, "lighter");
  const dCard = fitGamut({ l: 0.205, c: nc * 0.9, h: Hp });
  const dCardFg = ensureContrast({ l: 0.985, c: nc * 0.2, h: Hp }, dCard, 4.5, "lighter");
  const dPop = dCard;
  const dPopFg = dCardFg;
  const dSec = fitGamut({ l: 0.269, c: nc, h: Hp });
  const dSecFg = ensureContrast({ l: 0.985, c: nc * 0.2, h: Hp }, dSec, 4.5, "lighter");
  const dMut = dSec;
  const dMutFg = ensureContrast({ l: 0.708, c: nc * 0.7, h: Hp }, [dBg, dCard, dMut], 4.5, "lighter");
  const dAcc = fitGamut({ l: 0.371, c: nc, h: Hp });
  const dAccFg = ensureContrast({ l: 0.985, c: nc * 0.2, h: Hp }, dAcc, 4.5, "lighter");

  // Dark primary & highlight (lift if L < 0.60)
  let dPri = fitGamut(pOklch);
  if (pOklch.l < 0.6) {
    dPri = fitGamut({ l: 0.8, c: pOklch.c, h: pOklch.h });
    adjustments.push(`Dark --sc-primary lifted from L=${roundNum(pOklch.l, 3)} to L=0.8.`);
  }
  const dPriFg = pickForeground(dPri, 4.5);

  let dHi = fitGamut(hOklch);
  if (hOklch.l < 0.6) {
    dHi = fitGamut({ l: 0.8, c: hOklch.c, h: hOklch.h });
    adjustments.push(`Dark --sc-highlight lifted from L=${roundNum(hOklch.l, 3)} to L=0.8.`);
  }
  const dHiFg = pickForeground(dHi, 4.5);

  let dHiText = dHi;
  if (oklchContrast(dHiText, dBg) < 4.5) {
    dHiText = ensureContrast(dHiText, dBg, 4.5, "lighter");
    adjustments.push(`Dark --sc-highlight-text lifted to ${fmtOklch(dHiText)} for >= 4.5:1 vs background.`);
  }

  // Ring
  const ringBase = ringFollows === "highlight" ? hOklch : pOklch;
  const lRing =
    tint === 0 && ringBase.c < 0.005
      ? { l: 0.708, c: 0, h: 0 }
      : fitGamut({ l: 0.62, c: Math.min(ringBase.c, 0.14), h: ringBase.h });
  const dRing =
    tint === 0 && ringBase.c < 0.005
      ? { l: 0.556, c: 0, h: 0 }
      : fitGamut({ l: 0.58, c: Math.min(ringBase.c, 0.14), h: ringBase.h });

  // Sidebar
  let lSb, lSbFg, lSbAcc, lSbAccFg, lSbBorder;
  let dSb, dSbFg, dSbAcc, dSbAccFg, dSbBorder;

  if (sidebarMode === "brand") {
    lSb = lPri;
    lSbFg = pickForeground(lSb, 4.5);
    lSbAcc =
      lSb.l < 0.5
        ? fitGamut({ l: Math.min(0.95, lSb.l + 0.08), c: lSb.c, h: lSb.h })
        : fitGamut({ l: Math.max(0.05, lSb.l - 0.06), c: lSb.c, h: lSb.h });
    lSbAccFg = pickForeground(lSbAcc, 4.5);
    lSbBorder = lSb.l < 0.5 ? "oklch(1 0 0 / 15%)" : "oklch(0 0 0 / 12%)";

    dSb = fitGamut({ l: 0.19, c: Math.min(pOklch.c, 0.08), h: Hp });
    dSbFg = pickForeground(dSb, 4.5);
    dSbAcc = fitGamut({ l: 0.27, c: Math.min(pOklch.c, 0.09), h: Hp });
    dSbAccFg = pickForeground(dSbAcc, 4.5);
    dSbBorder = "oklch(1 0 0 / 10%)";
  } else {
    lSb = fitGamut({ l: 0.985, c: nc * 0.4, h: Hp });
    lSbFg = ensureContrast({ l: 0.145, c: nc * 0.5, h: Hp }, lSb, 4.5, "darker");
    lSbAcc = lAcc;
    lSbAccFg = ensureContrast({ l: 0.205, c: nc * 0.8, h: Hp }, lSbAcc, 4.5, "darker");
    lSbBorder = fmtOklch(lBorder);

    dSb = dCard;
    dSbFg = ensureContrast({ l: 0.985, c: nc * 0.2, h: Hp }, dSb, 4.5, "lighter");
    dSbAcc = dSec;
    dSbAccFg = ensureContrast({ l: 0.985, c: nc * 0.2, h: Hp }, dSbAcc, 4.5, "lighter");
    dSbBorder = "oklch(1 0 0 / 10%)";
  }

  // Charts
  const lCharts = deriveCharts([lHi, lPri, ...extraOklch], lCard, false);
  const dCharts = deriveCharts([dHi, dPri, ...extraOklch], dCard, true);

  const lightTokens = {
    "--sc-background": oklchToHex(lBg),
    "--sc-foreground": oklchToHex(lFg),
    "--sc-card": oklchToHex(lCard),
    "--sc-card-foreground": oklchToHex(lFg),
    "--sc-popover": oklchToHex(lPop),
    "--sc-popover-foreground": oklchToHex(lFg),
    "--sc-primary": oklchToHex(lPri),
    "--sc-primary-foreground": oklchToHex(lPriFg),
    "--sc-highlight": oklchToHex(lHi),
    "--sc-highlight-foreground": oklchToHex(lHiFg),
    "--sc-highlight-text": oklchToHex(lHiText),
    "--sc-secondary": oklchToHex(lSec),
    "--sc-secondary-foreground": oklchToHex(lSecFg),
    "--sc-muted": oklchToHex(lMut),
    "--sc-muted-foreground": oklchToHex(lMutFg),
    "--sc-accent": oklchToHex(lAcc),
    "--sc-accent-foreground": oklchToHex(lAccFg),
    "--sc-info": oklchToHex({ l: 0.5, c: 0.17, h: 255 }),
    "--sc-success": oklchToHex({ l: 0.48, c: 0.14, h: 163 }),
    "--sc-warning": oklchToHex({ l: 0.76, c: 0.17, h: 70 }),
    "--sc-destructive": oklchToHex({ l: 0.577, c: 0.245, h: 27.325 }),
    "--sc-border": oklchToHex(lBorder),
    "--sc-input": oklchToHex(lBorder),
    "--sc-ring": oklchToHex(lRing),
    "--sc-sidebar": oklchToHex(lSb),
    "--sc-sidebar-foreground": oklchToHex(lSbFg),
    "--sc-sidebar-accent": oklchToHex(lSbAcc),
    "--sc-sidebar-accent-foreground": oklchToHex(lSbAccFg),
    "--sc-sidebar-border": lSbBorder,
    "--sc-chart-1": oklchToHex(lCharts[0]),
    "--sc-chart-2": oklchToHex(lCharts[1]),
    "--sc-chart-3": oklchToHex(lCharts[2]),
    "--sc-chart-4": oklchToHex(lCharts[3]),
    "--sc-chart-5": oklchToHex(lCharts[4]),
  };

  const darkTokens = {
    "--sc-background": oklchToHex(dBg),
    "--sc-foreground": oklchToHex(dFg),
    "--sc-card": oklchToHex(dCard),
    "--sc-card-foreground": oklchToHex(dCardFg),
    "--sc-popover": oklchToHex(dPop),
    "--sc-popover-foreground": oklchToHex(dPopFg),
    "--sc-primary": oklchToHex(dPri),
    "--sc-primary-foreground": oklchToHex(dPriFg),
    "--sc-highlight": oklchToHex(dHi),
    "--sc-highlight-foreground": oklchToHex(dHiFg),
    "--sc-highlight-text": oklchToHex(dHiText),
    "--sc-secondary": oklchToHex(dSec),
    "--sc-secondary-foreground": oklchToHex(dSecFg),
    "--sc-muted": oklchToHex(dMut),
    "--sc-muted-foreground": oklchToHex(dMutFg),
    "--sc-accent": oklchToHex(dAcc),
    "--sc-accent-foreground": oklchToHex(dAccFg),
    "--sc-info": oklchToHex({ l: 0.74, c: 0.15, h: 255 }),
    "--sc-success": oklchToHex({ l: 0.75, c: 0.15, h: 163 }),
    "--sc-warning": oklchToHex({ l: 0.82, c: 0.16, h: 75 }),
    "--sc-destructive": oklchToHex({ l: 0.704, c: 0.191, h: 22.216 }),
    "--sc-border": "oklch(1 0 0 / 10%)",
    "--sc-input": "oklch(1 0 0 / 15%)",
    "--sc-ring": oklchToHex(dRing),
    "--sc-sidebar": oklchToHex(dSb),
    "--sc-sidebar-foreground": oklchToHex(dSbFg),
    "--sc-sidebar-accent": oklchToHex(dSbAcc),
    "--sc-sidebar-accent-foreground": oklchToHex(dSbAccFg),
    "--sc-sidebar-border": dSbBorder,
    "--sc-chart-1": oklchToHex(dCharts[0]),
    "--sc-chart-2": oklchToHex(dCharts[1]),
    "--sc-chart-3": oklchToHex(dCharts[2]),
    "--sc-chart-4": oklchToHex(dCharts[3]),
    "--sc-chart-5": oklchToHex(dCharts[4]),
  };

  const derivedLightTokens = { ...lightTokens };
  const derivedDarkTokens = { ...darkTokens };
  const cleanOverrides = {};

  if (options.overrides) {
    for (const [mode, target] of [
      ["light", lightTokens],
      ["dark", darkTokens],
    ]) {
      const src = options.overrides[mode];
      if (src === undefined) continue;
      if (!src || typeof src !== "object" || Array.isArray(src)) {
        throw new Error(`overrides.${mode} must be an object mapping token names to color values.`);
      }
      const modeOut = {};
      for (const [k, v] of Object.entries(src)) {
        if (!Object.prototype.hasOwnProperty.call(target, k)) {
          throw new Error(`Unknown override token "${k}" in overrides.${mode}.`);
        }
        const normalized = validateOverrideValue(v, k, mode);
        target[k] = normalized;
        modeOut[k] = normalized;
      }
      if (Object.keys(modeOut).length > 0) cleanOverrides[mode] = modeOut;
    }
  }

  // Contrast report using the actual formatted token strings
  const pairs = [];
  const checkSpecs = [
    ["foreground/background", "--sc-foreground", "--sc-background", 4.5],
    ["card-foreground/card", "--sc-card-foreground", "--sc-card", 4.5],
    ["popover-foreground/popover", "--sc-popover-foreground", "--sc-popover", 4.5],
    ["muted-foreground/background", "--sc-muted-foreground", "--sc-background", 4.5],
    ["primary-foreground/primary", "--sc-primary-foreground", "--sc-primary", 4.5],
    ["secondary-foreground/secondary", "--sc-secondary-foreground", "--sc-secondary", 4.5],
    ["accent-foreground/accent", "--sc-accent-foreground", "--sc-accent", 4.5],
    ["highlight-foreground/highlight", "--sc-highlight-foreground", "--sc-highlight", 4.5],
    ["highlight-text/background", "--sc-highlight-text", "--sc-background", 4.5],
    ["sidebar-foreground/sidebar", "--sc-sidebar-foreground", "--sc-sidebar", 4.5],
    ["sidebar-accent-foreground/sidebar-accent", "--sc-sidebar-accent-foreground", "--sc-sidebar-accent", 4.5],
    ["chart-1/card", "--sc-chart-1", "--sc-card", 3.0],
    ["chart-2/card", "--sc-chart-2", "--sc-card", 3.0],
    ["chart-3/card", "--sc-chart-3", "--sc-card", 3.0],
    ["chart-4/card", "--sc-chart-4", "--sc-card", 3.0],
    ["chart-5/card", "--sc-chart-5", "--sc-card", 3.0],
  ];

  for (const [mode, map] of [
    ["light", lightTokens],
    ["dark", darkTokens],
  ]) {
    for (const [pairName, fgKey, bgKey, min] of checkSpecs) {
      const fgStr = map[fgKey];
      const bgStr = map[bgKey];
      const ratio = roundNum(oklchContrast(parseTokenColor(fgStr), parseTokenColor(bgStr)), 2);
      const pass = ratio >= min;
      const level = ratio >= 7 ? "AAA" : pass ? "AA" : "Fail";
      pairs.push({ mode, name: pairName, fg: fgStr, bg: bgStr, ratio, min, level, pass });
    }
  }

  const headerObj = {
    name,
    primary: primaryHex,
    highlight: highlightHex,
    ...(extraHexes.length ? { extra: extraHexes } : {}),
    tint: roundNum(tint, 4),
    ringFollows,
    sidebar: sidebarMode,
    ...(radius ? { radius } : {}),
    ...(scope === "brand" ? { scope: "brand" } : {}),
    ...(Object.keys(cleanOverrides).length ? { overrides: cleanOverrides } : {}),
  };

  const pickBrand = (map) => {
    const out = {};
    for (const k of BRAND_TOKENS) out[k] = map[k];
    return out;
  };

  const emitLight = scope === "brand" ? pickBrand(lightTokens) : lightTokens;
  const emitDark = scope === "brand" ? pickBrand(darkTokens) : darkTokens;

  const formatBlock = (map, extraLines = []) =>
    Object.entries(map)
      .map(([k, v]) => `  ${k}:${v};`)
      .concat(extraLines)
      .join("\n");

  const radiusLines = radius
    ? [
        `  --sc-radius:${radius};`,
        `  --sc-radius-sm:calc(var(--sc-radius) * 0.6);`,
        `  --sc-radius-md:calc(var(--sc-radius) * 0.8);`,
        `  --sc-radius-lg:var(--sc-radius);`,
        `  --sc-radius-xl:calc(var(--sc-radius) * 1.4);`,
      ]
    : [];

  const surfaceLines =
    scope === "brand"
      ? []
      : [`  background-color:var(--sc-background);`, `  color:var(--sc-foreground);`];

  const css = [
    `/* slick-theme ${JSON.stringify(headerObj)} */`,
    `[data-sc-theme="${name}"]{`,
    `  color-scheme:light;`,
    formatBlock(emitLight, radiusLines),
    ...surfaceLines,
    `}`,
    `.sc-dark[data-sc-theme="${name}"],`,
    `.sc-dark [data-sc-theme="${name}"],`,
    `[data-sc-theme="${name}"] .sc-dark:not([data-sc-theme]){`,
    `  color-scheme:dark;`,
    formatBlock(emitDark, scope === "brand" ? radiusLines : []),
    ...surfaceLines,
    `}`,
    "",
  ].join("\n");

  return {
    css,
    tokens: { light: lightTokens, dark: darkTokens },
    derived: { light: derivedLightTokens, dark: derivedDarkTokens },
    report: {
      pass: pairs.every((p) => p.pass),
      pairs,
      adjustments,
      warnings,
    },
  };
}
