import fs from "node:fs";
import path from "node:path";
import Prism from "prismjs";
import loadLanguages from "prismjs/components/index.js";
import { transformSync } from "esbuild";
import { resolveSlickCssDir } from "./lib/slick-path.mjs";

loadLanguages(["markup", "css", "javascript", "bash", "json"]);

const LANG_MAP = {
  html: "markup",
  xml: "markup",
  svg: "markup",
  js: "javascript",
  mjs: "javascript",
  sh: "bash",
  shell: "bash",
  bash: "bash",
  css: "css",
  json: "json",
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function highlightCode(code, lang) {
  const mapped = LANG_MAP[lang] || lang;
  const grammar = Prism.languages[mapped];
  if (!grammar) return escapeHtml(code);
  return Prism.highlight(code, grammar, mapped);
}

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function relFromOutput(pageOutputRel, targetRel) {
  const fromDir = path.posix.dirname(pageOutputRel.replace(/^\/+/, ""));
  const cleanTarget = targetRel.replace(/^\/+/, "");
  const [targetPath, hash] = cleanTarget.split("#");
  let rel = path.posix.relative(fromDir === "." ? "" : fromDir, targetPath);
  if (!rel) rel = path.posix.basename(targetPath);
  return hash ? `${rel}#${hash}` : rel;
}

function buildIframeDocument(rawHtml, requires, title) {
  const reqs = new Set(Array.isArray(requires) ? requires : []);
  const scripts = [];
  if (reqs.has("chart")) {
    scripts.push('  <script src="../assets/vendor/chart.umd.js"></script>');
  }
  if (reqs.has("js") || reqs.has("table") || reqs.has("chart")) {
    scripts.push('  <script src="../assets/dist/slick.min.js"></script>');
  }
  if (reqs.has("table")) {
    scripts.push('  <script src="../assets/dist/slick-table.min.js"></script>');
  }
  if (reqs.has("chart")) {
    scripts.push('  <script src="../assets/dist/slick-chart.min.js"></script>');
  }
  const jsTags = scripts.length ? "\n" + scripts.join("\n") : "";
  const isAppShell = rawHtml.includes("sc-app");
  const bodyStyle = isAppShell ? "body{margin:0}" : "body{padding:16px;margin:0}";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="../assets/dist/slick.min.css">
  <style>${bodyStyle}</style>
</head>
<body>
${rawHtml.trim()}${jsTags}
  <script>window.addEventListener("message",function(e){if(e.data&&e.data.type==="sc-preview-dark"){document.documentElement.classList.toggle("sc-dark",Boolean(e.data.dark));}});</script>
</body>
</html>
`;
}

export default function (eleventyConfig) {
  // Validate sibling checkout immediately at startup
  const slickDir = resolveSlickCssDir();

  const pendingPreviews = new Map();
  const pagePreviewCounters = new Map();

  eleventyConfig.on("eleventy.before", () => {
    pendingPreviews.clear();
    pagePreviewCounters.clear();
  });

  eleventyConfig.on("eleventy.after", ({ directories }) => {
    const outDir = path.resolve(directories.output);

    // 1. Copy ../slick-css/dist/* read-only into <out>/assets/dist/
    const distOut = path.join(outDir, "assets/dist");
    fs.mkdirSync(distOut, { recursive: true });
    const distSrc = path.join(slickDir, "dist");
    for (const file of fs.readdirSync(distSrc)) {
      const from = path.join(distSrc, file);
      if (fs.statSync(from).isFile()) {
        fs.copyFileSync(from, path.join(distOut, file));
      }
    }

    // 2. Copy site.css, og-image.png, and write minified site.js
    const assetsOut = path.join(outDir, "assets");
    fs.mkdirSync(assetsOut, { recursive: true });
    fs.copyFileSync(
      path.join(import.meta.dirname, "src/assets/site.css"),
      path.join(assetsOut, "site.css")
    );
    const ogSrc = path.join(import.meta.dirname, "src/assets/og-image.png");
    if (fs.existsSync(ogSrc)) {
      fs.copyFileSync(ogSrc, path.join(assetsOut, "og-image.png"));
    }
    const jsSrc = fs.readFileSync(
      path.join(import.meta.dirname, "src/assets/site.js"),
      "utf8"
    );
    const jsMin = transformSync(jsSrc, { minify: true, loader: "js" }).code;
    fs.writeFileSync(path.join(assetsOut, "site.js"), jsMin, "utf8");

    // 3. Write standalone iframe preview files
    if (pendingPreviews.size > 0) {
      const previewsOut = path.join(outDir, "previews");
      fs.mkdirSync(previewsOut, { recursive: true });
      for (const [filename, html] of pendingPreviews.entries()) {
        fs.writeFileSync(path.join(previewsOut, filename), html, "utf8");
      }
    }

    // 4. Copy local MIT Chart.js UMD bundle for offline iframe previews
    const chartUmd = path.join(import.meta.dirname, "node_modules/chart.js/dist/chart.umd.js");
    if (fs.existsSync(chartUmd)) {
      const vendorOut = path.join(assetsOut, "vendor");
      fs.mkdirSync(vendorOut, { recursive: true });
      fs.copyFileSync(chartUmd, path.join(vendorOut, "chart.umd.js"));
    }

    // 5. Conditional pass-through copy for Theme Builder + theme-derive.mjs
    const deriveSrc = path.join(slickDir, "scripts/theme-derive.mjs");
    if (fs.existsSync(deriveSrc)) {
      fs.copyFileSync(deriveSrc, path.join(assetsOut, "theme-derive.mjs"));
    }
    const tbSrc = path.join(slickDir, "site/theme-builder");
    if (fs.existsSync(tbSrc)) {
      fs.cpSync(tbSrc, path.join(outDir, "theme-builder"), { recursive: true });
    }
  });

  // Relative URL filter for Nunjucks templates
  eleventyConfig.addFilter("rel", function (targetPath) {
    const stem = (this.page?.filePathStem || "/index").replace(/^\/+/, "");
    const pageRel = `${stem}.html`;
    return relFromOutput(pageRel, targetPath);
  });

  eleventyConfig.addFilter("isCurrent", function (targetHref) {
    const stem = (this.page?.filePathStem || "/index").replace(/^\/+/, "");
    return `${stem}.html` === targetHref.replace(/^\/+/, "");
  });

  eleventyConfig.addPairedShortcode("code", function (content, lang = "html") {
    const trimmed = String(content || "").replace(/^\n+|\n+$/g, "");
    const highlighted = highlightCode(trimmed, lang);
    return `<div class="doc-code"><button class="sc-button sc-button-outline sc-button-small doc-copy" type="button" data-doc-copy aria-label="Copy code">Copy</button><pre class="doc-pre"><code class="language-${escapeHtml(lang)}">${highlighted}</code></pre></div>`;
  });

  // Configure markdown-it for build-time syntax highlighting, heading IDs, and `html live`
  eleventyConfig.amendLibrary("md", (mdLib) => {
    mdLib.set({ html: true, linkify: false, typographer: false });

    // Add deterministic id attributes to h2/h3 headings
    const defaultHeadingOpen =
      mdLib.renderer.rules.heading_open ||
      ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));

    mdLib.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
      const token = tokens[idx];
      if (token.tag === "h2" || token.tag === "h3") {
        const inline = tokens[idx + 1];
        if (inline && inline.type === "inline" && !token.attrGet("id")) {
          const id = slugify(inline.content);
          if (id) token.attrSet("id", id);
        }
      }
      return defaultHeadingOpen(tokens, idx, options, env, self);
    };

    mdLib.renderer.rules.fence = (tokens, idx, options, env) => {
      const token = tokens[idx];
      const info = (token.info || "").trim();
      const parts = info ? info.split(/\s+/) : [];
      const lang = (parts[0] || "text").toLowerCase();
      const flags = parts.slice(1);
      const rawCode = token.content;
      const trimmed = rawCode.replace(/\n$/, "");
      const highlighted = highlightCode(trimmed, lang);

      const codeBox = `<div class="doc-code"><button class="sc-button sc-button-outline sc-button-small doc-copy" type="button" data-doc-copy aria-label="Copy code">Copy</button><pre class="doc-pre"><code class="language-${escapeHtml(lang)}">${highlighted}</code></pre></div>`;

      if (lang === "html" && flags.includes("live")) {
        const isIframe = flags.includes("iframe");
        const heightFlag = flags.find((f) => /^height=\d+$/.test(f));
        const heightPx = heightFlag ? parseInt(heightFlag.split("=")[1], 10) : 220;
        const labelMatch = info.match(/label="([^"]+)"/);
        const label = labelMatch ? labelMatch[1] : isIframe ? "Isolated preview" : "Preview";

        let previewMarkup;
        if (isIframe) {
          const stem = (env?.page?.filePathStem || "/page").replace(/^\/+/, "");
          const slug = slugify(stem);
          const n = (pagePreviewCounters.get(slug) || 0) + 1;
          pagePreviewCounters.set(slug, n);
          const previewFile = `${slug}-${n}.html`;
          pendingPreviews.set(previewFile, buildIframeDocument(trimmed, env?.requires, label));
          const pageRel = `${stem}.html`;
          const relIframe = relFromOutput(pageRel, `previews/${previewFile}`);
          previewMarkup = `<iframe class="doc-iframe" src="${escapeHtml(relIframe)}" title="Live preview: ${escapeHtml(label)}" style="height:${heightPx}px"></iframe>`;
        } else {
          previewMarkup = `<div class="doc-preview">${trimmed}</div>`;
        }

        return `<div class="doc-example"><div class="doc-example-bar"><span class="doc-example-label">${escapeHtml(label)}</span><button class="sc-button sc-button-ghost sc-button-small" type="button" data-doc-preview-toggle aria-pressed="false">Dark preview</button></div>${previewMarkup}${codeBox}</div>`;
      }

      return codeBox;
    };
  });

  eleventyConfig.addWatchTarget("./src/assets/");

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
