import path from "node:path";
import { spawnSync } from "node:child_process";
import { SITE_DIR, assertSlickCssClean } from "./helpers.mjs";
import { runStaticChecks } from "./static-checks.mjs";
import { runDynamicChecks } from "./dynamic-checks.mjs";
import { runLaunchScan } from "./launch-scan.mjs";
import { runBrowserChecks } from "./browser-checks.mjs";
import { runThemeBuilderChecks } from "./theme-builder.mjs";

const skipBuild = process.argv.includes("--no-build");
const browserName = process.env.PLAYWRIGHT_BROWSER === "webkit" ? "webkit" : "chromium";

console.log(`Running Slick CSS docs test suite (browser: ${browserName})...\n`);

// Always verify sibling slick-css exists and is clean before building/testing
assertSlickCssClean();

if (!skipBuild) {
  const eleventyBin = path.join(SITE_DIR, "node_modules/.bin/eleventy");
  const build = spawnSync(eleventyBin, [], {
    cwd: SITE_DIR,
    stdio: "inherit",
    env: process.env,
  });
  if (build.status !== 0) {
    console.error("\nFAIL: Site build failed.");
    process.exit(1);
  }
  console.log("");
}

const allResults = [];

try {
  allResults.push(...runStaticChecks());
} catch (err) {
  allResults.push({ id: "static", name: "Static checks", pass: false, details: "", errors: [err.message] });
}

try {
  allResults.push(...runDynamicChecks());
} catch (err) {
  allResults.push({ id: 10, name: "Dynamic checks", pass: false, details: "", errors: [err.message] });
}

try {
  allResults.push(...runLaunchScan());
} catch (err) {
  allResults.push({ id: 11, name: "Launch scan", pass: false, details: "", errors: [err.message] });
}

try {
  allResults.push(...(await runBrowserChecks()));
} catch (err) {
  allResults.push({ id: "browser", name: "Browser checks", pass: false, details: "", errors: [err.message] });
}

try {
  allResults.push(...(await runThemeBuilderChecks()));
} catch (err) {
  allResults.push({ id: 13, name: "Theme builder", pass: false, details: "", errors: [err.message] });
}

allResults.sort((a, b) => Number(a.id) - Number(b.id));

console.log("\n=== Test Summary ===");
let passed = 0;
let failed = 0;
for (const r of allResults) {
  const status = r.pass ? "PASS" : "FAIL";
  console.log(`${status} [Test ${String(r.id).padStart(2, " ")}] ${r.name} — ${r.details}`);
  if (!r.pass) {
    failed += 1;
    const shown = r.errors.slice(0, 15);
    for (const e of shown) console.error(`    - ${e}`);
    if (r.errors.length > shown.length) {
      console.error(`    ... and ${r.errors.length - shown.length} more error(s)`);
    }
  } else {
    passed += 1;
  }
}

console.log(`\n${passed}/${allResults.length} checks passed (${browserName}).`);
process.exit(failed > 0 ? 1 : 0);
