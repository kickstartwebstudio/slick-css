import { deriveTheme, parseThemeHeader } from "../assets/theme-derive.mjs";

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

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const NAME_RE = /^[a-z0-9][a-z0-9-]*$/;
const RADII = new Set(["0rem", "0.375rem", "0.5rem", "0.625rem", "0.75rem", "1rem"]);

const $ = (id) => document.getElementById(id);

const els = {
  liveStyle: $("tb-live-style"),
  preset: $("tb-preset"),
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
  const s = hex.trim().toLowerCase();
  if (!HEX_RE.test(s)) return null;
  if (s.length === 4) return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  return s;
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
    };
  } catch {
    return null;
  }
}

let state = readHashState() || { ...PRESETS.harbor, extra: [], mode: "light" };
let lastExportCss = "";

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
  history.replaceState(null, "", "#" + p.toString());
}

function syncModeButtons() {
  document.querySelectorAll("[data-tb-mode]").forEach((btn) => {
    const active = btn.getAttribute("data-tb-mode") === state.mode;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("sc-button-ghost", !active);
  });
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

  const opts = {
    name: state.name,
    primary: state.primary,
    highlight: state.highlight,
    extra: state.extra.length ? state.extra : undefined,
    tint: state.tint,
    ringFollows: state.ringFollows,
    sidebar: state.sidebar,
    radius: state.radius,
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
  // Trigger style recalc / MutationObserver check cleanly
  els.preview.setAttribute("data-sc-theme", "preview");

  lastExportCss = exportRes.css;
  els.cssOutput.textContent = exportRes.css;
  els.downloadBtn.textContent = `Download ${state.name}.css`;

  renderContrast(exportRes.report);
  updateChartColors(previewRes.tokens);
  if (updateHash) writeHash();
}

// Event wiring
els.preset.addEventListener("change", () => {
  const p = PRESETS[els.preset.value];
  if (!p) return;
  state = { ...p, extra: [...p.extra], mode: state.mode };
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
syncControls();
applyState({ updateHash: false });
// Ensure chart picks up initial palette after DOMContentLoaded init
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    const res = deriveTheme({ ...state, name: "preview" });
    updateChartColors(res.tokens);
  });
}
