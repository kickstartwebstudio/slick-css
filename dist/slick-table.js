(function () {
  "use strict";

  if (!window.SlickCSS) {
    console.error("SlickCSS is required before loading slick-table.js.");
    return;
  }
  if (window.SlickCSS.table) return;

  var instances = new WeakMap();

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function createChevron(dir) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", dir === "prev" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6");
    svg.appendChild(path);
    return svg;
  }

  function parseFormattedNumber(raw) {
    var str = String(raw || "").trim();
    if (!str) return { raw: raw, num: NaN, invalid: true };
    var neg =
      /^-/.test(str) ||
      /^\(.*\)$/.test(str) ||
      /-\s*[^\d]*\d/.test(str);
    var s = str.replace(/[^0-9.,]/g, "");
    if (!/\d/.test(s)) return { raw: raw, num: NaN, invalid: true };

    var hasDot = s.indexOf(".") !== -1;
    var hasComma = s.indexOf(",") !== -1;
    if (hasDot && hasComma) {
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
        s = s.replace(/\./g, "").replace(",", ".");
      } else {
        s = s.replace(/,/g, "");
      }
    } else if (hasDot || hasComma) {
      var sep = hasDot ? "." : ",";
      var parts = s.split(sep);
      if (
        parts.length > 2 ||
        (parts.length === 2 && parts[1].length === 3 && parts[0] !== "0")
      ) {
        s = parts.join("");
      } else if (sep === ",") {
        s = s.replace(",", ".");
      }
    }

    var n = parseFloat(s);
    if (isNaN(n)) return { raw: raw, num: NaN, invalid: true };
    return { raw: raw, num: neg ? -n : n, invalid: false };
  }

  function parseCellValue(row, colIndex, type) {
    var cell = row.cells[colIndex];
    if (!cell) return { raw: "", num: NaN, invalid: true };
    var hasSortAttr = cell.hasAttribute("data-sort-value");
    var raw = hasSortAttr
      ? cell.getAttribute("data-sort-value")
      : cell.textContent.trim();
    if (type === "number") {
      if (hasSortAttr) {
        var trimmed = String(raw).trim();
        if (!trimmed) return { raw: raw, num: NaN, invalid: true };
        var n = Number(trimmed);
        return { raw: raw, num: n, invalid: isNaN(n) };
      }
      return parseFormattedNumber(raw);
    }
    if (type === "date") {
      var t = Date.parse(raw);
      return { raw: raw, num: t, invalid: isNaN(t) };
    }
    return { raw: String(raw), num: NaN, invalid: false };
  }

  function buildPageNumbers(current, total) {
    if (total <= 7) {
      var all = [];
      for (var i = 1; i <= total; i++) all.push(i);
      return all;
    }
    var set = {};
    set[1] = true;
    set[total] = true;
    for (var p = Math.max(1, current - 1); p <= Math.min(total, current + 1); p++) {
      set[p] = true;
    }
    var sorted = Object.keys(set)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      });
    var result = [];
    for (var j = 0; j < sorted.length; j++) {
      if (j > 0 && sorted[j] - sorted[j - 1] > 1) result.push("ellipsis");
      result.push(sorted[j]);
    }
    return result;
  }

  function createTableController(root) {
    var tbody = root.querySelector("tbody");
    var emptyRow = tbody ? tbody.querySelector("tr.sc-datatable-empty") : null;
    var pageSize = parseInt(root.getAttribute("data-sc-page-size"), 10) || 10;

    var state = {
      originalRows: [],
      filter: "",
      sort: null, // { index, type, direction }
      page: 1,
      selected: new Set(),
      filterTimer: null,
    };

    function readRows() {
      if (!tbody) {
        state.originalRows = [];
        return;
      }
      state.originalRows = Array.prototype.slice
        .call(tbody.rows)
        .filter(function (row) {
          return !row.classList.contains("sc-datatable-empty");
        });
      // Drop removed rows from selection
      state.selected.forEach(function (row) {
        if (state.originalRows.indexOf(row) === -1) state.selected.delete(row);
      });
    }

    function syncRowSelectionUI(row, checked) {
      var cb = row.querySelector("input[data-sc-table-select]");
      if (cb) cb.checked = checked;
      if (checked) {
        row.setAttribute("aria-selected", "true");
      } else {
        row.removeAttribute("aria-selected");
      }
    }

    function render() {
      if (!tbody) return;
      var query = normalizeText(state.filter.trim());

      // Filter
      var filtered = [];
      var filteredSet = new Set();
      state.originalRows.forEach(function (row) {
        var match = !query || normalizeText(row.textContent).indexOf(query) !== -1;
        if (match) {
          filtered.push(row);
          filteredSet.add(row);
        }
      });

      // Deselect rows removed by filter
      state.selected.forEach(function (row) {
        if (!filteredSet.has(row)) {
          state.selected.delete(row);
          syncRowSelectionUI(row, false);
        }
      });

      // Sort
      var ordered = state.originalRows.slice();
      if (state.sort && state.sort.direction !== "none") {
        var col = state.sort.index;
        var type = state.sort.type;
        var dir = state.sort.direction === "ascending" ? 1 : -1;
        var indexed = ordered.map(function (row, idx) {
          return { row: row, idx: idx, val: parseCellValue(row, col, type) };
        });
        indexed.sort(function (a, b) {
          if (type === "number" || type === "date") {
            if (a.val.invalid && b.val.invalid) return a.idx - b.idx;
            if (a.val.invalid) return 1;
            if (b.val.invalid) return -1;
            if (a.val.num !== b.val.num) return (a.val.num - b.val.num) * dir;
            return a.idx - b.idx;
          }
          var cmp = a.val.raw.localeCompare(b.val.raw, undefined, {
            numeric: true,
            sensitivity: "base",
          });
          return cmp !== 0 ? cmp * dir : a.idx - b.idx;
        });
        ordered = indexed.map(function (item) {
          return item.row;
        });
      }

      // Re-order DOM rows
      var frag = document.createDocumentFragment();
      ordered.forEach(function (row) {
        frag.appendChild(row);
      });
      if (emptyRow) frag.appendChild(emptyRow);
      tbody.appendChild(frag);

      var orderedFiltered = ordered.filter(function (row) {
        return filteredSet.has(row);
      });

      // Pagination
      var total = orderedFiltered.length;
      var pages = total > 0 ? Math.ceil(total / pageSize) : 0;
      if (pages === 0) {
        state.page = 1;
      } else if (state.page > pages) {
        state.page = pages;
      } else if (state.page < 1) {
        state.page = 1;
      }

      var start = (state.page - 1) * pageSize;
      var end = start + pageSize;
      var visible = orderedFiltered.slice(start, end);
      var visibleSet = new Set(visible);

      ordered.forEach(function (row) {
        row.hidden = !visibleSet.has(row);
      });
      if (emptyRow) {
        emptyRow.hidden = total > 0;
      }

      // Sync header select-all checkbox
      var selectAll = root.querySelector("input[data-sc-table-select-all]");
      if (selectAll) {
        var visibleSelected = visible.filter(function (r) {
          return state.selected.has(r);
        }).length;
        selectAll.checked = visible.length > 0 && visibleSelected === visible.length;
        selectAll.indeterminate = visibleSelected > 0 && visibleSelected < visible.length;
      }

      // Sync count
      var countEl = root.querySelector("[data-sc-table-count]");
      if (countEl) {
        countEl.textContent =
          state.selected.size + " of " + total + " row(s) selected.";
      }

      // Render pagination nav
      var nav = root.querySelector("[data-sc-table-pages]");
      if (nav) {
        nav.textContent = "";
        if (pages > 1) {
          var ul = document.createElement("ul");
          ul.className = "sc-pagination-list";

          // Previous
          var prevLi = document.createElement("li");
          var prevBtn = document.createElement("button");
          prevBtn.type = "button";
          prevBtn.className = "sc-pagination-link";
          prevBtn.setAttribute("data-sc-page", String(state.page - 1));
          prevBtn.appendChild(createChevron("prev"));
          prevBtn.appendChild(document.createTextNode("Previous"));
          if (state.page <= 1) {
            prevBtn.disabled = true;
            prevBtn.setAttribute("aria-disabled", "true");
          }
          prevLi.appendChild(prevBtn);
          ul.appendChild(prevLi);

          // Numbers
          buildPageNumbers(state.page, pages).forEach(function (item) {
            var li = document.createElement("li");
            if (item === "ellipsis") {
              var span = document.createElement("span");
              span.className = "sc-pagination-ellipsis";
              span.textContent = "\u2026";
              li.appendChild(span);
            } else {
              var btn = document.createElement("button");
              btn.type = "button";
              btn.className = "sc-pagination-link";
              btn.setAttribute("data-sc-page", String(item));
              btn.textContent = String(item);
              if (item === state.page) btn.setAttribute("aria-current", "page");
              li.appendChild(btn);
            }
            ul.appendChild(li);
          });

          // Next
          var nextLi = document.createElement("li");
          var nextBtn = document.createElement("button");
          nextBtn.type = "button";
          nextBtn.className = "sc-pagination-link";
          nextBtn.setAttribute("data-sc-page", String(state.page + 1));
          nextBtn.appendChild(document.createTextNode("Next"));
          nextBtn.appendChild(createChevron("next"));
          if (state.page >= pages) {
            nextBtn.disabled = true;
            nextBtn.setAttribute("aria-disabled", "true");
          }
          nextLi.appendChild(nextBtn);
          ul.appendChild(nextLi);

          nav.appendChild(ul);
        }
      }

      // Dispatch change event
      root.dispatchEvent(
        new CustomEvent("sc-table-change", {
          bubbles: true,
          detail: {
            page: state.page,
            pages: pages,
            filter: state.filter,
            sort: state.sort
              ? { index: state.sort.index, direction: state.sort.direction }
              : null,
            selected: Array.from(state.selected),
            visible: visible,
          },
        })
      );
    }

    function handleSortClick(btn) {
      var th = btn.closest("th");
      if (!th) return;
      var colIndex = th.cellIndex;
      var type = btn.getAttribute("data-sc-sort") || "text";
      var nextDir = "ascending";
      if (state.sort && state.sort.index === colIndex) {
        if (state.sort.direction === "ascending") nextDir = "descending";
        else if (state.sort.direction === "descending") nextDir = "none";
      }

      root.querySelectorAll("thead th[aria-sort]").forEach(function (h) {
        h.setAttribute("aria-sort", "none");
      });

      if (nextDir === "none") {
        state.sort = null;
        th.setAttribute("aria-sort", "none");
      } else {
        state.sort = { index: colIndex, type: type, direction: nextDir };
        th.setAttribute("aria-sort", nextDir);
      }
      render();
    }

    function handleFilterInput(val) {
      if (state.filterTimer) clearTimeout(state.filterTimer);
      state.filterTimer = setTimeout(function () {
        state.filter = val;
        state.page = 1;
        render();
      }, 100);
    }

    function handleRowSelect(cb) {
      var row = cb.closest("tr");
      if (!row) return;
      if (cb.checked) {
        state.selected.add(row);
      } else {
        state.selected.delete(row);
      }
      syncRowSelectionUI(row, cb.checked);
      render();
    }

    function handleSelectAll(cb) {
      var visible = state.originalRows.filter(function (row) {
        return !row.hidden;
      });
      visible.forEach(function (row) {
        if (cb.checked) {
          state.selected.add(row);
        } else {
          state.selected.delete(row);
        }
        syncRowSelectionUI(row, cb.checked);
      });
      render();
    }

    function setPage(n) {
      state.page = Number(n) || 1;
      render();
    }

    function clearSelection() {
      state.selected.forEach(function (row) {
        syncRowSelectionUI(row, false);
      });
      state.selected.clear();
      render();
    }

    function refresh() {
      readRows();
      render();
    }

    function getSelected() {
      return Array.from(state.selected);
    }

    var api = {
      refresh: refresh,
      getSelected: getSelected,
      clearSelection: clearSelection,
      setPage: setPage,
      _handleSortClick: handleSortClick,
      _handleFilterInput: handleFilterInput,
      _handleRowSelect: handleRowSelect,
      _handleSelectAll: handleSelectAll,
    };

    instances.set(root, api);
    readRows();
    render();
    return api;
  }

  function getOrCreate(rootOrSelector) {
    var root =
      typeof rootOrSelector === "string"
        ? document.querySelector(rootOrSelector)
        : rootOrSelector;
    if (!root) return null;
    return instances.get(root) || createTableController(root);
  }

  document.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || target.nodeType !== 1) return;

    var sortBtn = target.closest("[data-sc-sort]");
    if (sortBtn) {
      var sortRoot = sortBtn.closest("[data-sc-table]");
      if (sortRoot) {
        getOrCreate(sortRoot)._handleSortClick(sortBtn);
        return;
      }
    }

    var pageBtn = target.closest("[data-sc-table-pages] [data-sc-page]");
    if (pageBtn && !pageBtn.disabled) {
      var pageRoot = pageBtn.closest("[data-sc-table]");
      if (pageRoot) {
        getOrCreate(pageRoot).setPage(pageBtn.getAttribute("data-sc-page"));
        return;
      }
    }
  });

  document.addEventListener("input", function (e) {
    var target = e.target;
    if (!target || !target.matches || !target.matches("input[data-sc-table-filter]")) return;
    var root = target.closest("[data-sc-table]");
    if (root) getOrCreate(root)._handleFilterInput(target.value);
  });

  document.addEventListener("change", function (e) {
    var target = e.target;
    if (!target || !target.matches) return;
    if (target.matches("input[data-sc-table-select]")) {
      var root = target.closest("[data-sc-table]");
      if (root) getOrCreate(root)._handleRowSelect(target);
      return;
    }
    if (target.matches("input[data-sc-table-select-all]")) {
      var rootAll = target.closest("[data-sc-table]");
      if (rootAll) getOrCreate(rootAll)._handleSelectAll(target);
    }
  });

  function initAll() {
    document.querySelectorAll("[data-sc-table]").forEach(function (root) {
      if (!instances.has(root)) createTableController(root);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }

  window.SlickCSS.table = function (rootOrSelector) {
    var ctrl = getOrCreate(rootOrSelector);
    if (!ctrl) return null;
    return {
      refresh: ctrl.refresh,
      getSelected: ctrl.getSelected,
      clearSelection: ctrl.clearSelection,
      setPage: ctrl.setPage,
    };
  };
})();
