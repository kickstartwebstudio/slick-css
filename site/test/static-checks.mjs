import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import matter from "gray-matter";
import { transformSync } from "esbuild";
import {
  SITE_DIR,
  getOutDir,
  getSlickCssDir,
  assertSlickCssReady,
  walkFiles,
  extractCssClasses,
  extractJsClassHooks,
  extractDocCssClasses,
  extractTokens,
  extractDataAttrs,
} from "./helpers.mjs";

const RESPONSIVE_SUFFIXES = ["@s", "@m", "@l", "@xl"];

// Upstream REFERENCE.md includes .sc-listbox-options as an unstyled structural wrapper
// that does not appear in dist/slick.css or dist/slick.js. Never allow it in site docs.
const KNOWN_REFERENCE_WRAPPER_CLASSES = new Set(["sc-listbox-options"]);

function extractHtmlBlocksFromMarkdown(mdText) {
  const blocks = [];
  const fenceRe = /^(`{3,})html([^\n]*)\n([\s\S]*?)^\1[ \t]*$/gm;
  for (const m of mdText.matchAll(fenceRe)) {
    blocks.push({ info: m[2].trim(), code: m[3] });
  }
  const shortcodeRe = /\{%\s*code\s+"html"\s*%\}([\s\S]*?)\{%\s*endcode\s*%\}/g;
  for (const m of mdText.matchAll(shortcodeRe)) {
    blocks.push({ info: "shortcode", code: m[1] });
  }
  return blocks;
}

function extractClassTokensFromHtml(html) {
  const tokens = [];
  for (const m of html.matchAll(/\bclass\s*=\s*"([^"]*)"/g)) {
    for (const tok of m[1].split(/\s+/)) {
      if (tok) tokens.push(tok);
    }
  }
  return tokens;
}

export function runStaticChecks() {
  const slickDir = getSlickCssDir();
  const outDir = getOutDir();
  assertSlickCssReady(slickDir);

  const distCssText = fs.readFileSync(path.join(slickDir, "dist/slick.css"), "utf8");
  const distJsText = [
    "dist/slick.js",
    "dist/slick-table.js",
    "dist/slick-chart.js",
  ]
    .filter((rel) => fs.existsSync(path.join(slickDir, rel)))
    .map((rel) => fs.readFileSync(path.join(slickDir, rel), "utf8"))
    .join("\n");

  const distCssClasses = extractCssClasses(distCssText);
  const distJsClasses = extractJsClassHooks(distJsText);
  const allDistClasses = new Set([...distCssClasses, ...distJsClasses]);

  const srcDir = path.join(SITE_DIR, "src");
  const allMdFiles = walkFiles(srcDir, (f) => f.endsWith(".md"));
  const docsMdFiles = walkFiles(path.join(srcDir, "docs"), (f) => f.endsWith(".md"));

  const results = [];

  // --- Test 1: Class parity, docs to dist ---
  {
    const errors = [];
    let exampleCount = 0;

    if (docsMdFiles.length === 0) {
      errors.push("No documentation markdown pages found under src/docs/.");
    }

    for (const file of allMdFiles) {
      const rel = path.relative(SITE_DIR, file);
      const raw = fs.readFileSync(file, "utf8");
      const { content } = matter(raw);
      const blocks = extractHtmlBlocksFromMarkdown(content);
      for (const blk of blocks) {
        exampleCount += 1;
        for (const cls of extractClassTokensFromHtml(blk.code)) {
          if (!cls.startsWith("sc-")) continue;
          if (!allDistClasses.has(cls)) {
            errors.push(`${rel}: HTML example uses unknown class ".${cls}"`);
          }
        }
      }
    }

    if (exampleCount === 0) {
      errors.push("No fenced html/html live examples found across site markdown files.");
    }

    // Also verify every sc-* class named in ../slick-css/docs/REFERENCE.md (excluding Section 6)
    const refText = fs.readFileSync(path.join(slickDir, "docs/REFERENCE.md"), "utf8");
    const sec6Idx = refText.indexOf("## 6.");
    const sec7Idx = refText.indexOf("## 7.");
    const refChecked =
      sec6Idx !== -1 && sec7Idx !== -1
        ? refText.slice(0, sec6Idx) + refText.slice(sec7Idx)
        : refText;

    const refClasses = new Set();
    for (const m of refChecked.matchAll(
      /(?<![A-Za-z0-9_-])\.(sc-[a-z0-9-]+(?:@[a-z]+)?)(?![A-Za-z0-9_*@-])/g
    )) {
      if (!m[1].endsWith("-")) refClasses.add(m[1]);
    }
    for (const m of refChecked.matchAll(/class="([^"]+)"/g)) {
      for (const tok of m[1].split(/\s+/)) {
        if (tok.startsWith("sc-")) refClasses.add(tok);
      }
    }
    for (const cls of [...refClasses].sort()) {
      if (KNOWN_REFERENCE_WRAPPER_CLASSES.has(cls)) {
        if (allDistClasses.has(cls)) {
          errors.push(
            `REFERENCE.md allowlist entry ".${cls}" now exists in dist and should be removed from KNOWN_REFERENCE_WRAPPER_CLASSES.`
          );
        }
        continue;
      }
      if (!allDistClasses.has(cls)) {
        errors.push(`REFERENCE.md names ".${cls}" which does not exist in dist/`);
      }
    }

    results.push({
      id: 1,
      name: "Class parity (docs & REFERENCE.md -> dist)",
      pass: errors.length === 0,
      details: `${exampleCount} HTML examples, ${refClasses.size} REFERENCE.md classes checked`,
      errors,
    });
  }

  // --- Test 2: Coverage, dist to docs ---
  {
    const errors = [];
    const documented = new Set();

    for (const file of docsMdFiles) {
      const rel = path.relative(SITE_DIR, file);
      const { data } = matter(fs.readFileSync(file, "utf8"));
      if (!Array.isArray(data.classes)) continue;
      for (const entry of data.classes) {
        if (!entry || typeof entry.name !== "string" || !entry.name.trim()) {
          errors.push(`${rel}: invalid front-matter classes entry`);
          continue;
        }
        const names = entry.responsive
          ? [entry.name, ...RESPONSIVE_SUFFIXES.map((s) => `${entry.name}${s}`)]
          : [entry.name];
        for (const n of names) {
          if (!allDistClasses.has(n)) {
            errors.push(`${rel}: front-matter documents unknown class ".${n}"`);
          }
          documented.add(n);
        }
      }
    }

    const undocPath = path.join(SITE_DIR, "undocumented.json");
    let undoc = {};
    if (!fs.existsSync(undocPath)) {
      errors.push("Missing undocumented.json coverage allowlist.");
    } else {
      try {
        undoc = JSON.parse(fs.readFileSync(undocPath, "utf8"));
      } catch (err) {
        errors.push(`Invalid JSON in undocumented.json: ${err.message}`);
      }
    }

    const allowedRuntimeClasses = new Set([
      "sc-listbox-proxy",
      "sc-scroll-locked",
      "sc-toast-leaving",
    ]);

    const undocKeys = Object.keys(undoc);
    if (undocKeys.length > 3) {
      errors.push(
        `undocumented.json: expected at most 3 internal runtime classes, found ${undocKeys.length}.`
      );
    }

    for (const [cls, reason] of Object.entries(undoc)) {
      if (typeof reason !== "string" || !reason.trim()) {
        errors.push(`undocumented.json: "${cls}" must have a non-empty reason.`);
      }
      if (/planned/i.test(String(reason))) {
        errors.push(`undocumented.json: "${cls}" has a "Planned" reason; all component classes must be documented.`);
      }
      if (!allowedRuntimeClasses.has(cls)) {
        errors.push(
          `undocumented.json: "${cls}" is not an allowed internal runtime class (only sc-listbox-proxy, sc-scroll-locked, sc-toast-leaving).`
        );
      }
      if (!allDistClasses.has(cls)) {
        errors.push(`undocumented.json: stale entry "${cls}" does not exist in dist.`);
      }
      if (documented.has(cls)) {
        errors.push(`undocumented.json: stale entry "${cls}" is already documented on a page.`);
      }
    }

    for (const cls of [...distCssClasses].sort()) {
      if (!documented.has(cls) && !Object.prototype.hasOwnProperty.call(undoc, cls)) {
        errors.push(`Undocumented dist class ".${cls}" (not in front matter or undocumented.json).`);
      }
    }

    results.push({
      id: 2,
      name: "Coverage (dist -> docs front matter + undocumented.json)",
      pass: errors.length === 0,
      details: `${distCssClasses.size} dist CSS classes (${documented.size} documented, ${Object.keys(undoc).length} allowlisted)`,
      errors,
    });
  }

  // --- Test 3: Attribute and token coverage ---
  {
    const errors = [];
    const expectedAttrs = extractDataAttrs(slickDir);
    const expectedTokens = extractTokens(
      fs.readFileSync(path.join(slickDir, "src/tokens.css"), "utf8")
    );

    const documentedAttrs = new Set();
    const documentedTokens = new Set();

    for (const file of docsMdFiles) {
      const rel = path.relative(SITE_DIR, file);
      const { data } = matter(fs.readFileSync(file, "utf8"));
      if (Array.isArray(data.attributes)) {
        for (const a of data.attributes) {
          if (!a || typeof a.name !== "string") {
            errors.push(`${rel}: invalid attributes entry`);
            continue;
          }
          if (!expectedAttrs.has(a.name)) {
            errors.push(`${rel}: documents unknown attribute "${a.name}"`);
          }
          documentedAttrs.add(a.name);
        }
      }
      if (Array.isArray(data.tokens)) {
        for (const t of data.tokens) {
          if (!t || typeof t.name !== "string") {
            errors.push(`${rel}: invalid tokens entry`);
            continue;
          }
          if (!expectedTokens.has(t.name)) {
            errors.push(`${rel}: documents unknown token "${t.name}"`);
          }
          documentedTokens.add(t.name);
        }
      }
    }

    for (const attr of [...expectedAttrs].sort()) {
      if (!documentedAttrs.has(attr)) {
        errors.push(`Undocumented data attribute: "${attr}"`);
      }
    }
    for (const tok of [...expectedTokens].sort()) {
      if (!documentedTokens.has(tok)) {
        errors.push(`Undocumented CSS token: "${tok}"`);
      }
    }

    results.push({
      id: 3,
      name: "Attribute & token coverage",
      pass: errors.length === 0,
      details: `${documentedAttrs.size}/${expectedAttrs.size} data-sc-* attrs, ${documentedTokens.size}/${expectedTokens.size} --sc-* tokens`,
      errors,
    });
  }

  const builtHtmlFiles = walkFiles(outDir, (f) => {
    if (!f.endsWith(".html")) return false;
    const rel = path.relative(outDir, f);
    return !rel.startsWith("theme-builder" + path.sep);
  });

  // --- Test 5: No foreign classes ---
  {
    const errors = [];
    const siteCssPath = path.join(SITE_DIR, "src/assets/site.css");
    const allowedDocClasses = fs.existsSync(siteCssPath)
      ? extractDocCssClasses(fs.readFileSync(siteCssPath, "utf8"))
      : new Set();

    if (builtHtmlFiles.length === 0) {
      errors.push(`No built HTML files found in "${outDir}".`);
    }

    for (const file of builtHtmlFiles) {
      const rel = path.relative(outDir, file);
      const html = fs.readFileSync(file, "utf8");
      // Exclude syntax-highlighted code spans inside <code>...</code>
      const stripped = html.replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, "");
      const bad = new Set();
      for (const cls of extractClassTokensFromHtml(stripped)) {
        if (cls.startsWith("sc-")) {
          if (!allDistClasses.has(cls)) {
            bad.add(`unknown sc-* class "${cls}"`);
          }
        } else if (!allowedDocClasses.has(cls)) {
          bad.add(`foreign class "${cls}"`);
        }
      }
      for (const b of bad) {
        errors.push(`${rel}: ${b}`);
      }
    }

    results.push({
      id: 5,
      name: "No foreign classes",
      pass: errors.length === 0,
      details: `${builtHtmlFiles.length} built HTML files, ${allowedDocClasses.size} allowed doc-* classes`,
      errors,
    });
  }

  // --- Test 6: Links ---
  {
    const errors = [];
    const idsByFile = new Map();

    for (const file of builtHtmlFiles) {
      const html = fs.readFileSync(file, "utf8");
      const ids = new Set();
      for (const m of html.matchAll(/\bid\s*=\s*"([^"]+)"/g)) {
        ids.add(m[1]);
      }
      idsByFile.set(path.resolve(file), ids);
    }

    let checkedLinks = 0;

    for (const file of builtHtmlFiles) {
      const rel = path.relative(outDir, file);
      const html = fs.readFileSync(file, "utf8");
      // Strip code blocks so example snippets don't get treated as real page links
      const stripped = html
        .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, "")
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (tag) => {
          // Keep opening script tag so src="..." is still checked!
          const endOpen = tag.indexOf(">");
          return endOpen !== -1 ? tag.slice(0, endOpen + 1) + "</script>" : tag;
        });

      // Check for external scripts, stylesheets, or font loads
      for (const m of stripped.matchAll(/<script\b[^>]*\bsrc\s*=\s*"([^"]+)"/gi)) {
        if (/^https?:\/\//i.test(m[1])) {
          errors.push(`${rel}: external script forbidden ("${m[1]}")`);
        }
      }
      for (const m of stripped.matchAll(/<link\b[^>]*>/gi)) {
        const tag = m[0];
        const hrefM = tag.match(/\bhref\s*=\s*"([^"]+)"/i);
        const relM = tag.match(/\brel\s*=\s*"([^"]+)"/i);
        if (hrefM && /^https?:\/\//i.test(hrefM[1])) {
          const relVal = (relM ? relM[1] : "").toLowerCase();
          if (relVal.includes("stylesheet") || relVal.includes("preconnect") || relVal.includes("preload")) {
            errors.push(`${rel}: external resource link forbidden ("${hrefM[1]}")`);
          }
        }
      }

      for (const m of stripped.matchAll(/\b(href|src)\s*=\s*"([^"]+)"/gi)) {
        const attr = m[1].toLowerCase();
        const rawUrl = m[2].trim();
        checkedLinks += 1;

        if (!rawUrl || rawUrl.startsWith("data:") || rawUrl.startsWith("mailto:")) {
          continue;
        }
        if (/^javascript:/i.test(rawUrl)) {
          errors.push(`${rel}: javascript: URL forbidden (${attr}="${rawUrl}")`);
          continue;
        }
        if (/^http:\/\//i.test(rawUrl)) {
          errors.push(`${rel}: non-HTTPS external URL forbidden (${attr}="${rawUrl}")`);
          continue;
        }
        if (/^https:\/\//i.test(rawUrl)) {
          continue;
        }
        if (rawUrl.startsWith("/")) {
          errors.push(`${rel}: root-relative URL forbidden; use relative path (${attr}="${rawUrl}")`);
          continue;
        }

        const [pathPart, fragment] = rawUrl.split("#");
        const cleanPath = pathPart.split("?")[0];
        const targetAbs = cleanPath
          ? path.resolve(path.dirname(file), cleanPath)
          : path.resolve(file);

        if (!targetAbs.startsWith(path.resolve(outDir))) {
          errors.push(`${rel}: internal link escapes build output (${attr}="${rawUrl}")`);
          continue;
        }
        if (!fs.existsSync(targetAbs)) {
          errors.push(`${rel}: broken internal link (${attr}="${rawUrl}")`);
          continue;
        }
        if (fs.statSync(targetAbs).isDirectory()) {
          errors.push(
            `${rel}: directory link breaks file:// viewing; link to explicit .html (${attr}="${rawUrl}")`
          );
          continue;
        }
        if (fragment) {
          const targetIds = idsByFile.get(targetAbs);
          if (!targetIds || !targetIds.has(fragment)) {
            errors.push(`${rel}: broken anchor "#${fragment}" in ${attr}="${rawUrl}"`);
          }
        }
      }
    }

    const mainBuiltCount = builtHtmlFiles.filter((f) => {
      const rel = path.relative(outDir, f);
      return !rel.startsWith("previews" + path.sep);
    }).length;
    if (mainBuiltCount < 46) {
      errors.push(`Expected at least 46 built pages (landing + 4 start + 8 layout + 32 component + 1 audit), found ${mainBuiltCount}.`);
    }

    // Launch assets check (404, sitemap, robots, og-image, og:image meta tag)
    for (const assetRel of ["404.html", "sitemap.xml", "robots.txt", "assets/og-image.png"]) {
      const assetPath = path.join(outDir, assetRel);
      if (!fs.existsSync(assetPath)) {
        errors.push(`Missing required launch asset: ${assetRel}`);
      }
    }
    const ogImgPath = path.join(outDir, "assets/og-image.png");
    if (fs.existsSync(ogImgPath)) {
      const ogBytes = fs.statSync(ogImgPath).size;
      if (ogBytes > 40960) {
        errors.push(`assets/og-image.png size ${ogBytes} B exceeds 40,960 B (40 KB) limit.`);
      }
    }
    const sitemapPath = path.join(outDir, "sitemap.xml");
    if (fs.existsSync(sitemapPath)) {
      const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
      for (const f of builtHtmlFiles) {
        const rel = path.relative(outDir, f).split(path.sep).join("/");
        if (rel === "404.html" || rel.startsWith("previews/")) continue;
        const expectedLoc = rel === "index.html" ? "/" : `/${rel}`;
        if (!sitemapXml.includes(expectedLoc + "</loc>")) {
          errors.push(`sitemap.xml is missing main page "${expectedLoc}"`);
        }
      }
      if (sitemapXml.includes("/404.html")) {
        errors.push("sitemap.xml must not include 404.html");
      }
      if (sitemapXml.includes("/previews/")) {
        errors.push("sitemap.xml must not include previews/");
      }
    }
    const indexHtmlPath = path.join(outDir, "index.html");
    if (fs.existsSync(indexHtmlPath)) {
      const indexHtml = fs.readFileSync(indexHtmlPath, "utf8");
      if (!indexHtml.includes('property="og:image"')) {
        errors.push('index.html is missing <meta property="og:image"> tag.');
      }
    }

    results.push({
      id: 6,
      name: "Links & offline asset hygiene",
      pass: errors.length === 0,
      details: `${checkedLinks} href/src attributes checked across ${builtHtmlFiles.length} files`,
      errors,
    });
  }

  // --- Test 9: Weight & asset budgets ---
  {
    const errors = [];
    const measurements = [];

    const siteCssPath = path.join(SITE_DIR, "src/assets/site.css");
    const siteJsPath = path.join(SITE_DIR, "src/assets/site.js");

    if (!fs.existsSync(siteCssPath)) {
      errors.push("Missing src/assets/site.css");
    } else {
      const cssRaw = fs.statSync(siteCssPath).size;
      measurements.push(`site.css raw=${cssRaw} B (limit 4096 B)`);
      if (cssRaw > 4096) {
        errors.push(`site.css raw size ${cssRaw} B exceeds 4,096 B budget.`);
      }
    }

    if (!fs.existsSync(siteJsPath)) {
      errors.push("Missing src/assets/site.js");
    } else {
      const jsSrc = fs.readFileSync(siteJsPath, "utf8");
      const jsMin = transformSync(jsSrc, { minify: true, loader: "js" }).code;
      const jsMinBytes = Buffer.byteLength(jsMin, "utf8");
      measurements.push(`site.js min=${jsMinBytes} B (limit 1536 B)`);
      if (jsMinBytes > 1536) {
        errors.push(`site.js minified size ${jsMinBytes} B exceeds 1,536 B budget.`);
      }
    }

    const mainPages = builtHtmlFiles.filter((f) => {
      const rel = path.relative(outDir, f);
      return !rel.startsWith("previews" + path.sep);
    });

    let maxDocsGz = 0;
    let landingGz = 0;

    for (const file of mainPages) {
      const rel = path.relative(outDir, file);
      const htmlBuf = fs.readFileSync(file);
      const htmlText = htmlBuf.toString("utf8");
      const stripped = htmlText.replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, "");

      const assets = new Set([path.resolve(file)]);
      for (const m of stripped.matchAll(/<link\b[^>]*\brel\s*=\s*"stylesheet"[^>]*\bhref\s*=\s*"([^"]+)"/gi)) {
        if (!/^https?:\/\//i.test(m[1])) assets.add(path.resolve(path.dirname(file), m[1].split("?")[0]));
      }
      for (const m of stripped.matchAll(/<link\b[^>]*\bhref\s*=\s*"([^"]+)"[^>]*\brel\s*=\s*"stylesheet"/gi)) {
        if (!/^https?:\/\//i.test(m[1])) assets.add(path.resolve(path.dirname(file), m[1].split("?")[0]));
      }
      for (const m of stripped.matchAll(/<script\b[^>]*\bsrc\s*=\s*"([^"]+)"/gi)) {
        if (!/^https?:\/\//i.test(m[1])) assets.add(path.resolve(path.dirname(file), m[1].split("?")[0]));
      }
      for (const m of stripped.matchAll(/<img\b[^>]*\bsrc\s*=\s*"([^"]+)"/gi)) {
        if (!/^(?:https?:|data:)/i.test(m[1])) assets.add(path.resolve(path.dirname(file), m[1].split("?")[0]));
      }

      let totalGz = 0;
      for (const a of assets) {
        if (fs.existsSync(a) && fs.statSync(a).isFile()) {
          totalGz += zlib.gzipSync(fs.readFileSync(a)).length;
        }
      }

      if (rel === "index.html") {
        landingGz = totalGz;
        if (totalGz > 61440) {
          errors.push(`Landing page transfer ${totalGz} B gzip exceeds 61,440 B (60 KB) budget.`);
        }
      } else {
        if (totalGz > maxDocsGz) maxDocsGz = totalGz;
        if (totalGz > 46080) {
          errors.push(`Docs page ${rel} transfer ${totalGz} B gzip exceeds 46,080 B (45 KB) budget.`);
        }
      }
    }

    measurements.push(`landing gzip=${landingGz} B (limit 61440 B)`);
    measurements.push(`max docs gzip=${maxDocsGz} B (limit 46080 B)`);

    results.push({
      id: 9,
      name: "Weight & asset budgets",
      pass: errors.length === 0,
      details: measurements.join(", "),
      errors,
    });
  }

  return results;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = runStaticChecks();
  let failed = 0;
  for (const r of res) {
    console.log(`${r.pass ? "PASS" : "FAIL"} [Test ${r.id}] ${r.name} — ${r.details}`);
    for (const e of r.errors) console.error(`  - ${e}`);
    if (!r.pass) failed += 1;
  }
  process.exit(failed ? 1 : 0);
}
