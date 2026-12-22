# Slick CSS Documentation Site

Static documentation and landing page for Slick CSS, built with Eleventy and Slick CSS itself. All URLs are relative so the generated `_site/` folder works offline from `file://`, from a local web server or Laravel Herd, or hosted under a subfolder or custom domain.

## Setup

Install the site-only devDependencies inside `site/`:

```bash
npm install
```

## Build, develop, and test

```bash
# Build static HTML into _site/
npm run site:build

# Serve with live reload while editing
npm run site:dev

# Run the full test suite (Chromium by default)
npm test

# Run the browser tests in WebKit as well
PLAYWRIGHT_BROWSER=webkit npm test
```

## Viewing offline on macOS (no dev server required)

1. **Direct file open:** Run `npm run site:build` once, then open `_site/index.html` in any browser.
2. **Double-click launcher:** Make `open-docs.command` executable once:

   ```bash
   chmod +x open-docs.command
   ```

   Double-click `open-docs.command` in Finder. It rebuilds `_site/` automatically if any source or framework file changed, then opens `_site/index.html` in your default browser.

   On first run, macOS Gatekeeper may block double-clicking a downloaded `.command` file. Right-click (or Control-click) `open-docs.command`, choose **Open**, and confirm **Open** once to trust it.

3. **Laravel Herd:** Park or link `_site/` in Herd (`herd link slick-docs` inside `_site/`) to browse it at `http://slick-docs.test` without starting a terminal server.
