import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

export const SITE_DIR = path.resolve(import.meta.dirname, "..");

export function getOutDir() {
  return process.env.SITE_OUT_DIR
    ? path.resolve(process.env.SITE_OUT_DIR)
    : path.join(SITE_DIR, "_site");
}

export function getSlickCssDir() {
  return process.env.SLICK_CSS_DIR
    ? path.resolve(process.env.SLICK_CSS_DIR)
    : path.resolve(SITE_DIR, "..");
}

export const REQUIRED_FRAMEWORK_FILES = [
  "package.json",
  "dist/slick.css",
  "dist/slick.min.css",
  "dist/slick.js",
  "dist/slick.min.js",
  "dist/slick-table.min.js",
  "dist/slick-chart.min.js",
  "src/tokens.css",
  "src/slick.js",
  "src/slick-table.js",
  "src/slick-chart.js",
  "docs/REFERENCE.md",
  "scripts/theme-derive.mjs",
];

export function assertSlickCssReady(dir = getSlickCssDir()) {
  if (!fs.existsSync(dir)) {
    throw new Error(
      `Missing sibling slick-css checkout at "${dir}". Set SLICK_CSS_DIR or clone slick-css next to this repository.`
    );
  }
  const missing = REQUIRED_FRAMEWORK_FILES.filter(
    (rel) => !fs.existsSync(path.join(dir, rel))
  );
  if (missing.length > 0) {
    throw new Error(
      `Incomplete slick-css checkout at "${dir}". Missing: ${missing.join(", ")}`
    );
  }
}

export function assertSlickCssClean(dir = getSlickCssDir()) {
  assertSlickCssReady(dir);
  let out;
  try {
    out = execFileSync("git", ["-C", dir, "status", "--porcelain"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (err) {
    throw new Error(
      `Unable to inspect git status for slick-css at "${dir}": ${err.message}`
    );
  }
  if (out.trim() !== "") {
    throw new Error(
      `Sibling slick-css checkout at "${dir}" has uncommitted changes:\n${out.trim()}`
    );
  }
}

export function walkFiles(dir, predicate = () => true) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (entry.isFile() && predicate(full)) {
      results.push(full);
    }
  }
  return results.sort();
}

export function extractCssClasses(cssText) {
  const noComments = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const classes = new Set();
  for (const m of noComments.matchAll(/\.(sc-[a-z0-9-]+(?:\\@[a-z0-9]+)?)/g)) {
    classes.add(m[1].replace(/\\@/g, "@"));
  }
  return classes;
}

export function extractJsClassHooks(jsText) {
  const classes = new Set();
  for (const m of jsText.matchAll(
    /classList\.(?:contains|add|remove|toggle)\(\s*["'](sc-[a-z0-9-]+)["']/g
  )) {
    classes.add(m[1]);
  }
  for (const m of jsText.matchAll(/["'][^"']*\.(sc-[a-z0-9-]+)[^"']*["']/g)) {
    classes.add(m[1]);
  }
  return classes;
}

export function extractDocCssClasses(cssText) {
  const noComments = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const classes = new Set();
  for (const m of noComments.matchAll(/\.(doc-[a-z0-9-]+)/g)) {
    classes.add(m[1]);
  }
  return classes;
}

export function extractTokens(tokensCssText) {
  const noComments = tokensCssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const tokens = new Set();
  for (const m of noComments.matchAll(/(--sc-[a-z0-9-]+)\s*:/g)) {
    tokens.add(m[1]);
  }
  return tokens;
}

export function extractDataAttrs(slickCssDir = getSlickCssDir()) {
  const srcDir = path.join(slickCssDir, "src");
  const attrs = new Set();
  for (const name of fs.readdirSync(srcDir)) {
    if (!name.endsWith(".js") && !name.endsWith(".css")) continue;
    const text = fs.readFileSync(path.join(srcDir, name), "utf8");
    for (const m of text.matchAll(/data-sc-[a-z0-9-]+/g)) {
      attrs.add(m[0]);
    }
  }
  return attrs;
}

export function formatKB(bytes) {
  return (bytes / 1024).toFixed(1) + " KB";
}
