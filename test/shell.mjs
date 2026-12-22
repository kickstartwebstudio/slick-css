import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import * as playwright from "playwright";

const browserName = process.env.PLAYWRIGHT_BROWSER || "chromium";
const browserType = playwright[browserName];
if (!browserType) throw new Error(`Unknown PLAYWRIGHT_BROWSER: ${browserName}`);

const budgets = JSON.parse(readFileSync(resolve("test/budgets.json"), "utf8"));
const MAX_CSS_GZIP = budgets.css;
const MAX_JS_GZIP = budgets.js;

function approxEqual(actual, expected, tolerance, label) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${label}: expected ${expected} (±${tolerance}), got ${actual}`
  );
}

// 13. Budgets
const cssGzip = gzipSync(readFileSync(resolve("dist/slick.min.css"))).length;
const jsGzip = gzipSync(readFileSync(resolve("dist/slick.min.js"))).length;
assert.ok(cssGzip <= MAX_CSS_GZIP, `CSS gzip ${cssGzip} B exceeds ${MAX_CSS_GZIP} B`);
assert.ok(jsGzip <= MAX_JS_GZIP, `JS gzip ${jsGzip} B exceeds ${MAX_JS_GZIP} B`);
console.log(
  `PASS phase-3 budgets: CSS ${cssGzip} B gzip (limit ${MAX_CSS_GZIP} B), JS ${jsGzip} B gzip (limit ${MAX_JS_GZIP} B)`
);

mkdirSync(resolve("test/screenshots"), { recursive: true });

const browser = await browserType.launch();
const shellUrl = pathToFileURL(resolve("test/shell.html")).href;

async function resolveTokenColor(page, tokenName) {
  return page.evaluate((name) => {
    const probe = document.createElement("div");
    probe.style.color = `var(${name})`;
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, tokenName);
}

try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  // 1. Sidebar, 1200px
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto(shellUrl, { waitUntil: "load" });

  await page.waitForFunction(() => {
    const sb = document.getElementById("sidebar").getBoundingClientRect();
    const main = parseFloat(getComputedStyle(document.querySelector(".sc-app-main")).marginLeft);
    return sb.left === 0 && Math.abs(sb.width - 256) <= 0.5 && Math.abs(main - 256) <= 0.5;
  });

  const sb1200Open = await page.evaluate(() => {
    const app = document.getElementById("app");
    const sb = document.getElementById("sidebar");
    const rect = sb.getBoundingClientRect();
    return {
      state: app.getAttribute("data-sidebar"),
      left: rect.left,
      width: rect.width,
      inert: sb.hasAttribute("inert"),
      mainMargin: parseFloat(getComputedStyle(document.querySelector(".sc-app-main")).marginLeft),
    };
  });
  assert.equal(sb1200Open.state, "open", "1200px initial data-sidebar=open");
  approxEqual(sb1200Open.left, 0, 0.5, "1200px sidebar left");
  approxEqual(sb1200Open.width, 256, 0.5, "1200px sidebar width");
  approxEqual(sb1200Open.mainMargin, 256, 0.5, "1200px main margin-left");
  assert.equal(sb1200Open.inert, false, "1200px sidebar not inert");

  await page.screenshot({ path: resolve("test/screenshots/shell-light-1200.png"), fullPage: true });

  await page.click("#sidebar-toggle");
  await page.waitForFunction(() => {
    const sb = document.getElementById("sidebar").getBoundingClientRect();
    const main = parseFloat(getComputedStyle(document.querySelector(".sc-app-main")).marginLeft);
    return sb.right <= 0.5 && main === 0;
  });

  const sb1200Closed = await page.evaluate(() => ({
    right: document.getElementById("sidebar").getBoundingClientRect().right,
    mainMargin: parseFloat(getComputedStyle(document.querySelector(".sc-app-main")).marginLeft),
    inert: document.getElementById("sidebar").hasAttribute("inert"),
    expanded: document.getElementById("sidebar-toggle").getAttribute("aria-expanded"),
  }));
  assert.ok(sb1200Closed.right <= 0.5, `1200px closed sidebar right <= 0, got ${sb1200Closed.right}`);
  assert.equal(sb1200Closed.mainMargin, 0, "1200px closed main margin-left 0");
  assert.equal(sb1200Closed.inert, true, "1200px closed sidebar inert");
  assert.equal(sb1200Closed.expanded, "false", "1200px closed aria-expanded=false");

  await page.click("#sidebar-toggle");
  await page.waitForFunction(() => {
    const sb = document.getElementById("sidebar").getBoundingClientRect();
    return Math.abs(sb.left) <= 0.5 && !document.getElementById("sidebar").hasAttribute("inert");
  });
  console.log("PASS 1. Sidebar 1200px");

  // 3. Sidebar items
  const sbItems = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll(".sc-sidebar-item"));
    const dash = items.find((el) => el.textContent.trim().startsWith("Dashboard"));
    const analytics = items.find((el) => el.textContent.trim().startsWith("Analytics"));
    const details = document.querySelector("details.sc-sidebar-sub");
    const chevron = details.querySelector(".sc-sidebar-chevron");
    return {
      dashCurrent: dash.getAttribute("aria-current"),
      dashBg: getComputedStyle(dash).backgroundColor,
      analyticsBg: getComputedStyle(analytics).backgroundColor,
      detailsOpen: details.open,
      chevronTransform: getComputedStyle(chevron).transform,
    };
  });
  assert.equal(sbItems.dashCurrent, "page", "Dashboard aria-current=page");
  assert.notEqual(sbItems.dashBg, sbItems.analyticsBg, "Dashboard bg differs from Analytics");
  assert.equal(sbItems.detailsOpen, true, "Submenu details initially open");
  assert.notEqual(sbItems.chevronTransform, "none", "Open submenu chevron is rotated");

  await page.click("details.sc-sidebar-sub > summary");
  const detailsClosed = await page.evaluate(() => document.querySelector("details.sc-sidebar-sub").open);
  assert.equal(detailsClosed, false, "Clicking summary closes details");
  await page.click("details.sc-sidebar-sub > summary");
  console.log("PASS 3. Sidebar items");

  // 4. Tabs
  await page.click("#tab-pending");
  const tabPendingState = await page.evaluate(() => ({
    selected: document.getElementById("tab-pending").getAttribute("aria-selected"),
    pendingHidden: document.getElementById("panel-pending").hidden,
    allHidden: document.getElementById("panel-all").hidden,
  }));
  assert.equal(tabPendingState.selected, "true", "#tab-pending selected");
  assert.equal(tabPendingState.pendingHidden, false, "#panel-pending visible");
  assert.equal(tabPendingState.allHidden, true, "#panel-all hidden");

  await page.focus("#tab-pending");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.evaluate(() => document.activeElement.id), "tab-done", "ArrowRight -> tab-done");
  assert.equal(
    await page.evaluate(() => document.getElementById("tab-done").getAttribute("aria-selected")),
    "true",
    "tab-done selected"
  );

  await page.keyboard.press("ArrowRight");
  assert.equal(await page.evaluate(() => document.activeElement.id), "tab-all", "ArrowRight wrap -> tab-all");

  await page.keyboard.press("End");
  assert.equal(await page.evaluate(() => document.activeElement.id), "tab-done", "End -> tab-done");

  await page.keyboard.press("Home");
  assert.equal(await page.evaluate(() => document.activeElement.id), "tab-all", "Home -> tab-all");
  console.log("PASS 4. Tabs");

  // 5. Dropdown
  await page.click("#actions-btn");
  await page.waitForFunction(() => {
    const root = document.getElementById("actions-btn").closest("[data-sc-dropdown]");
    const menu = root.querySelector(".sc-dropdown-menu");
    return root.getAttribute("data-state") === "open" && getComputedStyle(menu).opacity === "1";
  });
  assert.equal(
    await page.evaluate(() => document.getElementById("actions-btn").getAttribute("aria-expanded")),
    "true",
    "actions-btn aria-expanded=true"
  );

  // Screenshot dropdown open
  await page.screenshot({ path: resolve("test/screenshots/shell-dropdown-open.png"), fullPage: true });

  // -end alignment check
  const endAlign = await page.evaluate(() => {
    const root = document.getElementById("actions-btn").closest("[data-sc-dropdown]");
    const menu = root.querySelector(".sc-dropdown-menu");
    return {
      rootRight: root.getBoundingClientRect().right,
      menuRight: menu.getBoundingClientRect().right,
    };
  });
  approxEqual(endAlign.menuRight, endAlign.rootRight, 1, "-end menu right edge matches root");

  // Opening user menu closes actions menu; -top alignment check
  await page.click("#user-menu-btn");
  await page.waitForFunction(() => {
    const actionsRoot = document.getElementById("actions-btn").closest("[data-sc-dropdown]");
    const userRoot = document.getElementById("user-menu-btn").closest("[data-sc-dropdown]");
    const userMenu = userRoot.querySelector(".sc-dropdown-menu");
    return (
      actionsRoot.getAttribute("data-state") === "closed" &&
      userRoot.getAttribute("data-state") === "open" &&
      getComputedStyle(userMenu).opacity === "1"
    );
  });

  const topAlign = await page.evaluate(() => {
    const toggle = document.getElementById("user-menu-btn");
    const menu = toggle.closest("[data-sc-dropdown]").querySelector(".sc-dropdown-menu");
    return {
      toggleTop: toggle.getBoundingClientRect().top,
      menuBottom: menu.getBoundingClientRect().bottom,
    };
  });
  assert.ok(
    topAlign.menuBottom <= topAlign.toggleTop,
    `-top menu bottom (${topAlign.menuBottom}) should be above toggle top (${topAlign.toggleTop})`
  );

  // Outside click closes
  await page.click(".sc-app-title");
  await page.waitForFunction(() => {
    const userRoot = document.getElementById("user-menu-btn").closest("[data-sc-dropdown]");
    return userRoot.getAttribute("data-state") === "closed";
  });

  // ArrowDown from closed toggle opens and focuses first item; disabled "Delete all" skipped; Escape closes & returns focus
  await page.focus("#actions-btn");
  await page.keyboard.press("ArrowDown");
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent.trim()),
    "Export CSV",
    "ArrowDown opens and focuses first item"
  );
  await page.keyboard.press("ArrowDown");
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent.trim()),
    "Print",
    "ArrowDown moves to Print"
  );
  await page.keyboard.press("ArrowDown");
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent.trim()),
    "Export CSV",
    "ArrowDown skips disabled Delete all and wraps to Export CSV"
  );
  await page.keyboard.press("Escape");
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "actions-btn",
    "Escape returns focus to toggle"
  );
  assert.equal(
    await page.evaluate(() =>
      document.getElementById("actions-btn").closest("[data-sc-dropdown]").getAttribute("data-state")
    ),
    "closed",
    "Escape closes dropdown"
  );
  console.log("PASS 5. Dropdown");

  // 6. Dialog
  await page.click('[data-sc-open="#new-order"]');
  await page.waitForFunction(() => {
    const d = document.getElementById("new-order");
    return d.open && getComputedStyle(d).opacity === "1";
  });
  assert.equal(
    await page.evaluate(() => document.getElementById("new-order").contains(document.activeElement)),
    true,
    "Dialog activeElement inside dialog"
  );

  await page.screenshot({ path: resolve("test/screenshots/shell-dialog-open.png"), fullPage: true });

  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.getElementById("new-order").open);
  assert.equal(
    await page.evaluate(() => document.activeElement.getAttribute("data-sc-open")),
    "#new-order",
    "Escape restores focus to dialog opener"
  );

  // Click inside dialog body stays open
  await page.click('[data-sc-open="#new-order"]');
  await page.waitForFunction(() => document.getElementById("new-order").open);
  await page.click("#new-order-title");
  assert.equal(await page.evaluate(() => document.getElementById("new-order").open), true, "Click inside keeps dialog open");

  // Click at (5,5) backdrop closes
  await page.mouse.click(5, 5);
  await page.waitForFunction(() => !document.getElementById("new-order").open);

  // Click Cancel closes
  await page.click('[data-sc-open="#new-order"]');
  await page.waitForFunction(() => document.getElementById("new-order").open);
  await page.click('#new-order button:has-text("Cancel")');
  await page.waitForFunction(() => !document.getElementById("new-order").open);

  // Click Create closes AND shows toast "Order created"
  await page.click('[data-sc-open="#new-order"]');
  await page.waitForFunction(() => document.getElementById("new-order").open);
  await page.click('#new-order button:has-text("Create")');
  await page.waitForFunction(() => !document.getElementById("new-order").open);
  const orderToastText = await page.evaluate(() => {
    const t = document.querySelector(".sc-toast .sc-toast-title");
    return t ? t.textContent : "";
  });
  assert.equal(orderToastText, "Order created", "Create triggers Order created toast");
  // Clear existing toasts
  await page.evaluate(() => document.querySelectorAll(".sc-toast").forEach((t) => t.remove()));
  console.log("PASS 6. Dialog");

  // 7. Toast
  await page.evaluate(() => window.SlickCSS.toast({ title: "A", duration: 300 }));
  assert.equal(
    await page.evaluate(() => document.querySelector(".sc-toast")?.getAttribute("role")),
    "status",
    "Default toast role=status"
  );
  await page.waitForFunction(() => document.querySelectorAll(".sc-toast").length === 0, null, {
    timeout: 800,
  });

  // Destructive toast
  await page.evaluate(() =>
    window.SlickCSS.toast({ title: "Err", description: "Failed", variant: "destructive", duration: 0 })
  );
  await page.waitForFunction(() => {
    const t = document.querySelector(".sc-toast");
    return t && getComputedStyle(t).opacity === "1";
  });
  const destToast = await page.evaluate(() => {
    const t = document.querySelector(".sc-toast");
    return {
      hasClass: t.classList.contains("sc-toast-destructive"),
      role: t.getAttribute("role"),
    };
  });
  assert.equal(destToast.hasClass, true, "Destructive toast has class");
  assert.equal(destToast.role, "alert", "Destructive toast role=alert");

  await page.screenshot({ path: resolve("test/screenshots/shell-toast.png"), fullPage: true });

  // Four sticky toasts leave only 3
  await page.evaluate(() => {
    document.querySelectorAll(".sc-toast").forEach((t) => t.remove());
    for (let i = 1; i <= 4; i++) window.SlickCSS.toast({ title: `T${i}`, duration: 0 });
  });
  assert.equal(
    await page.evaluate(() => document.querySelectorAll(".sc-toast").length),
    3,
    "Max 3 visible toasts"
  );

  // Close button removes a toast
  await page.click(".sc-toast .sc-toast-close");
  await page.waitForFunction(() => document.querySelectorAll(".sc-toast").length === 2);

  // data-sc-toast on "Export CSV"
  await page.evaluate(() => document.querySelectorAll(".sc-toast").forEach((t) => t.remove()));
  await page.click("#actions-btn");
  await page.waitForFunction(() =>
    document.getElementById("actions-btn").closest("[data-sc-dropdown]").getAttribute("data-state") === "open"
  );
  await page.click('button[data-sc-toast="Export started"]');
  assert.equal(
    await page.evaluate(() => document.querySelector(".sc-toast .sc-toast-title")?.textContent),
    "Export started",
    "data-sc-toast creates Export started toast"
  );

  // XSS textContent check
  await page.evaluate(() => {
    document.querySelectorAll(".sc-toast").forEach((t) => t.remove());
    window.SlickCSS.toast({ title: '<img src=x onerror="window.__xss=1">', duration: 0 });
  });
  const xssCheck = await page.evaluate(() => ({
    imgCount: document.querySelectorAll(".sc-toast img").length,
    titleText: document.querySelector(".sc-toast .sc-toast-title").textContent,
    xssFlag: Boolean(window.__xss),
  }));
  assert.equal(xssCheck.imgCount, 0, "Toast title does not parse HTML");
  assert.equal(xssCheck.xssFlag, false, "Toast title does not execute onerror");
  assert.equal(xssCheck.titleText, '<img src=x onerror="window.__xss=1">');
  await page.evaluate(() => document.querySelectorAll(".sc-toast").forEach((t) => t.remove()));
  console.log("PASS 7. Toast");

  // 8. Table
  const mutedColor = await resolveTokenColor(page, "--sc-muted");
  const tableCheck = await page.evaluate(() => {
    const thHeight = document.querySelector(".sc-table th").getBoundingClientRect().height;
    const rows = document.querySelectorAll(".sc-table tbody tr");
    return {
      thHeight,
      row0Bg: getComputedStyle(rows[0]).backgroundColor,
      selectedBg: getComputedStyle(rows[2]).backgroundColor,
    };
  });
  approxEqual(tableCheck.thHeight, 40, 0.5, "Table th height 40px");
  assert.equal(tableCheck.selectedBg, mutedColor, "Selected row uses --sc-muted");

  await page.hover(".sc-table tbody tr:first-child");
  await page.waitForFunction((orig) => {
    const bg = getComputedStyle(document.querySelector(".sc-table tbody tr:first-child")).backgroundColor;
    return bg !== orig;
  }, tableCheck.row0Bg);
  console.log("PASS 8. Table (desktop)");

  // 9. Card and badge
  const destructiveColor = await resolveTokenColor(page, "--sc-destructive");
  const primaryColor = await resolveTokenColor(page, "--sc-primary");
  const cardBadge = await page.evaluate(() => {
    const card = document.querySelector(".sc-card");
    const probe = document.createElement("div");
    probe.style.borderRadius = "var(--sc-radius-xl)";
    document.body.appendChild(probe);
    const expectedRadius = getComputedStyle(probe).borderTopLeftRadius;
    probe.remove();

    const statTitle = document.querySelector(".sc-card-description + .sc-card-title");
    const badge = document.querySelector(".sc-badge");
    const destBadge = document.querySelector(".sc-badge-destructive");
    return {
      cardRadius: getComputedStyle(card).borderTopLeftRadius,
      expectedRadius,
      cardPaddingTop: parseFloat(getComputedStyle(card).paddingTop),
      statTitleSize: parseFloat(getComputedStyle(statTitle).fontSize),
      badgeSize: parseFloat(getComputedStyle(badge).fontSize),
      destBadgeBg: getComputedStyle(destBadge).backgroundColor,
      destBadgeColor: getComputedStyle(destBadge).color,
    };
  });
  assert.equal(cardBadge.cardRadius, cardBadge.expectedRadius, "Card border-radius equals --sc-radius-xl");
  approxEqual(cardBadge.cardPaddingTop, 24, 0.5, "Card padding-top 24px");
  approxEqual(cardBadge.statTitleSize, 24, 0.5, "Stat title font-size 24px");
  approxEqual(cardBadge.badgeSize, 12, 0.5, "Badge font-size 12px");
  assert.notEqual(cardBadge.destBadgeColor, primaryColor, "Destructive badge text differs from primary");
  assert.notEqual(cardBadge.destBadgeBg, primaryColor, "Destructive badge bg differs from primary");
  console.log("PASS 9. Card and badge");

  // 12. Layout utilities (margin check)
  const marginCheck = await page.evaluate(() => {
    const wrap = document.createElement("div");
    const d1 = document.createElement("div");
    d1.className = "sc-margin";
    d1.textContent = "one";
    const d2 = document.createElement("div");
    d2.className = "sc-margin";
    d2.textContent = "two";
    wrap.append(d1, d2);
    document.body.appendChild(wrap);
    const secondTop = parseFloat(getComputedStyle(d2).marginTop);
    const lastBottom = parseFloat(getComputedStyle(d2).marginBottom);
    wrap.remove();
    return { secondTop, lastBottom };
  });
  assert.equal(marginCheck.secondTop, 20, "Second .sc-margin margin-top is 20px");
  assert.equal(marginCheck.lastBottom, 0, "Last .sc-margin margin-bottom is 0");
  console.log("PASS 12. Layout utilities (.sc-margin)");

  // 10. Dark mode
  await page.click("#theme-toggle");
  const darkCardExpected = await resolveTokenColor(page, "--sc-card");
  const darkSidebarExpected = await resolveTokenColor(page, "--sc-sidebar");
  const darkSidebarAccent = await resolveTokenColor(page, "--sc-sidebar-accent");
  const darkPrimary = await resolveTokenColor(page, "--sc-primary");
  await page.waitForFunction(
    ([accent, primary]) => {
      const activeItem = document.querySelector('.sc-sidebar-item[aria-current="page"]');
      const btn = document.querySelector('.sc-app-header-actions .sc-button:not(.sc-button-outline)');
      return (
        getComputedStyle(activeItem).backgroundColor === accent &&
        getComputedStyle(btn).backgroundColor === primary
      );
    },
    [darkSidebarAccent, darkPrimary]
  );
  const darkActual = await page.evaluate(() => ({
    cardBg: getComputedStyle(document.querySelector(".sc-card")).backgroundColor,
    sidebarBg: getComputedStyle(document.getElementById("sidebar")).backgroundColor,
  }));
  assert.equal(darkActual.cardBg, darkCardExpected, "Dark .sc-card bg equals --sc-card");
  assert.equal(darkActual.sidebarBg, darkSidebarExpected, "Dark .sc-sidebar bg equals --sc-sidebar");
  await page.screenshot({ path: resolve("test/screenshots/shell-dark-1200.png"), fullPage: true });
  await page.click("#theme-toggle");
  console.log("PASS 10. Dark mode");

  // 11. No horizontal page scroll at 375, 640, 960, 1200px
  for (const w of [375, 640, 960, 1200]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.waitForFunction((vw) => document.documentElement.scrollWidth <= vw, w);
  }
  console.log("PASS 11. No horizontal page scroll");

  // 2. Sidebar, 375px + Table scroll check at 375px
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(shellUrl, { waitUntil: "load" });
  await page.waitForFunction(() => {
    const sb = document.getElementById("sidebar").getBoundingClientRect();
    return sb.right <= 0.5 && getComputedStyle(document.querySelector(".sc-sidebar-overlay")).visibility === "hidden";
  });

  const sb375Closed = await page.evaluate(() => ({
    right: document.getElementById("sidebar").getBoundingClientRect().right,
    overlayVis: getComputedStyle(document.querySelector(".sc-sidebar-overlay")).visibility,
    mainMargin: parseFloat(getComputedStyle(document.querySelector(".sc-app-main")).marginLeft),
    tableScroll: document.querySelector(".sc-table-wrap").scrollWidth,
    tableClient: document.querySelector(".sc-table-wrap").clientWidth,
    pageScroll: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(sb375Closed.right <= 0.5, "375px sidebar initially closed");
  assert.equal(sb375Closed.overlayVis, "hidden", "375px overlay initially hidden");
  assert.equal(sb375Closed.mainMargin, 0, "375px main margin-left 0");
  assert.ok(sb375Closed.pageScroll <= sb375Closed.innerWidth, "375px no horizontal page scroll");
  assert.ok(sb375Closed.tableScroll >= sb375Closed.tableClient, "375px .sc-table-wrap scrollWidth >= clientWidth");

  await page.screenshot({ path: resolve("test/screenshots/shell-light-375-closed.png"), fullPage: true });

  await page.click("#sidebar-toggle");
  await page.waitForFunction(() => {
    const sb = document.getElementById("sidebar").getBoundingClientRect();
    const ov = getComputedStyle(document.querySelector(".sc-sidebar-overlay"));
    return Math.abs(sb.left) <= 0.5 && ov.visibility === "visible" && ov.opacity === "1";
  });

  const sb375Open = await page.evaluate(() => ({
    left: document.getElementById("sidebar").getBoundingClientRect().left,
    focusInside: document.getElementById("sidebar").contains(document.activeElement),
    scrollLocked: document.documentElement.classList.contains("sc-scroll-locked"),
  }));
  approxEqual(sb375Open.left, 0, 0.5, "375px open sidebar left=0");
  assert.equal(sb375Open.focusInside, true, "375px open sidebar focuses inside sidebar");
  assert.equal(sb375Open.scrollLocked, true, "375px open sidebar locks scroll");

  await page.screenshot({ path: resolve("test/screenshots/shell-light-375-open.png"), fullPage: true });

  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.getElementById("sidebar").getBoundingClientRect().right <= 0.5);
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "sidebar-toggle",
    "375px Escape returns focus to #sidebar-toggle"
  );

  // Open again and click overlay right of sidebar
  await page.click("#sidebar-toggle");
  await page.waitForFunction(() => Math.abs(document.getElementById("sidebar").getBoundingClientRect().left) <= 0.5);
  await page.mouse.click(320, 200);
  await page.waitForFunction(() => document.getElementById("sidebar").getBoundingClientRect().right <= 0.5);
  console.log("PASS 2. Sidebar 375px");

  assert.equal(errors.length, 0, `Unexpected page/console errors:\n${errors.join("\n")}`);
} finally {
  await browser.close();
}

console.log("ALL SHELL TESTS PASSED");
