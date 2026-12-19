(function () {
  "use strict";

  if (!window.SlickCSS) {
    console.error("SlickCSS is required before loading slick-chart.js.");
    return;
  }
  if (!window.Chart) {
    console.error("Chart.js (window.Chart) is required before loading slick-chart.js.");
    window.SlickCSS.chart = function () {
      return null;
    };
    window.SlickCSS.chartPalette = function () {
      return [];
    };
    return;
  }
  if (window.SlickCSS.chart) return;

  var registry = [];
  var observer = null;

  function resolveColor(expr, container) {
    var host = container && document.contains(container) ? container : document.body;
    var probe = document.createElement("div");
    probe.style.color = expr;
    host.appendChild(probe);
    var color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }

  function resolveLength(varName, fallback, container) {
    var host = container && document.contains(container) ? container : document.body;
    var probe = document.createElement("div");
    probe.style.borderRadius = "var(" + varName + ")";
    host.appendChild(probe);
    var px = parseFloat(getComputedStyle(probe).borderTopLeftRadius);
    probe.remove();
    return isNaN(px) ? fallback : px;
  }

  function readTheme(container) {
    var host = container || document.body;
    var palette = [1, 2, 3, 4, 5].map(function (i) {
      return resolveColor("var(--sc-chart-" + i + ")", host);
    });
    return {
      muted: resolveColor("var(--sc-muted-foreground)", host),
      border: resolveColor("var(--sc-border)", host),
      popover: resolveColor("var(--sc-popover)", host),
      popoverFg: resolveColor("var(--sc-popover-foreground)", host),
      card: resolveColor("var(--sc-card)", host),
      radiusMd: resolveLength("--sc-radius-md", 8, host),
      palette: palette,
    };
  }

  function isPlainObject(val) {
    return val !== null && typeof val === "object" && !Array.isArray(val);
  }

  function deepMerge(base, override) {
    var out = Object.assign({}, base);
    if (!isPlainObject(override)) return out;
    Object.keys(override).forEach(function (key) {
      var val = override[key];
      if (isPlainObject(val) && isPlainObject(out[key])) {
        out[key] = deepMerge(out[key], val);
      } else {
        out[key] = val;
      }
    });
    return out;
  }

  function applyThemeToConfig(type, data, userOpts, theme, autoMeta, container) {
    var datasets = (data && data.datasets) || [];
    var isCircular = type === "doughnut" || type === "pie";
    var isCartesian = type === "bar" || type === "line";

    datasets.forEach(function (ds, i) {
      var meta = autoMeta[i] || (autoMeta[i] = {
        bg: ds.backgroundColor === undefined,
        border: ds.borderColor === undefined,
      });
      var color = theme.palette[i % 5];

      if (isCircular) {
        var count = (ds.data && ds.data.length) || 5;
        if (meta.bg) {
          var colors = [];
          for (var j = 0; j < count; j++) colors.push(theme.palette[j % 5]);
          ds.backgroundColor = colors;
        }
        if (meta.border) ds.borderColor = theme.card;
        if (ds.borderWidth === undefined) ds.borderWidth = 2;
      } else if (type === "line") {
        if (meta.border) ds.borderColor = color;
        if (meta.bg) {
          ds.backgroundColor = ds.fill
            ? resolveColor("color-mix(in oklab, " + color + " 15%, transparent)", container)
            : color;
        }
        if (ds.borderWidth === undefined) ds.borderWidth = 2;
        if (ds.tension === undefined) ds.tension = 0.35;
        if (ds.pointRadius === undefined) ds.pointRadius = 0;
        if (ds.pointHoverRadius === undefined) ds.pointHoverRadius = 4;
      } else {
        if (meta.bg) ds.backgroundColor = color;
        if (meta.border) ds.borderColor = color;
        if (type === "bar") {
          if (ds.borderRadius === undefined) ds.borderRadius = 4;
          if (ds.maxBarThickness === undefined) ds.maxBarThickness = 40;
        }
      }
    });

    var defaults = {
      maintainAspectRatio: false,
      responsive: true,
      plugins: {
        legend: {
          display: datasets.length > 1,
          position: "bottom",
          labels: {
            usePointStyle: true,
            boxWidth: 8,
            boxHeight: 8,
            color: theme.muted,
          },
        },
        tooltip: {
          backgroundColor: theme.popover,
          titleColor: theme.popoverFg,
          bodyColor: theme.popoverFg,
          borderColor: theme.border,
          borderWidth: 1,
          padding: 10,
          cornerRadius: theme.radiusMd,
          displayColors: true,
          boxPadding: 4,
        },
      },
    };

    if (isCartesian) {
      defaults.scales = {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: theme.muted },
        },
        y: {
          grid: { display: true, color: theme.border },
          border: { display: false },
          ticks: { color: theme.muted },
        },
      };
    }

    if (type === "doughnut") {
      defaults.cutout = "65%";
    }

    return deepMerge(defaults, userOpts || {});
  }

  function ensureObserver() {
    if (observer) return;
    observer = new MutationObserver(function (mutations) {
      var mutated = [];
      mutations.forEach(function (m) {
        if (m.target && mutated.indexOf(m.target) === -1) {
          mutated.push(m.target);
        }
      });

      registry = registry.filter(function (entry) {
        var ch = entry.chart;
        if (!ch || !ch.canvas || !document.contains(ch.canvas) || !window.Chart.getChart(ch.canvas)) {
          return false;
        }
        var relevant = mutated.some(function (el) {
          return el.contains(ch.canvas);
        });
        if (!relevant) return true;

        var container = ch.canvas.parentElement || document.body;
        var theme = readTheme(container);
        var sig = JSON.stringify(theme);
        if (sig === entry.themeSig) return true;

        entry.themeSig = sig;
        ch.options = applyThemeToConfig(
          entry.type,
          ch.data,
          entry.userOpts,
          theme,
          entry.autoMeta,
          container
        );
        ch.data.datasets.forEach(function (_, idx) {
          var meta = ch.getDatasetMeta(idx);
          if (meta && meta.controller) meta.controller._sharedOptions = undefined;
        });
        ch.update("none");
        return true;
      });
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-sc-theme"],
      subtree: true,
    });
  }

  function createChart(target, config) {
    var canvas =
      typeof target === "string" ? document.querySelector(target) : target;
    if (!canvas) return null;

    var bodyFont = getComputedStyle(document.body).fontFamily;
    if (bodyFont) window.Chart.defaults.font.family = bodyFont;
    window.Chart.defaults.font.size = 12;

    var container = canvas.parentElement || document.body;
    var theme = readTheme(container);
    var cfg = Object.assign({}, config || {});
    var type = cfg.type || "bar";
    var data = cfg.data ? Object.assign({}, cfg.data) : { labels: [], datasets: [] };
    data.datasets = (data.datasets || []).map(function (d) {
      return Object.assign({}, d);
    });
    var userOpts = cfg.options || {};
    var autoMeta = [];

    cfg.type = type;
    cfg.data = data;
    cfg.options = applyThemeToConfig(type, data, userOpts, theme, autoMeta, container);

    var chart = new window.Chart(canvas, cfg);
    registry.push({
      chart: chart,
      type: type,
      userOpts: userOpts,
      autoMeta: autoMeta,
      themeSig: JSON.stringify(theme),
    });
    ensureObserver();
    return chart;
  }

  function initCharts() {
    document.querySelectorAll("canvas[data-sc-chart]").forEach(function (canvas) {
      if (window.Chart.getChart(canvas)) return;
      try {
        var cfg = JSON.parse(canvas.getAttribute("data-sc-chart"));
        createChart(canvas, cfg);
      } catch (err) {
        console.error("Invalid JSON in data-sc-chart:", err);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCharts);
  } else {
    initCharts();
  }

  window.SlickCSS.chart = createChart;
  window.SlickCSS.chartPalette = function (el) {
    return readTheme(el || document.body).palette;
  };
})();
