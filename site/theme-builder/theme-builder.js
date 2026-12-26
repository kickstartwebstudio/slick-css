import { BRAND_TOKENS, deriveTheme, oklchToHex, parseThemeHeader } from "../assets/theme-derive.mjs";

const PRESETS = {
  neutral: {
    name: "neutral",
    primary: "#171717",
    highlight: "#171717",
    extra: [],
    tint: 0,
    sidebar: "light",
    ringFollows: "primary",
    radius: "0.625rem",
  },
  harbor: {
    name: "harbor",
    primary: "#12274d",
    highlight: "#f97316",
    extra: [],
    tint: 0.5,
    sidebar: "brand",
    ringFollows: "primary",
    radius: "0.625rem",
  },
  pine: {
    name: "pine",
    primary: "#14532d",
    highlight: "#d97706",
    extra: [],
    tint: 0.4,
    sidebar: "light",
    ringFollows: "highlight",
    radius: "0.5rem",
  },
  indigo: {
    name: "indigo",
    primary: "#312e81",
    highlight: "#06b6d4",
    extra: [],
    tint: 0.3,
    sidebar: "brand",
    ringFollows: "primary",
    radius: "0.75rem",
  },
};

const TOKEN_GROUPS = [
  {
    id: "brand",
    label: "Brand & Interactive",
    tokens: [
      "--sc-primary",
      "--sc-primary-foreground",
      "--sc-highlight",
      "--sc-highlight-foreground",
      "--sc-highlight-text",
      "--sc-secondary",
      "--sc-secondary-foreground",
      "--sc-accent",
      "--sc-accent-foreground",
      "--sc-ring",
    ],
  },
  {
    id: "surfaces",
    label: "Surfaces & Borders",
    tokens: [
      "--sc-background",
      "--sc-foreground",
      "--sc-card",
      "--sc-card-foreground",
      "--sc-popover",
      "--sc-popover-foreground",
      "--sc-muted",
      "--sc-muted-foreground",
      "--sc-border",
      "--sc-input",
    ],
  },
  {
    id: "status",
    label: "Status Colors",
    tokens: ["--sc-info", "--sc-success", "--sc-warning", "--sc-destructive"],
  },
  {
    id: "sidebar",
    label: "Sidebar",
    tokens: [
      "--sc-sidebar",
      "--sc-sidebar-foreground",
      "--sc-sidebar-accent",
      "--sc-sidebar-accent-foreground",
      "--sc-sidebar-border",
    ],
  },
  {
    id: "charts",
    label: "Charts",
    tokens: ["--sc-chart-1", "--sc-chart-2", "--sc-chart-3", "--sc-chart-4", "--sc-chart-5"],
  },
];

const ALL_TOKENS = new Set(TOKEN_GROUPS.flatMap((g) => g.tokens));
const BRAND_SET = new Set(BRAND_TOKENS);
const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const OKLCH_RE = /^oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*[0-9.]+%?)?\s*\)$/;
const NAME_RE = /^[a-z0-9][a-z0-9-]*$/;
const RADII = new Set(["0rem", "0.375rem", "0.5rem", "0.625rem", "0.75rem", "1rem"]);

const $ = (id) => document.getElementById(id);

const els = {
  liveStyle: $("tb-live-style"),
  preset: $("tb-preset"),
  builderHint: $("tb-builder-hint"),
  basicPanel: $("tb-basic-panel"),
  advPanel: $("tb-advanced-panel"),
  advSummary: $("tb-adv-summary"),
  advGroups: $("tb-adv-groups"),
  resetAll: $("tb-reset-all"),
  contrastLabel: $("tb-contrast-label"),
  name: $("tb-name"),
  nameErr: $("tb-name-error"),
  priColor: $("tb-primary-color"),
  priHex: $("tb-primary-hex"),
  priErr: $("tb-primary-error"),
  hiColor: $("tb-highlight-color"),
  hiHex: $("tb-highlight-hex"),
  hiErr: $("tb-highlight-error"),
  extraList: $("tb-extra-list"),
  addExtra: $("tb-add-extra"),
  tint: $("tb-tint"),
  tintVal: $("tb-tint-val"),
  radius: $("tb-radius"),
  ring: $("tb-ring"),
  sidebar: $("tb-sidebar"),
  preview: $("tb-preview"),
  chart: $("tb-chart"),
  contrastList: $("tb-contrast-list"),
  notes: $("tb-notes"),
  cssOutput: $("tb-css-output"),
  copyBtn: $("tb-copy"),
  downloadBtn: $("tb-download"),
  status: $("tb-status"),
  importDialog: $("tb-import-dialog"),
  importInput: $("tb-import-input"),
  importErr: $("tb-import-error"),
  importApply: $("tb-import-apply"),
};

function expandHex(hex) {
  const s = String(hex || "").trim().toLowerCase();
  if (!HEX_RE.test(s)) return null;
  if (s.length === 4) return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  return s;
}

function normalizeTokenValue(val) {
  if (typeof val !== "string" || /[;{}\r\n]/.test(val)) return null;
  const s = val.trim();
  const hex = expandHex(s);
  if (hex) return hex;
  if (OKLCH_RE.test(s)) return s;
  return null;
}

function tokenToPickerHex(val) {
  const hex = expandHex(val);
  if (hex) return hex;
  const m = String(val || "").trim().match(OKLCH_RE);
  if (!m) return "#000000";
  return oklchToHex({ l: parseFloat(m[1]), c: parseFloat(m[2]), h: parseFloat(m[3]) });
}

function sanitizeOverrides(raw) {
  const out = { light: {}, dark: {} };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const mode of ["light", "dark"]) {
    const src = raw[mode];
    if (!src || typeof src !== "object" || Array.isArray(src)) continue;
    for (const [k, v] of Object.entries(src)) {
      if (!ALL_TOKENS.has(k)) continue;
      const norm = normalizeTokenValue(v);
      if (norm) out[mode][k] = norm;
    }
  }
  return out;
}

function compactOverrides(ov) {
  const out = {};
  if (ov?.light && Object.keys(ov.light).length) out.light = { ...ov.light };
  if (ov?.dark && Object.keys(ov.dark).length) out.dark = { ...ov.dark };
  return Object.keys(out).length ? out : undefined;
}

function totalOverrideCount(ov) {
  return Object.keys(ov?.light || {}).length + Object.keys(ov?.dark || {}).length;
}

function hasNonBrandOverride(ov) {
  for (const mode of ["light", "dark"]) {
    for (const k of Object.keys(ov?.[mode] || {})) {
      if (!BRAND_SET.has(k)) return true;
    }
  }
  return false;
}

function readHashState() {
  const raw = location.hash.replace(/^#/, "");
  if (!raw) return null;
  try {
    const p = new URLSearchParams(raw);
    const name = p.get("name");
    const primary = expandHex(p.get("primary") || "");
    const highlight = expandHex(p.get("highlight") || "");
    if (!name || !NAME_RE.test(name) || !primary || !highlight) return null;
    const tint = Number(p.get("tint") ?? 0.5);
    const radius = p.get("radius") || "0.625rem";
    const extraRaw = p.get("extra") || "";
    const extra = extraRaw
      ? extraRaw.split(",").map(expandHex).filter(Boolean).slice(0, 3)
      : [];
    let overrides = { light: {}, dark: {} };
    const ovRaw = p.get("ov");
    if (ovRaw) {
      try {
        overrides = sanitizeOverrides(JSON.parse(ovRaw));
      } catch {
        overrides = { light: {}, dark: {} };
      }
    }
    return {
      name,
      primary,
      highlight,
      extra,
      tint: Number.isFinite(tint) ? Math.max(0, Math.min(1, tint)) : 0.5,
      sidebar: p.get("sidebar") === "light" ? "light" : "brand",
      ringFollows: p.get("ringFollows") === "highlight" ? "highlight" : "primary",
      radius: RADII.has(radius) ? radius : "0.625rem",
      mode: p.get("mode") === "dark" ? "dark" : "light",
      builder: p.get("builder") === "advanced" ? "advanced" : "basic",
      scope: p.get("scope") === "brand" ? "brand" : "full",
      overrides,
    };
  } catch {
    return null;
  }
}

let state = readHashState() || {
  ...PRESETS.harbor,
  extra: [],
  mode: "light",
  builder: "basic",
  scope: "full",
  overrides: { light: {}, dark: {} },
};
let lastExportCss = "";
const tokenInputs = new Map();

function setError(el, msg) {
  if (!el) return;
  el.textContent = msg || "";
  el.hidden = !msg;
}

function setStatus(msg) {
  els.status.textContent = msg;
}

function writeHash() {
  const p = new URLSearchParams();
  p.set("name", state.name);
  p.set("primary", state.primary);
  p.set("highlight", state.highlight);
  p.set("tint", String(state.tint));
  p.set("sidebar", state.sidebar);
  p.set("ringFollows", state.ringFollows);
  p.set("radius", state.radius);
  if (state.extra.length) p.set("extra", state.extra.join(","));
  p.set("mode", state.mode);
  if (state.builder === "advanced") p.set("builder", "advanced");
  if (state.scope === "brand") p.set("scope", "brand");
  const ov = compactOverrides(state.overrides);
  if (ov) p.set("ov", JSON.stringify(ov));
  history.replaceState(null, "", "#" + p.toString());
}

function syncToggleGroup(selector, attr, value) {
  document.querySelectorAll(selector).forEach((btn) => {
    const active = btn.getAttribute(attr) === value;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("sc-button-ghost", !active);
  });
}

function syncBuilderUi() {
  const isAdv = state.builder === "advanced";
  syncToggleGroup("[data-tb-builder]", "data-tb-builder", state.builder);
  els.basicPanel.hidden = isAdv;
  els.advPanel.hidden = !isAdv;
  els.builderHint.hidden = isAdv;
}

function syncScopeButtons() {
  syncToggleGroup("[data-tb-scope]", "data-tb-scope", state.scope);
}

function syncModeButtons() {
  syncToggleGroup("[data-tb-mode]", "data-tb-mode", state.mode);
}

function syncControls() {
  els.name.value = state.name;
  els.priHex.value = state.primary;
  els.priColor.value = state.primary;
  els.hiHex.value = state.highlight;
  els.hiColor.value = state.highlight;
  els.tint.value = String(state.tint);
  els.tintVal.textContent = state.tint.toFixed(2);
  els.radius.value = state.radius;
  els.ring.value = state.ringFollows;
  els.sidebar.value = state.sidebar;
  renderExtraControls();
  syncModeButtons();
  syncBuilderUi();
  syncScopeButtons();
}

function buildAdvancedGroups() {
  els.advGroups.replaceChildren();
  TOKEN_GROUPS.forEach((group, gIdx) => {
    const details = document.createElement("details");
    details.className = "tb-adv-group";
    if (gIdx === 0) details.open = true;

    const summary = document.createElement("summary");
    const labelSpan = document.createElement("span");
    labelSpan.textContent = `${group.label} (${group.tokens.length})`;
    const badgeSpan = document.createElement("span");
    badgeSpan.className = "sc-badge sc-badge-highlight tb-adv-badge";
    badgeSpan.hidden = true;
    badgeSpan.setAttribute("data-tb-group-badge", group.id);
    summary.append(labelSpan, badgeSpan);

    const rowsWrap = document.createElement("div");
    rowsWrap.className = "tb-adv-rows";

    for (const token of group.tokens) {
      const row = document.createElement("div");
      row.className = "tb-token-row";

      const nameEl = document.createElement("span");
      nameEl.className = "tb-token-name";
      nameEl.title = token;
      const dot = document.createElement("span");
      dot.className = "tb-dot-edited";
      dot.hidden = true;
      const nameText = document.createElement("span");
      nameText.textContent = token;
      nameEl.append(dot, nameText);

      const picker = document.createElement("input");
      picker.type = "color";
      picker.className = "tb-swatch tb-swatch-sm";
      picker.setAttribute("aria-label", `${token} color picker`);

      const hexInput = document.createElement("input");
      hexInput.type = "text";
      hexInput.className = "sc-input tb-token-hex";
      hexInput.spellcheck = false;
      hexInput.autocomplete = "off";
      hexInput.setAttribute("data-tb-token", token);
      hexInput.setAttribute("aria-label", `${token} value`);

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "tb-reset-btn";
      resetBtn.textContent = "↺";
      resetBtn.title = `Reset ${token} to derived`;
      resetBtn.setAttribute("data-tb-reset", token);
      resetBtn.setAttribute("aria-label", `Reset ${token}`);
      resetBtn.disabled = true;

      picker.addEventListener("input", () => {
        const val = picker.value.toLowerCase();
        state.overrides[state.mode][token] = val;
        hexInput.value = val;
        applyState();
      });

      hexInput.addEventListener("input", () => {
        const norm = normalizeTokenValue(hexInput.value);
        if (!norm) return;
        state.overrides[state.mode][token] = norm;
        picker.value = tokenToPickerHex(norm);
        applyState();
      });

      resetBtn.addEventListener("click", () => {
        delete state.overrides[state.mode][token];
        applyState();
      });

      row.append(nameEl, picker, hexInput, resetBtn);
      rowsWrap.append(row);
      tokenInputs.set(token, { dot, picker, hexInput, resetBtn });
    }

    details.append(summary, rowsWrap);
    els.advGroups.append(details);
  });
}

function syncAdvancedValues(tokens) {
  const mode = state.mode;
  const modeMap = tokens[mode];
  const modeOv = state.overrides[mode];
  const modeLabel = mode === "dark" ? "Dark" : "Light";
  const activeCount = Object.keys(modeOv).length;
  const allCount = totalOverrideCount(state.overrides);

  els.advSummary.textContent = activeCount
    ? `${modeLabel} tokens · ${activeCount} overridden`
    : `${modeLabel} tokens · Derived`;
  els.resetAll.disabled = allCount === 0;

  for (const group of TOKEN_GROUPS) {
    let edited = 0;
    for (const token of group.tokens) {
      const refs = tokenInputs.get(token);
      if (!refs) continue;
      const isEdited = Object.prototype.hasOwnProperty.call(modeOv, token);
      if (isEdited) edited += 1;
      const val = modeMap[token];
      refs.dot.hidden = !isEdited;
      refs.resetBtn.disabled = !isEdited;
      if (document.activeElement !== refs.hexInput) {
        refs.hexInput.value = val;
      }
      if (document.activeElement !== refs.picker) {
        refs.picker.value = tokenToPickerHex(val);
      }
    }
    const badge = els.advGroups.querySelector(`[data-tb-group-badge="${group.id}"]`);
    if (badge) {
      badge.hidden = edited === 0;
      badge.textContent = `${edited} edited`;
    }
  }
}

function renderExtraControls() {
  els.extraList.replaceChildren();
  state.extra.forEach((hex, idx) => {
    const row = document.createElement("div");
    row.className = "tb-color-row";

    const picker = document.createElement("input");
    picker.type = "color";
    picker.className = "tb-swatch";
    picker.value = hex;
    picker.setAttribute("aria-label", `Extra chart color ${idx + 1}`);

    const txt = document.createElement("input");
    txt.type = "text";
    txt.className = "sc-input";
    txt.value = hex;
    txt.spellcheck = false;

    const rm = document.createElement("button");
    rm.type = "button";
    rm.className = "sc-button sc-button-ghost sc-button-small";
    rm.textContent = "Remove";

    picker.addEventListener("input", () => {
      state.extra[idx] = picker.value;
      txt.value = picker.value;
      applyState();
    });
    txt.addEventListener("input", () => {
      const exp = expandHex(txt.value);
      if (exp) {
        state.extra[idx] = exp;
        picker.value = exp;
        applyState();
      }
    });
    rm.addEventListener("click", () => {
      state.extra.splice(idx, 1);
      renderExtraControls();
      applyState();
    });

    row.append(picker, txt, rm);
    els.extraList.append(row);
  });
  els.addExtra.disabled = state.extra.length >= 3;
}

function renderContrast(report) {
  const modeLabel = state.mode === "dark" ? "Dark" : "Light";
  els.contrastLabel.textContent = `Contrast check (${modeLabel})`;
  els.contrastList.replaceChildren();
  const modePairs = report.pairs.filter((p) => p.mode === state.mode);
  for (const pair of modePairs) {
    const row = document.createElement("div");
    row.className = "tb-contrast-row";

    const label = document.createElement("span");
    label.textContent = pair.name;

    const right = document.createElement("span");
    right.className = "sc-flex sc-flex-middle sc-gap-small";

    const ratio = document.createElement("span");
    ratio.className = "tb-mono";
    ratio.textContent = pair.ratio.toFixed(1);

    const badge = document.createElement("span");
    badge.className =
      pair.level === "Fail"
        ? "sc-badge sc-badge-destructive"
        : pair.level === "AAA"
          ? "sc-badge sc-badge-success"
          : "sc-badge sc-badge-secondary";
    badge.textContent = pair.level;

    right.append(ratio, badge);
    row.append(label, right);
    els.contrastList.append(row);
  }

  els.notes.replaceChildren();
  for (const msg of [...(report.adjustments || []), ...(report.warnings || [])]) {
    const p = document.createElement("p");
    p.className = "sc-margin-small-top sc-margin-remove-bottom";
    p.textContent = msg;
    els.notes.append(p);
  }
}

function updateChartColors(tokens) {
  const map = tokens[state.mode];
  const palette = [1, 2, 3, 4, 5].map((i) => map[`--sc-chart-${i}`]);
  let ch = window.Chart?.getChart?.(els.chart);
  if (!ch && window.SlickCSS?.chart && els.chart) {
    ch = window.SlickCSS.chart(els.chart, {
      type: "bar",
      data: {
        labels: ["Q1", "Q2", "Q3", "Q4", "Est"],
        datasets: [{ label: "Orders", data: [42, 68, 54, 82, 61], backgroundColor: palette }],
      },
      options: { plugins: { legend: { display: false } } },
    });
    return;
  }
  if (!ch) return;
  const ds = ch.data.datasets[0];
  if (ds) ds.backgroundColor = palette;
  if (ch.options?.scales?.x?.ticks) ch.options.scales.x.ticks.color = map["--sc-muted-foreground"];
  if (ch.options?.scales?.y?.ticks) ch.options.scales.y.ticks.color = map["--sc-muted-foreground"];
  ch.update("none");
}

function applyState({ updateHash = true } = {}) {
  setError(els.nameErr, "");
  setError(els.priErr, "");
  setError(els.hiErr, "");

  const ov = compactOverrides(state.overrides);
  const opts = {
    name: state.name,
    primary: state.primary,
    highlight: state.highlight,
    extra: state.extra.length ? state.extra : undefined,
    tint: state.tint,
    ringFollows: state.ringFollows,
    sidebar: state.sidebar,
    radius: state.radius,
    scope: state.scope,
    ...(ov ? { overrides: ov } : {}),
  };

  let previewRes;
  let exportRes;
  try {
    previewRes = deriveTheme({ ...opts, name: "preview" });
    exportRes = deriveTheme(opts);
  } catch (err) {
    setError(els.nameErr, err.message);
    return;
  }

  els.liveStyle.textContent = previewRes.css;
  els.preview.classList.toggle("sc-dark", state.mode === "dark");
  els.preview.setAttribute("data-sc-theme", "preview");

  lastExportCss = exportRes.css;
  els.cssOutput.textContent = exportRes.css;
  els.downloadBtn.textContent = `Download ${state.name}.css`;

  syncAdvancedValues(exportRes.tokens);
  renderContrast(exportRes.report);
  updateChartColors(previewRes.tokens);
  if (updateHash) writeHash();
}

// Event wiring
els.preset.addEventListener("change", () => {
  const p = PRESETS[els.preset.value];
  if (!p) return;
  state = {
    ...p,
    extra: [...p.extra],
    mode: state.mode,
    builder: state.builder,
    scope: state.scope,
    overrides: { light: {}, dark: {} },
  };
  syncControls();
  applyState();
  setStatus(`Loaded preset: ${p.name}`);
});

document.querySelectorAll("[data-tb-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.mode = btn.getAttribute("data-tb-mode") === "dark" ? "dark" : "light";
    syncModeButtons();
    applyState();
  });
});

document.querySelectorAll("[data-tb-builder]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.getAttribute("data-tb-builder") === "advanced" ? "advanced" : "basic";
    state.builder = next;
    if (next === "advanced" && state.scope === "brand" && hasNonBrandOverride(state.overrides)) {
      state.scope = "full";
      syncScopeButtons();
    }
    syncBuilderUi();
    applyState();
  });
});

document.querySelectorAll("[data-tb-scope]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.getAttribute("data-tb-scope") === "brand" ? "brand" : "full";
    state.scope = next;
    syncScopeButtons();
    applyState();
    if (next === "brand") {
      setStatus("Brand-only scope exports the 6 contrast-safe brand tokens.");
    } else {
      setStatus("Full scope exports all 34 theme tokens.");
    }
  });
});

els.resetAll.addEventListener("click", () => {
  state.overrides = { light: {}, dark: {} };
  applyState();
  setStatus("Cleared all token overrides.");
});

els.name.addEventListener("input", () => {
  const v = els.name.value.trim();
  if (!NAME_RE.test(v)) {
    setError(els.nameErr, "Use lowercase letters, digits, and hyphens only.");
    return;
  }
  state.name = v;
  applyState();
});

function wireColorPair(colorEl, hexEl, errEl, key) {
  colorEl.addEventListener("input", () => {
    state[key] = colorEl.value.toLowerCase();
    hexEl.value = state[key];
    setError(errEl, "");
    applyState();
  });
  hexEl.addEventListener("input", () => {
    const exp = expandHex(hexEl.value);
    if (!exp) {
      setError(errEl, "Enter a valid #rgb or #rrggbb hex color.");
      return;
    }
    state[key] = exp;
    colorEl.value = exp;
    setError(errEl, "");
    applyState();
  });
}

wireColorPair(els.priColor, els.priHex, els.priErr, "primary");
wireColorPair(els.hiColor, els.hiHex, els.hiErr, "highlight");

els.addExtra.addEventListener("click", () => {
  if (state.extra.length >= 3) return;
  state.extra.push("#0ea5e9");
  renderExtraControls();
  applyState();
});

els.tint.addEventListener("input", () => {
  state.tint = Number(els.tint.value);
  els.tintVal.textContent = state.tint.toFixed(2);
  applyState();
});

els.radius.addEventListener("change", () => {
  state.radius = els.radius.value;
  applyState();
});

els.ring.addEventListener("change", () => {
  state.ringFollows = els.ring.value;
  applyState();
});

els.sidebar.addEventListener("change", () => {
  state.sidebar = els.sidebar.value;
  applyState();
});

els.copyBtn.addEventListener("click", () => {
  const done = () => setStatus("Copied!");
  const fallback = () => {
    const ta = document.createElement("textarea");
    ta.value = lastExportCss;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.append(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
    done();
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(lastExportCss).then(done, fallback);
  } else {
    fallback();
  }
});

els.downloadBtn.addEventListener("click", () => {
  const blob = new Blob([lastExportCss], { type: "text/css" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${state.name}.css`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 100);
  setStatus(`Downloaded ${state.name}.css`);
});

els.importApply.addEventListener("click", () => {
  setError(els.importErr, "");
  try {
    const parsed = parseThemeHeader(els.importInput.value);
    deriveTheme(parsed);
    state = {
      name: parsed.name,
      primary: expandHex(parsed.primary),
      highlight: expandHex(parsed.highlight),
      extra: Array.isArray(parsed.extra) ? parsed.extra.map(expandHex).filter(Boolean).slice(0, 3) : [],
      tint: typeof parsed.tint === "number" ? parsed.tint : 0.5,
      ringFollows: parsed.ringFollows === "highlight" ? "highlight" : "primary",
      sidebar: parsed.sidebar === "light" ? "light" : "brand",
      radius: RADII.has(parsed.radius) ? parsed.radius : "0.625rem",
      mode: state.mode,
      builder: state.builder,
      scope: parsed.scope === "brand" ? "brand" : "full",
      overrides: sanitizeOverrides(parsed.overrides),
    };
    syncControls();
    applyState();
    els.importDialog.close();
    setStatus(`Imported theme: ${state.name}`);
  } catch (err) {
    setError(els.importErr, err.message);
  }
});

// Initialize
buildAdvancedGroups();
syncControls();
applyState({ updateHash: false });
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    const ov = compactOverrides(state.overrides);
    const res = deriveTheme({
      name: "preview",
      primary: state.primary,
      highlight: state.highlight,
      extra: state.extra.length ? state.extra : undefined,
      tint: state.tint,
      ringFollows: state.ringFollows,
      sidebar: state.sidebar,
      radius: state.radius,
      scope: state.scope,
      ...(ov ? { overrides: ov } : {}),
    });
    updateChartColors(res.tokens);
  });
}
