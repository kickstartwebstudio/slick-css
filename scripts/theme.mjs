import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { deriveTheme, parseThemeHeader } from "./theme-derive.mjs";

function printHelp() {
  console.log(`Usage: node scripts/theme.mjs [options]

Options:
  --name <slug>                    Theme slug (required unless --from is used)
  --primary <hex>                  Primary hex color #rgb or #rrggbb (required unless --from)
  --highlight <hex>                Brand accent hex color (defaults to primary)
  --extra <hex1,hex2,...>          Up to 3 comma-separated extra chart hex colors
  --tint <0..1>                    Neutral tint amount 0..1 (default 0.5)
  --ring-follows <primary|highlight>  Focus ring source (default primary)
  --sidebar <light|brand>          Sidebar style (default light)
  --radius <length>                Optional base --sc-radius (e.g. 0.5rem)
  --from <file>                    Re-read /* slick-theme {...} */ header and merge flags
  --out <file>                     Write CSS to file (report to stdout; else CSS to stdout, report to stderr)
  --help                           Show this help and exit`);
}

function parseArgs(argv) {
  const opts = {};
  let fromFile = null;
  let outFile = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      return { help: true };
    }
    const next = () => {
      if (i + 1 >= argv.length) {
        throw new Error(`Missing value for ${arg}`);
      }
      return argv[++i];
    };
    switch (arg) {
      case "--name":
        opts.name = next();
        break;
      case "--primary":
        opts.primary = next();
        break;
      case "--highlight":
        opts.highlight = next();
        break;
      case "--extra":
        opts.extra = next()
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        break;
      case "--tint":
        opts.tint = Number(next());
        break;
      case "--ring-follows":
        opts.ringFollows = next();
        break;
      case "--sidebar":
        opts.sidebar = next();
        break;
      case "--radius":
        opts.radius = next();
        break;
      case "--from":
        fromFile = next();
        break;
      case "--out":
        outFile = next();
        break;
      default:
        throw new Error(`Unknown flag: ${arg}`);
    }
  }
  return { help: false, opts, fromFile, outFile };
}

function formatReport(report, name) {
  const lines = [`Theme "${name}" — ${report.pass ? "PASS" : "FAIL"}`];
  for (const p of report.pairs) {
    lines.push(
      `  [${p.mode}] ${p.name.padEnd(40)} ${String(p.ratio).padStart(5)}:1  (min ${p.min})  ${p.level}`
    );
  }
  if (report.adjustments.length) {
    lines.push("Adjustments:");
    for (const a of report.adjustments) lines.push(`  - ${a}`);
  }
  if (report.warnings.length) {
    lines.push("Warnings:");
    for (const w of report.warnings) lines.push(`  ! ${w}`);
  }
  return lines.join("\n");
}

try {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.help) {
    printHelp();
    process.exit(0);
  }

  let baseOpts = {};
  if (parsed.fromFile) {
    const raw = readFileSync(resolve(parsed.fromFile), "utf8");
    baseOpts = parseThemeHeader(raw);
  }

  const merged = { ...baseOpts, ...parsed.opts };
  const result = deriveTheme(merged);
  const reportText = formatReport(result.report, merged.name || "theme");

  if (!result.report.pass) {
    console.error(reportText);
    process.exit(1);
  }

  if (parsed.outFile) {
    const target = resolve(parsed.outFile);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, result.css, "utf8");
    console.log(reportText);
  } else {
    process.stdout.write(result.css);
    console.error(reportText);
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
