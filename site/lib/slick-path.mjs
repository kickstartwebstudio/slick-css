import fs from "node:fs";
import path from "node:path";

const REQUIRED_FILES = [
  "package.json",
  "dist/slick.css",
  "dist/slick.min.css",
  "dist/slick.js",
  "dist/slick.min.js",
  "dist/slick-table.min.js",
  "dist/slick-chart.min.js",
  "src/tokens.css",
  "docs/REFERENCE.md",
  "scripts/theme-derive.mjs",
];

export function resolveSlickCssDir() {
  const dir = process.env.SLICK_CSS_DIR
    ? path.resolve(process.env.SLICK_CSS_DIR)
    : path.resolve(import.meta.dirname, "../..");

  if (!fs.existsSync(dir)) {
    throw new Error(
      `Missing sibling slick-css directory at "${dir}". Set SLICK_CSS_DIR or place slick-css next to this repository.`
    );
  }
  const missing = REQUIRED_FILES.filter((f) => !fs.existsSync(path.join(dir, f)));
  if (missing.length > 0) {
    throw new Error(
      `Incomplete slick-css directory at "${dir}". Missing: ${missing.join(", ")}`
    );
  }
  return dir;
}
