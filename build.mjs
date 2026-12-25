import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { transform } from "esbuild";

export function checkVersionSync(pkgPath = "package.json", jsPath = "src/slick.js") {
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const js = readFileSync(jsPath, "utf8");
  const match = js.match(/version:\s*["']([^"']+)["']/);
  if (!match) {
    throw new Error(`Could not find version string in ${jsPath}`);
  }
  const jsVersion = match[1];
  if (pkg.version !== jsVersion) {
    throw new Error(
      `Version mismatch: ${pkgPath} has "${pkg.version}" but ${jsPath} has "${jsVersion}"`
    );
  }
  return pkg.version;
}

async function runBuild() {
  checkVersionSync("package.json", "src/slick.js");

  const cssFiles = [
    "src/tokens.css",
    "src/base.css",
    "src/container.css",
    "src/section.css",
    "src/grid.css",
    "src/button.css",
    "src/field.css",
    "src/input.css",
    "src/choice.css",
    "src/card.css",
    "src/badge.css",
    "src/table.css",
    "src/description-list.css",
    "src/tabs.css",
    "src/dropdown.css",
    "src/menubar.css",
    "src/navbar.css",
    "src/navmenu.css",
    "src/breadcrumb.css",
    "src/dialog.css",
    "src/sheet.css",
    "src/mobile-nav.css",
    "src/popover.css",
    "src/tooltip.css",
    "src/alert.css",
    "src/accordion.css",
    "src/avatar.css",
    "src/feedback.css",
    "src/toast.css",
    "src/sidebar.css",
    "src/pagination.css",
    "src/listbox.css",
    "src/datatable.css",
    "src/chart.css",
    "src/width.css",
    "src/flex.css",
    "src/margin.css",
    "src/text.css",
    "src/utility.css",
  ];

  const jsEntries = [
    { src: "src/slick.js", out: "dist/slick.js", min: "dist/slick.min.js" },
    { src: "src/slick-table.js", out: "dist/slick-table.js", min: "dist/slick-table.min.js" },
    { src: "src/slick-chart.js", out: "dist/slick-chart.js", min: "dist/slick-chart.min.js" },
  ];

  const combinedCss =
    cssFiles.map((file) => readFileSync(file, "utf8").trimEnd()).join("\n\n") + "\n";

  mkdirSync("dist", { recursive: true });
  writeFileSync("dist/slick.css", combinedCss, "utf8");

  const { code: minifiedCss } = await transform(combinedCss, {
    loader: "css",
    minify: true,
  });
  writeFileSync("dist/slick.min.css", minifiedCss, "utf8");

  const rawCssBytes = Buffer.byteLength(combinedCss, "utf8");
  const minCssBytes = Buffer.byteLength(minifiedCss, "utf8");
  const gzipCssBytes = gzipSync(minifiedCss).length;
  console.log(
    `Built dist/slick.css (${rawCssBytes} B), dist/slick.min.css (${minCssBytes} B, ${gzipCssBytes} B gzip)`
  );

  for (const entry of jsEntries) {
    const rawJs = readFileSync(entry.src, "utf8");
    writeFileSync(entry.out, rawJs, "utf8");
    const { code: minifiedJs } = await transform(rawJs, {
      loader: "js",
      minify: true,
      target: "es2018",
    });
    writeFileSync(entry.min, minifiedJs, "utf8");
    const rawBytes = Buffer.byteLength(rawJs, "utf8");
    const minBytes = Buffer.byteLength(minifiedJs, "utf8");
    const gzipBytes = gzipSync(minifiedJs).length;
    console.log(
      `Built ${entry.out} (${rawBytes} B), ${entry.min} (${minBytes} B, ${gzipBytes} B gzip)`
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runBuild().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
