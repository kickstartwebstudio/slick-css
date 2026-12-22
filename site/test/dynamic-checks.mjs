import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync, spawnSync } from "node:child_process";
import {
  SITE_DIR,
  getOutDir,
  getSlickCssDir,
  assertSlickCssReady,
  assertSlickCssClean,
  formatKB,
} from "./helpers.mjs";

function copyRecursive(src, dest) {
  fs.cpSync(src, dest, { recursive: true });
}

export function runDynamicChecks() {
  const errors = [];
  const details = [];
  const slickDir = getSlickCssDir();
  const outDir = getOutDir();

  // 10a. Real sibling checkout must exist and be clean
  try {
    assertSlickCssClean(slickDir);
    details.push("real sibling clean");
  } catch (err) {
    errors.push(`Real sibling cleanliness check failed: ${err.message}`);
  }

  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "slick-site-dyn-"));

  try {
    const eleventyBin = path.join(SITE_DIR, "node_modules/.bin/eleventy");

    // 10b. Missing SLICK_CSS_DIR must fail cleanly
    {
      const missingDir = path.join(tmpBase, "does-not-exist");
      const missingOut = path.join(tmpBase, "out-missing");
      const run = spawnSync(eleventyBin, [`--output=${missingOut}`], {
        cwd: SITE_DIR,
        env: { ...process.env, SLICK_CSS_DIR: missingDir },
        encoding: "utf8",
      });
      if (run.status === 0) {
        errors.push("Build succeeded when SLICK_CSS_DIR was missing (expected non-zero exit).");
      } else {
        const combined = `${run.stdout || ""}\n${run.stderr || ""}`;
        if (!/slick-css|SLICK_CSS_DIR|missing|not found/i.test(combined)) {
          errors.push(`Missing SLICK_CSS_DIR failed without a clear message: ${combined.slice(0, 200)}`);
        } else {
          details.push("missing-sibling guard ok");
        }
      }
    }

    // 10c. Dirty sibling clone must fail cleanliness check
    {
      const dirtyRepo = path.join(tmpBase, "dirty-slick-css");
      fs.mkdirSync(dirtyRepo, { recursive: true });
      for (const rel of ["package.json", "dist", "src", "docs", "scripts"]) {
        copyRecursive(path.join(slickDir, rel), path.join(dirtyRepo, rel));
      }
      execFileSync("git", ["init", "-q"], { cwd: dirtyRepo });
      execFileSync("git", ["config", "user.email", "test@example.com"], { cwd: dirtyRepo });
      execFileSync("git", ["config", "user.name", "Test"], { cwd: dirtyRepo });
      execFileSync("git", ["add", "-A"], { cwd: dirtyRepo });
      execFileSync("git", ["commit", "-q", "-m", "init"], { cwd: dirtyRepo });
      fs.appendFileSync(path.join(dirtyRepo, "package.json"), "\n");

      let threw = false;
      try {
        assertSlickCssClean(dirtyRepo);
      } catch (err) {
        threw = /uncommitted/i.test(err.message);
      }
      if (!threw) {
        errors.push("Dirty sibling clone check did not fail with an uncommitted-changes error.");
      } else {
        details.push("dirty-sibling guard ok");
      }
    }

    // 10d. Mutated version and dist gzip size propagate into built site
    {
      const mutDir = path.join(tmpBase, "mut-slick-css");
      const mutOut = path.join(tmpBase, "out-mut");
      fs.mkdirSync(mutDir, { recursive: true });
      for (const rel of ["package.json", "dist", "src", "docs", "scripts"]) {
        copyRecursive(path.join(slickDir, rel), path.join(mutDir, rel));
      }

      const pkgPath = path.join(mutDir, "package.json");
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      const origVersion = pkg.version;
      pkg.version = "9.9.9-test";
      fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

      // Pad dist/slick.min.css with pseudo-random ASCII bytes inside a CSS comment to inflate gzip noticeably
      const minCssPath = path.join(mutDir, "dist/slick.min.css");
      const origCssGz = zlib.gzipSync(fs.readFileSync(minCssPath)).length;
      let pad = "";
      let seed = 1337;
      for (let i = 0; i < 6000; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        pad += String.fromCharCode(65 + (seed % 26));
      }
      fs.appendFileSync(minCssPath, `\n/* ${pad} */\n`);
      const newCssGz = zlib.gzipSync(fs.readFileSync(minCssPath)).length;

      // Init git repo so rev-parse works cleanly in scratch
      execFileSync("git", ["init", "-q"], { cwd: mutDir });
      execFileSync("git", ["config", "user.email", "test@example.com"], { cwd: mutDir });
      execFileSync("git", ["config", "user.name", "Test"], { cwd: mutDir });
      execFileSync("git", ["add", "-A"], { cwd: mutDir });
      execFileSync("git", ["commit", "-q", "-m", "mutated"], { cwd: mutDir });

      assertSlickCssReady(mutDir);

      const run = spawnSync(eleventyBin, [`--output=${mutOut}`], {
        cwd: SITE_DIR,
        env: { ...process.env, SLICK_CSS_DIR: mutDir },
        encoding: "utf8",
      });
      if (run.status !== 0) {
        errors.push(`Mutated sibling build failed: ${(run.stderr || run.stdout || "").trim()}`);
      } else {
        const indexPath = path.join(mutOut, "index.html");
        const installPath = path.join(mutOut, "docs/installation.html");
        const realIndexPath = path.join(outDir, "index.html");

        if (!fs.existsSync(indexPath) || !fs.existsSync(installPath)) {
          errors.push("Mutated build did not produce index.html and docs/installation.html.");
        } else {
          const mutIndex = fs.readFileSync(indexPath, "utf8");
          const mutInstall = fs.readFileSync(installPath, "utf8");
          const realIndex = fs.existsSync(realIndexPath)
            ? fs.readFileSync(realIndexPath, "utf8")
            : "";

          if (!mutIndex.includes("@9.9.9-test")) {
            errors.push("Landing page did not compute @9.9.9-test from mutated package.json.");
          }
          if (!mutInstall.includes("@9.9.9-test")) {
            errors.push("Installation page did not compute @9.9.9-test from mutated package.json.");
          }
          if (mutIndex.includes(`@${origVersion}`)) {
            errors.push(`Landing page still contains hardcoded @${origVersion}.`);
          }
          if (mutInstall.includes(`@${origVersion}`)) {
            errors.push(`Installation page still contains hardcoded @${origVersion}.`);
          }

          const origLabel = formatKB(origCssGz);
          const newLabel = formatKB(newCssGz);
          if (!realIndex.includes(origLabel)) {
            errors.push(`Real landing page does not display computed CSS gzip size (${origLabel}).`);
          }
          if (!mutIndex.includes(newLabel)) {
            errors.push(`Mutated landing page did not update CSS gzip size to ${newLabel}.`);
          } else {
            details.push(`version @9.9.9-test & gzip ${origLabel} -> ${newLabel} computed`);
          }
        }
      }
    }
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }

  return [
    {
      id: 10,
      name: "Computed version/sizes & sibling clone guards",
      pass: errors.length === 0,
      details: details.join(", ") || "checks ran",
      errors,
    },
  ];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runDynamicChecks();
  let failed = 0;
  for (const r of res) {
    console.log(`${r.pass ? "PASS" : "FAIL"} [Test ${r.id}] ${r.name} — ${r.details}`);
    for (const e of r.errors) console.error(`  - ${e}`);
    if (!r.pass) failed += 1;
  }
  process.exit(failed ? 1 : 0);
}
