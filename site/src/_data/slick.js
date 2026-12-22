import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { resolveSlickCssDir } from "../../lib/slick-path.mjs";

function measureFile(filePath) {
  const buf = fs.readFileSync(filePath);
  const gz = zlib.gzipSync(buf).length;
  return {
    raw: buf.length,
    gzip: gz,
    rawKB: (buf.length / 1024).toFixed(1) + " KB",
    gzipKB: (gz / 1024).toFixed(1) + " KB",
  };
}

export default function () {
  const dir = resolveSlickCssDir();
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));

  let sha = "local";
  try {
    sha = execFileSync("git", ["-C", dir, "rev-parse", "--short", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    sha = "local";
  }

  const sizes = {
    css: measureFile(path.join(dir, "dist/slick.min.css")),
    js: measureFile(path.join(dir, "dist/slick.min.js")),
    table: measureFile(path.join(dir, "dist/slick-table.min.js")),
    chart: measureFile(path.join(dir, "dist/slick-chart.min.js")),
  };

  const coreGzip = sizes.css.gzip + sizes.js.gzip;
  const hasThemeBuilder = fs.existsSync(path.join(dir, "site/theme-builder"));

  return {
    name: "Slick CSS",
    version: pkg.version,
    sha,
    hasThemeBuilder,
    isCI: Boolean(process.env.GITHUB_ACTIONS || process.env.SLICK_PRODUCTION),
    siteUrl: (process.env.SITE_URL || "https://kickstartwebstudio.github.io/slick-css").replace(/\/+$/, ""),
    cdnBase: `https://cdn.jsdelivr.net/gh/kickstartwebstudio/slick-css@${pkg.version}/dist`,
    githubUrl: "https://github.com/kickstartwebstudio/slick-css",
    npmUrl: "https://www.npmjs.com/package/slick-css",
    licenseUrl: "https://github.com/kickstartwebstudio/slick-css/blob/main/LICENSE",
    noticesUrl: "https://github.com/kickstartwebstudio/slick-css/blob/main/THIRD_PARTY_NOTICES.md",
    sizes,
    coreGzip,
    coreGzipKB: (coreGzip / 1024).toFixed(1) + " KB",
  };
}
