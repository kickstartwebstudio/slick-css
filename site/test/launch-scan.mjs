import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { SITE_DIR } from "./helpers.mjs";

const EXCLUDE_NAMES = new Set(["_site", "node_modules", ".DS_Store", ".git"]);

function exportSiteTree(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (EXCLUDE_NAMES.has(entry.name)) continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      exportSiteTree(from, to);
    } else if (entry.isFile()) {
      fs.copyFileSync(from, to);
    }
  }
}

function collectFiles(dir, root = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full, root));
    } else if (entry.isFile()) {
      out.push({ full, rel: path.relative(root, full).split(path.sep).join("/") });
    }
  }
  return out;
}

function runBuiltinScan(destDir) {
  const errors = [];
  const secretRes = [
    ["private-key", /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/],
    ["aws-key", /\bAKIA[0-9A-Z]{16}\b/],
    ["gh-token", /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/],
    ["api-key", /\bsk-[A-Za-z0-9_-]{20,}\b/],
  ];

  const files = collectFiles(destDir);
  for (const { full, rel } of files) {
    const buf = fs.readFileSync(full);
    if (buf.includes(0)) continue;
    const lines = buf.toString("utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const [label, re] of secretRes) {
        if (re.test(line)) {
          errors.push(`site/${rel}:${i + 1} [secret:${label}] ${line.trim().slice(0, 120)}`);
        }
      }
    }
  }
  return {
    errors,
    summary: errors.length
      ? `BUILTIN SCAN FAILED (${errors.length} finding(s))`
      : `BUILTIN SCAN PASSED (${files.length} files checked)`,
  };
}

export function runLaunchScan() {
  const errors = [];
  const scanScript = process.env.SLICK_SCAN_SCRIPT ? path.resolve(process.env.SLICK_SCAN_SCRIPT) : "";
  let summary = "";

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "slick-site-scan-"));
  try {
    const dest = path.join(tmpDir, "site");
    exportSiteTree(SITE_DIR, dest);

    if (scanScript && fs.existsSync(scanScript)) {
      execFileSync("git", ["init", "-q"], { cwd: tmpDir });
      execFileSync("git", ["config", "user.email", "scan@example.com"], { cwd: tmpDir });
      execFileSync("git", ["config", "user.name", "Scan"], { cwd: tmpDir });
      execFileSync("git", ["add", "-A"], { cwd: tmpDir });
      execFileSync("git", ["commit", "-q", "-m", "Export site for public scan"], { cwd: tmpDir });

      const run = spawnSync("bash", [scanScript, tmpDir], { encoding: "utf8" });
      summary = (run.stdout || "").trim().split("\n").pop() || "";
      if (run.status !== 0) {
        const out = `${run.stdout || ""}\n${run.stderr || ""}`.trim();
        for (const line of out.split("\n")) {
          if (line.trim()) errors.push(line.trim());
        }
      }
    } else {
      const res = runBuiltinScan(dest);
      summary = res.summary;
      errors.push(...res.errors);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  return [
    {
      id: 11,
      name: "Launch-readiness public scan",
      pass: errors.length === 0,
      details: summary || "scanned exported site tree",
      errors,
    },
  ];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runLaunchScan();
  let failed = 0;
  for (const r of res) {
    console.log(`${r.pass ? "PASS" : "FAIL"} [Test ${r.id}] ${r.name} — ${r.details}`);
    for (const e of r.errors) console.error(`  - ${e}`);
    if (!r.pass) failed += 1;
  }
  process.exit(failed ? 1 : 0);
}
