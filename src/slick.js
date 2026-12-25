(function () {
  "use strict";

  if (window.SlickCSS) return;

  var wideQuery = window.matchMedia("(min-width: 960px)");
  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var dialogOpeners = new WeakMap();
  var sidebarOpeners = new WeakMap();
  var listboxInitial = new WeakMap();
  var listboxTypeahead = new WeakMap();
  var dialogPress = { dialog: null, outside: false };
  var uidCounter = 0;

  function nextId(prefix) {
    uidCounter += 1;
    return "sc-" + prefix + "-" + uidCounter;
  }

  function isDisabled(el) {
    return el.disabled || el.getAttribute("aria-disabled") === "true";
  }

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function syncScrollLock() {
    var openDialog = document.querySelector("dialog.sc-dialog[open]");
    var narrowOpenSidebar =
      !wideQuery.matches && document.querySelector('.sc-app[data-sidebar="open"]');
    document.documentElement.classList.toggle(
      "sc-scroll-locked",
      Boolean(openDialog || narrowOpenSidebar)
    );
  }

  /* ---- Floating menu positioning (F1) ---- */

  function positionFloatingMenu(root, anchor, menu, opts) {
    if (!anchor || !menu) return;
    var pad = 8;
    var gap = 4;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var rect = anchor.getBoundingClientRect();

    if (opts.matchWidth) {
      menu.style.minWidth = Math.min(rect.width, vw - pad * 2) + "px";
    } else {
      menu.style.minWidth = "";
    }

    var menuW = Math.min(menu.offsetWidth || rect.width, vw - pad * 2);
    var menuH = menu.offsetHeight || 0;
    var spaceBelow = vh - rect.bottom - gap - pad;
    var spaceAbove = rect.top - gap - pad;
    var placeTop = opts.preferTop
      ? !(spaceAbove < menuH && spaceBelow > spaceAbove)
      : spaceBelow < menuH && spaceAbove > spaceBelow;

    var top;
    if (placeTop) {
      top = Math.max(pad, rect.top - gap - menuH);
      root.setAttribute("data-side", "top");
    } else {
      top = Math.max(pad, Math.min(rect.bottom + gap, vh - pad - menuH));
      root.removeAttribute("data-side");
    }

    var left = opts.alignEnd ? rect.right - menuW : rect.left;
    left = Math.max(pad, Math.min(left, vw - pad - menuW));

    menu.style.top = Math.round(top) + "px";
    menu.style.left = Math.round(left) + "px";
  }

  function clearFloatingMenu(menu) {
    if (!menu) return;
    menu.style.top = "";
    menu.style.left = "";
    menu.style.minWidth = "";
  }

  /* ---- 4.1 Tabs ---- */

  function getTabs(root) {
    return Array.prototype.slice
      .call(root.querySelectorAll('[role="tab"]'))
      .filter(function (tab) {
        return tab.closest("[data-sc-tabs]") === root;
      });
  }

  function selectTab(root, tab, moveFocus) {
    if (!root || !tab || isDisabled(tab)) return;
    var tabs = getTabs(root);
    var targetId = tab.getAttribute("aria-controls");
    tabs.forEach(function (t) {
      var active = t === tab;
      t.setAttribute("aria-selected", active ? "true" : "false");
      t.setAttribute("tabindex", active ? "0" : "-1");
    });
    var panels = Array.prototype.slice
      .call(root.querySelectorAll('[role="tabpanel"]'))
      .filter(function (p) {
        return p.closest("[data-sc-tabs]") === root;
      });
    panels.forEach(function (panel) {
      if (panel.id && panel.id === targetId) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    });
    if (moveFocus) tab.focus();
  }

  function initTabs() {
    document.querySelectorAll("[data-sc-tabs]").forEach(function (root) {
      var tabs = getTabs(root);
      if (!tabs.length) return;
      var selected =
        tabs.find(function (t) {
          return t.getAttribute("aria-selected") === "true" && !isDisabled(t);
        }) ||
        tabs.find(function (t) {
          return !isDisabled(t);
        }) ||
        tabs[0];
      selectTab(root, selected, false);
    });
  }

  /* ---- 4.2 Dropdown ---- */

  function getMenuItems(root) {
    var menu = root.querySelector(".sc-dropdown-menu");
    if (!menu) return [];
    return Array.prototype.slice
      .call(menu.querySelectorAll('[role="menuitem"]'))
      .filter(function (item) {
        return !isDisabled(item);
      });
  }

  function closeDropdown(root, restoreFocus) {
    if (!root) return;
    root.setAttribute("data-state", "closed");
    root.removeAttribute("data-side");
    clearFloatingMenu(root.querySelector(".sc-dropdown-menu"));
    var toggle = root.querySelector("[data-sc-dropdown-toggle]");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      if (restoreFocus) toggle.focus();
    }
  }

  function closeAllDropdowns(except) {
    document.querySelectorAll('[data-sc-dropdown][data-state="open"]').forEach(function (root) {
      if (root !== except) closeDropdown(root, false);
    });
  }

  function openDropdown(root, focusMode) {
    if (!root) return;
    closeAllDropdowns(root);
    closeAllListboxes(null);
    closeAllPopovers(null);
    var toggle = root.querySelector("[data-sc-dropdown-toggle]");
    var menu = root.querySelector(".sc-dropdown-menu");
    positionFloatingMenu(root, toggle, menu, {
      preferTop: root.classList.contains("sc-dropdown-top"),
      alignEnd: root.classList.contains("sc-dropdown-end"),
      matchWidth: false,
    });
    root.setAttribute("data-state", "open");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    if (focusMode) {
      var items = getMenuItems(root);
      if (items.length) {
        (focusMode === "last" ? items[items.length - 1] : items[0]).focus();
      }
    }
  }

  function initDropdowns() {
    document.querySelectorAll("[data-sc-dropdown]").forEach(function (root) {
      if (!root.hasAttribute("data-state")) {
        root.setAttribute("data-state", "closed");
      }
      var toggle = root.querySelector("[data-sc-dropdown-toggle]");
      if (toggle && !toggle.hasAttribute("aria-expanded")) {
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- Popover ---- */

  function closePopover(root, restoreFocus) {
    if (!root) return;
    root.setAttribute("data-state", "closed");
    root.removeAttribute("data-side");
    clearFloatingMenu(root.querySelector(".sc-popover-content"));
    var toggle = root.querySelector("[data-sc-popover-toggle]");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      if (restoreFocus) toggle.focus();
    }
  }

  function closeAllPopovers(except) {
    document.querySelectorAll('[data-sc-popover][data-state="open"]').forEach(function (root) {
      if (root !== except) closePopover(root, false);
    });
  }

  function openPopover(root) {
    if (!root) return;
    closeAllPopovers(root);
    closeAllDropdowns(null);
    closeAllListboxes(null);
    var toggle = root.querySelector("[data-sc-popover-toggle]");
    var content = root.querySelector(".sc-popover-content");
    positionFloatingMenu(root, toggle, content, {
      preferTop: false,
      alignEnd: false,
      matchWidth: false,
    });
    root.setAttribute("data-state", "open");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
  }

  function initPopovers() {
    document.querySelectorAll("[data-sc-popover]").forEach(function (root) {
      if (!root.hasAttribute("data-state")) {
        root.setAttribute("data-state", "closed");
      }
      var toggle = root.querySelector("[data-sc-popover-toggle]");
      if (toggle && !toggle.hasAttribute("aria-expanded")) {
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- Select & Combobox (Listbox) ---- */

  function isCombobox(root) {
    return root && root.hasAttribute("data-sc-combobox");
  }

  function getListboxParts(root) {
    return {
      trigger: root.querySelector(".sc-listbox-trigger"),
      valueEl: root.querySelector(".sc-listbox-value"),
      input: root.querySelector('input[type="hidden"]'),
      proxy: root.querySelector(".sc-listbox-proxy"),
      menu: root.querySelector(".sc-listbox-menu"),
      search: root.querySelector(".sc-listbox-search"),
      empty: root.querySelector(".sc-listbox-empty"),
    };
  }

  function getAllOptions(root) {
    return Array.prototype.slice.call(root.querySelectorAll('[role="option"]'));
  }

  function getEnabledVisibleOptions(root) {
    return getAllOptions(root).filter(function (opt) {
      return !opt.hidden && !isDisabled(opt);
    });
  }

  function setActiveOption(root, opt) {
    var parts = getListboxParts(root);
    getAllOptions(root).forEach(function (o) {
      if (o === opt) {
        o.setAttribute("data-active", "");
      } else {
        o.removeAttribute("data-active");
      }
    });
    var activeHost = isCombobox(root) && parts.search ? parts.search : parts.menu;
    if (activeHost) {
      if (opt && opt.id) {
        activeHost.setAttribute("aria-activedescendant", opt.id);
      } else {
        activeHost.removeAttribute("aria-activedescendant");
      }
    }
    if (opt && parts.menu) {
      var m = parts.menu;
      if (opt.offsetTop < m.scrollTop) {
        m.scrollTop = opt.offsetTop;
      } else if (opt.offsetTop + opt.offsetHeight > m.scrollTop + m.clientHeight) {
        m.scrollTop = opt.offsetTop + opt.offsetHeight - m.clientHeight;
      }
    }
  }

  function applyListboxValue(root, value, dispatchChange) {
    var parts = getListboxParts(root);
    var opts = getAllOptions(root);
    var strVal = value == null ? "" : String(value);
    var matched = strVal
      ? opts.find(function (o) {
          return o.getAttribute("data-value") === strVal;
        })
      : null;

    opts.forEach(function (o) {
      o.setAttribute("aria-selected", o === matched ? "true" : "false");
    });

    var resolvedVal = matched ? strVal : "";
    if (parts.input) {
      parts.input.value = resolvedVal;
    }
    if (parts.proxy) {
      parts.proxy.value = resolvedVal;
    }

    if (parts.valueEl) {
      if (matched) {
        parts.valueEl.textContent = matched.textContent.trim();
        parts.valueEl.removeAttribute("data-empty");
      } else {
        var placeholder = parts.valueEl.getAttribute("data-placeholder") || "";
        parts.valueEl.textContent = placeholder;
        parts.valueEl.setAttribute("data-empty", "");
      }
    }

    if (resolvedVal && parts.trigger) {
      parts.trigger.removeAttribute("aria-invalid");
    }

    if (dispatchChange && parts.input) {
      parts.input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function filterCombobox(root, query) {
    var parts = getListboxParts(root);
    var norm = normalizeText(query.trim());
    var opts = getAllOptions(root);
    var visibleCount = 0;

    opts.forEach(function (opt) {
      var match = !norm || normalizeText(opt.textContent).indexOf(norm) !== -1;
      opt.hidden = !match;
      if (match) visibleCount += 1;
    });

    root.querySelectorAll(".sc-listbox-group").forEach(function (group) {
      var hasVisible = Boolean(group.querySelector('[role="option"]:not([hidden])'));
      group.hidden = !hasVisible;
    });

    if (parts.empty) {
      parts.empty.hidden = visibleCount > 0;
    }

    var enabled = getEnabledVisibleOptions(root);
    setActiveOption(root, enabled[0] || null);
  }

  function closeListbox(root, restoreFocus) {
    if (!root) return;
    var parts = getListboxParts(root);
    root.setAttribute("data-state", "closed");
    root.removeAttribute("data-side");
    clearFloatingMenu(parts.menu);
    if (parts.trigger) {
      parts.trigger.setAttribute("aria-expanded", "false");
    }
    if (parts.search) {
      parts.search.setAttribute("aria-expanded", "false");
    }
    setActiveOption(root, null);
    if (restoreFocus && parts.trigger) {
      parts.trigger.focus();
    }
  }

  function closeAllListboxes(except) {
    document
      .querySelectorAll('[data-sc-select][data-state="open"], [data-sc-combobox][data-state="open"]')
      .forEach(function (root) {
        if (root !== except) closeListbox(root, false);
      });
  }

  function openListbox(root) {
    if (!root) return;
    var parts = getListboxParts(root);
    if (!parts.trigger || !parts.menu || isDisabled(parts.trigger)) return;

    closeAllListboxes(root);
    closeAllDropdowns(null);
    closeAllPopovers(null);

    if (isCombobox(root) && parts.search) {
      parts.search.value = "";
      filterCombobox(root, "");
    }

    positionFloatingMenu(root, parts.trigger, parts.menu, {
      preferTop: false,
      alignEnd: false,
      matchWidth: true,
    });

    root.setAttribute("data-state", "open");
    parts.trigger.setAttribute("aria-expanded", "true");

    var enabled = getEnabledVisibleOptions(root);
    var selected = enabled.find(function (o) {
      return o.getAttribute("aria-selected") === "true";
    });
    setActiveOption(root, selected || enabled[0] || null);

    if (isCombobox(root) && parts.search) {
      parts.search.setAttribute("aria-expanded", "true");
      parts.search.focus({ preventScroll: true });
    } else {
      parts.menu.focus({ preventScroll: true });
    }
  }

  function selectListboxOption(root, opt) {
    if (!root || !opt || isDisabled(opt)) return;
    applyListboxValue(root, opt.getAttribute("data-value") || "", true);
    closeListbox(root, true);
  }

  function initListbox(root) {
    var parts = getListboxParts(root);
    if (!parts.trigger || !parts.menu) return;

    if (!parts.menu.id) parts.menu.id = nextId("listbox");
    parts.menu.setAttribute("tabindex", "-1");
    parts.trigger.setAttribute("aria-haspopup", "listbox");
    parts.trigger.setAttribute("aria-expanded", "false");
    parts.trigger.setAttribute("aria-controls", parts.menu.id);
    if (!root.hasAttribute("data-state")) {
      root.setAttribute("data-state", "closed");
    }

    if (isCombobox(root) && parts.search) {
      parts.search.setAttribute("role", "combobox");
      parts.search.setAttribute("aria-controls", parts.menu.id);
      parts.search.setAttribute("aria-expanded", "false");
    }

    var disabled = Boolean(
      parts.trigger.disabled || (parts.input && parts.input.disabled)
    );
    if (disabled) {
      parts.trigger.disabled = true;
      if (parts.input) parts.input.disabled = true;
    }

    if (parts.input && parts.input.hasAttribute("required") && !parts.proxy) {
      var proxy = document.createElement("input");
      proxy.type = "text";
      proxy.className = "sc-listbox-proxy";
      proxy.tabIndex = -1;
      proxy.setAttribute("aria-hidden", "true");
      proxy.required = true;
      proxy.disabled = disabled;
      root.appendChild(proxy);
    } else if (parts.proxy) {
      parts.proxy.disabled = disabled;
    }

    var opts = getAllOptions(root);
    opts.forEach(function (opt) {
      if (!opt.id) opt.id = nextId("opt");
    });

    var initialVal = "";
    if (parts.input && parts.input.value) {
      initialVal = parts.input.value;
    } else {
      var preselected = opts.find(function (o) {
        return o.getAttribute("aria-selected") === "true";
      });
      if (preselected) initialVal = preselected.getAttribute("data-value") || "";
    }

    listboxInitial.set(root, initialVal);
    applyListboxValue(root, initialVal, false);
  }

  function initListboxes() {
    document
      .querySelectorAll("[data-sc-select], [data-sc-combobox]")
      .forEach(initListbox);
  }

  function setValue(rootOrSelector, value) {
    var root =
      typeof rootOrSelector === "string"
        ? document.querySelector(rootOrSelector)
        : rootOrSelector;
    if (!root) return;
    if (!listboxInitial.has(root)) initListbox(root);
    applyListboxValue(root, value, true);
  }

  /* ---- 4.3 Dialog ---- */

  function resolveDialog(idOrEl) {
    if (!idOrEl) return null;
    if (typeof idOrEl === "string") {
      return idOrEl.charAt(0) === "#"
        ? document.querySelector(idOrEl)
        : document.getElementById(idOrEl);
    }
    return idOrEl;
  }

  function openDialog(idOrEl, openerEl) {
    var dialog = resolveDialog(idOrEl);
    if (!dialog || dialog.tagName !== "DIALOG" || dialog.open) return;
    var active =
      openerEl ||
      (document.activeElement && document.activeElement !== document.body
        ? document.activeElement
        : null);
    if (active) {
      dialogOpeners.set(dialog, active);
    }
    dialog.showModal();
    syncScrollLock();
  }

  function closeDialog(idOrEl) {
    var dialog = resolveDialog(idOrEl);
    if (!dialog || dialog.tagName !== "DIALOG" || !dialog.open) return;
    dialog.close();
  }

  document.addEventListener(
    "close",
    function (e) {
      var dialog = e.target;
      if (!dialog || dialog.tagName !== "DIALOG" || !dialog.classList.contains("sc-dialog")) return;
      syncScrollLock();
      var opener = dialogOpeners.get(dialog);
      dialogOpeners.delete(dialog);
      if (opener && typeof opener.focus === "function" && document.contains(opener)) {
        opener.focus();
      }
    },
    true
  );

  /* ---- 4.4 Toast ---- */

  function getToaster() {
    var toaster = document.querySelector(".sc-toaster");
    if (!toaster) {
      toaster = document.createElement("div");
      toaster.className = "sc-toaster";
      toaster.setAttribute("role", "region");
      toaster.setAttribute("aria-label", "Notifications");
      document.body.appendChild(toaster);
    }
    return toaster;
  }

  function createCloseIcon() {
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
    path.setAttribute("d", "M18 6L6 18M6 6l12 12");
    svg.appendChild(path);
    return svg;
  }

  function removeToast(el) {
    if (!el || !el.parentNode || el.dataset.scRemoving) return;
    el.dataset.scRemoving = "1";
    if (reducedMotionQuery.matches) {
      el.remove();
      return;
    }
    el.classList.add("sc-toast-leaving");
    var done = false;
    function cleanup() {
      if (done) return;
      done = true;
      el.remove();
    }
    el.addEventListener("transitionend", cleanup, { once: true });
    setTimeout(cleanup, 300);
  }

  function toast(opts) {
    var options = opts || {};
    var title = options.title != null ? String(options.title) : "";
    var description = options.description != null ? String(options.description) : "";
    var variant = options.variant === "destructive" ? "destructive" : "default";
    var duration = options.duration === undefined ? 4000 : Number(options.duration);

    var toaster = getToaster();
    var active = Array.prototype.slice
      .call(toaster.children)
      .filter(function (c) {
        return !c.dataset.scRemoving;
      });
    while (active.length >= 3) {
      var oldest = active.shift();
      if (oldest) oldest.remove();
    }

    var el = document.createElement("div");
    el.className = variant === "destructive" ? "sc-toast sc-toast-destructive" : "sc-toast";
    el.setAttribute("role", variant === "destructive" ? "alert" : "status");
    el.setAttribute("aria-live", variant === "destructive" ? "assertive" : "polite");

    var titleEl = document.createElement("div");
    titleEl.className = "sc-toast-title";
    titleEl.textContent = title;
    el.appendChild(titleEl);

    if (description) {
      var descEl = document.createElement("div");
      descEl.className = "sc-toast-description";
      descEl.textContent = description;
      el.appendChild(descEl);
    }

    var closeBtn = document.createElement("button");
    closeBtn.className = "sc-toast-close";
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.appendChild(createCloseIcon());
    el.appendChild(closeBtn);

    var remaining = duration;
    var timerId = null;
    var startedAt = 0;

    function startTimer() {
      if (duration <= 0 || remaining <= 0 || el.dataset.scRemoving) return;
      startedAt = Date.now();
      timerId = setTimeout(function () {
        removeToast(el);
      }, remaining);
    }

    function pauseTimer() {
      if (!timerId) return;
      clearTimeout(timerId);
      timerId = null;
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
    }

    closeBtn.addEventListener("click", function () {
      if (timerId) clearTimeout(timerId);
      removeToast(el);
    });

    if (duration > 0) {
      el.addEventListener("mouseenter", pauseTimer);
      el.addEventListener("mouseleave", startTimer);
      el.addEventListener("focusin", pauseTimer);
      el.addEventListener("focusout", function (e) {
        if (!el.contains(e.relatedTarget)) startTimer();
      });
      startTimer();
    }

    toaster.appendChild(el);
    return el;
  }

  /* ---- 4.5 Sidebar ---- */

  /* ---- 4.6 Navigation Menu ---- */

  var navHoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  var navCloseTimers = new WeakMap();
  var navHoverOpenedAt = new WeakMap();

  function cancelNavClose(item) {
    var t = navCloseTimers.get(item);
    if (t) {
      clearTimeout(t);
      navCloseTimers.delete(item);
    }
  }

  function closeNavmenu(item, restoreFocus) {
    if (!item) return;
    cancelNavClose(item);
    item.removeAttribute("data-state");
    var toggle = item.querySelector("[data-sc-navmenu-toggle]");
    var panel = item.querySelector(".sc-navmenu-panel");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    clearFloatingMenu(panel);
    if (restoreFocus && toggle) toggle.focus();
  }

  function closeAllNavmenus(except) {
    document.querySelectorAll('[data-sc-navmenu-item][data-state="open"]').forEach(function (item) {
      if (item !== except) closeNavmenu(item, false);
    });
  }

  function openNavmenu(item, focusFirst) {
    if (!item) return;
    var toggle = item.querySelector("[data-sc-navmenu-toggle]");
    var panel = item.querySelector(".sc-navmenu-panel");
    if (!toggle || !panel) return;
    cancelNavClose(item);
    closeAllNavmenus(item);
    item.setAttribute("data-state", "open");
    toggle.setAttribute("aria-expanded", "true");
    positionFloatingMenu(item, toggle, panel, { alignEnd: false, matchWidth: false });
    if (focusFirst) {
      var first = panel.querySelector("a[href], button:not([disabled])");
      if (first) first.focus();
    }
  }

  function setSidebarState(app, open, opener) {
    if (!app) return;
    app.setAttribute("data-sidebar", open ? "open" : "closed");
    var sidebar = app.querySelector(".sc-sidebar");
    if (sidebar) {
      if (open) {
        sidebar.removeAttribute("inert");
      } else {
        sidebar.setAttribute("inert", "");
      }
    }
    var toggles = document.querySelectorAll('[data-sc-sidebar-toggle], [aria-controls="sidebar"]');
    toggles.forEach(function (t) {
      if (t.tagName === "BUTTON" || t.hasAttribute("aria-expanded")) {
        t.setAttribute("aria-expanded", open ? "true" : "false");
      }
    });
    syncScrollLock();

    if (!wideQuery.matches) {
      if (open) {
        if (opener && opener.tagName === "BUTTON") {
          sidebarOpeners.set(app, opener);
        }
        if (sidebar) {
          var firstLink = sidebar.querySelector("a[href], button, summary");
          if (firstLink) firstLink.focus();
        }
      } else {
        var saved = sidebarOpeners.get(app);
        sidebarOpeners.delete(app);
        if (saved && document.contains(saved)) {
          saved.focus();
        }
      }
    }
  }

  function initSidebars() {
    document.querySelectorAll(".sc-app").forEach(function (app) {
      setSidebarState(app, wideQuery.matches, null);
    });
  }

  if (wideQuery.addEventListener) {
    wideQuery.addEventListener("change", initSidebars);
  } else if (wideQuery.addListener) {
    wideQuery.addListener(initSidebars);
  }

  /* ---- Global event delegation ---- */

  var lastViewport = { w: window.innerWidth, h: window.innerHeight };
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastViewport.w && window.innerHeight === lastViewport.h) return;
    lastViewport.w = window.innerWidth;
    lastViewport.h = window.innerHeight;
    closeAllDropdowns(null);
    closeAllListboxes(null);
    closeAllPopovers(null);
    closeAllNavmenus(null);
  });

  window.addEventListener(
    "scroll",
    function (e) {
      var target = e.target;
      document
        .querySelectorAll(
          '[data-sc-dropdown][data-state="open"], [data-sc-select][data-state="open"], [data-sc-combobox][data-state="open"], [data-sc-popover][data-state="open"], [data-sc-navmenu-item][data-state="open"]'
        )
        .forEach(function (root) {
          var menu = root.querySelector(".sc-dropdown-menu, .sc-listbox-menu, .sc-popover-content, .sc-navmenu-panel");
          if (menu && target && (target === menu || menu.contains(target))) return;
          if (root.hasAttribute("data-sc-dropdown")) {
            closeDropdown(root, false);
          } else if (root.hasAttribute("data-sc-popover")) {
            closePopover(root, false);
          } else if (root.hasAttribute("data-sc-navmenu-item")) {
            closeNavmenu(root, false);
          } else {
            closeListbox(root, false);
          }
        });
    },
    true
  );

  document.addEventListener(
    "cancel",
    function (e) {
      var d = e.target;
      if (d && d.tagName === "DIALOG" && d.classList.contains("sc-dialog") && d.hasAttribute("data-sc-alert-dialog")) {
        e.preventDefault();
      }
    },
    true
  );

  document.addEventListener("pointerdown", function (e) {
    var target = e.target;
    if (
      target &&
      target.tagName === "DIALOG" &&
      target.classList.contains("sc-dialog") &&
      target.open
    ) {
      var rect = target.getBoundingClientRect();
      var outside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      dialogPress = { dialog: target, outside: outside };
    } else {
      dialogPress = { dialog: null, outside: false };
    }
  });

  document.addEventListener(
    "invalid",
    function (e) {
      var target = e.target;
      if (!target || !target.classList || !target.classList.contains("sc-listbox-proxy")) return;
      e.preventDefault();
      var root = target.closest("[data-sc-select], [data-sc-combobox]");
      if (!root) return;
      var trigger = root.querySelector(".sc-listbox-trigger");
      if (trigger) {
        trigger.setAttribute("aria-invalid", "true");
        var form = target.form;
        var firstInvalid = form ? form.querySelector(":invalid") : target;
        if (firstInvalid === target) trigger.focus();
      }
    },
    true
  );

  document.addEventListener("click", function (e) {
    var target = e.target;
    var press = dialogPress;
    dialogPress = { dialog: null, outside: false };
    if (!target || target.nodeType !== 1) return;

    // 1. Tabs click
    var tab = target.closest('[role="tab"]');
    if (tab) {
      var tabsRoot = tab.closest("[data-sc-tabs]");
      if (tabsRoot) {
        selectTab(tabsRoot, tab, false);
        return;
      }
    }

    // 2. Listbox trigger click
    var lbTrigger = target.closest(".sc-listbox-trigger");
    if (lbTrigger) {
      var lbRoot = lbTrigger.closest("[data-sc-select], [data-sc-combobox]");
      if (lbRoot) {
        if (!listboxInitial.has(lbRoot)) initListbox(lbRoot);
        if (lbRoot.getAttribute("data-state") === "open") {
          closeListbox(lbRoot, true);
        } else {
          openListbox(lbRoot);
        }
        return;
      }
    }

    // 3. Listbox option click
    var lbOpt = target.closest('[role="option"]');
    if (lbOpt) {
      var optRoot = lbOpt.closest("[data-sc-select], [data-sc-combobox]");
      if (optRoot) {
        if (!isDisabled(lbOpt)) selectListboxOption(optRoot, lbOpt);
        return;
      }
    }

    // 4. Dropdown toggle click
    var ddToggle = target.closest("[data-sc-dropdown-toggle]");
    if (ddToggle) {
      var ddRoot = ddToggle.closest("[data-sc-dropdown]");
      if (ddRoot) {
        var isOpen = ddRoot.getAttribute("data-state") === "open";
        if (isOpen) {
          closeDropdown(ddRoot, false);
        } else {
          openDropdown(ddRoot, null);
        }
        return;
      }
    }

    // 4b. Popover toggle click
    var popToggle = target.closest("[data-sc-popover-toggle]");
    if (popToggle) {
      var popRoot = popToggle.closest("[data-sc-popover]");
      if (popRoot) {
        if (popRoot.getAttribute("data-state") === "open") {
          closePopover(popRoot, false);
        } else {
          openPopover(popRoot);
        }
        return;
      }
    }

    // 4c. Navmenu toggle click
    var nmToggle = target.closest("[data-sc-navmenu-toggle]");
    if (nmToggle) {
      var nmItem = nmToggle.closest("[data-sc-navmenu-item]");
      if (nmItem) {
        var hoverAt = navHoverOpenedAt.get(nmItem) || 0;
        navHoverOpenedAt.delete(nmItem);
        if (nmItem.getAttribute("data-state") === "open" && Date.now() - hoverAt > 300) {
          closeNavmenu(nmItem, false);
        } else {
          openNavmenu(nmItem, false);
        }
        return;
      }
    }

    // 5. Click outside dropdowns / listboxes / popovers / navmenus
    if (!target.closest("[data-sc-dropdown]")) {
      closeAllDropdowns(null);
    }
    if (!target.closest("[data-sc-select], [data-sc-combobox]")) {
      closeAllListboxes(null);
    }
    if (!target.closest("[data-sc-popover]")) {
      closeAllPopovers(null);
    }
    if (!target.closest("[data-sc-navmenu-item]")) {
      closeAllNavmenus(null);
    }

    // 6. Declarative toast trigger
    var toastTrigger = target.closest("[data-sc-toast]");
    if (toastTrigger && !isDisabled(toastTrigger)) {
      toast({
        title: toastTrigger.getAttribute("data-sc-toast"),
        description: toastTrigger.getAttribute("data-sc-toast-description") || undefined,
        variant: toastTrigger.getAttribute("data-sc-toast-variant") || undefined,
      });
    }

    // 7. Dropdown menuitem click
    var menuItem = target.closest('[role="menuitem"]');
    if (menuItem && !isDisabled(menuItem)) {
      var itemDdRoot = menuItem.closest("[data-sc-dropdown]");
      if (itemDdRoot) {
        setTimeout(function () {
          closeDropdown(itemDdRoot, false);
        }, 0);
      }
    }

    // 8. Dialog open / close / backdrop click (F4)
    var opener = target.closest("[data-sc-open]");
    if (opener) {
      openDialog(opener.getAttribute("data-sc-open"), opener);
    }

    var closer = target.closest("[data-sc-close]");
    if (closer) {
      var nearestDialog = closer.closest("dialog.sc-dialog");
      if (nearestDialog) closeDialog(nearestDialog);
    }

    if (
      target.tagName === "DIALOG" &&
      target.classList.contains("sc-dialog") &&
      target.open &&
      !target.hasAttribute("data-sc-alert-dialog") &&
      press.dialog === target &&
      press.outside
    ) {
      var rect = target.getBoundingClientRect();
      var outside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (outside) closeDialog(target);
    }

    // 9. Sidebar toggle click
    var sbToggle = target.closest("[data-sc-sidebar-toggle]");
    if (sbToggle) {
      var app = sbToggle.closest(".sc-app") || document.querySelector(".sc-app");
      if (app) {
        var currentlyOpen = app.getAttribute("data-sidebar") === "open";
        setSidebarState(app, !currentlyOpen, sbToggle);
      }
      return;
    }

    // 10. Narrow sidebar link click closes sidebar
    if (!wideQuery.matches) {
      var sbLink = target.closest(".sc-sidebar a[href]");
      if (sbLink) {
        var sbApp = sbLink.closest(".sc-app");
        if (sbApp && sbApp.getAttribute("data-sidebar") === "open") {
          setSidebarState(sbApp, false, null);
        }
      }
    }
  });

  document.addEventListener("mouseover", function (e) {
    var target = e.target;
    if (!target || target.nodeType !== 1) return;
    if (navHoverQuery.matches) {
      var nmItem = target.closest("[data-sc-navmenu-item]");
      if (nmItem) {
        cancelNavClose(nmItem);
        if (nmItem.getAttribute("data-state") !== "open") {
          navHoverOpenedAt.set(nmItem, Date.now());
          openNavmenu(nmItem, false);
        }
        return;
      }
    }
    var mbTrig = target.closest("[data-sc-menubar] .sc-menubar-trigger");
    if (mbTrig) {
      var bar = mbTrig.closest("[data-sc-menubar]");
      var dd = mbTrig.closest("[data-sc-dropdown]");
      if (bar && dd && dd.getAttribute("data-state") !== "open" && bar.querySelector('[data-sc-dropdown][data-state="open"]')) {
        openDropdown(dd, null);
        mbTrig.focus({ preventScroll: true });
      }
      return;
    }
    var opt = target.closest('[role="option"]');
    if (!opt || isDisabled(opt)) return;
    var root = opt.closest(
      '[data-sc-select][data-state="open"], [data-sc-combobox][data-state="open"]'
    );
    if (root) setActiveOption(root, opt);
  });

  document.addEventListener("mouseout", function (e) {
    if (!navHoverQuery.matches) return;
    var target = e.target;
    if (!target || target.nodeType !== 1) return;
    var nmItem = target.closest("[data-sc-navmenu-item]");
    if (!nmItem) return;
    var rel = e.relatedTarget;
    if (rel && nmItem.contains(rel)) return;
    cancelNavClose(nmItem);
    navCloseTimers.set(
      nmItem,
      setTimeout(function () {
        closeNavmenu(nmItem, false);
      }, 150)
    );
  });

  document.addEventListener("input", function (e) {
    var target = e.target;
    if (!target || !target.classList || !target.classList.contains("sc-listbox-search")) return;
    var root = target.closest("[data-sc-combobox]");
    if (root) filterCombobox(root, target.value);
  });

  document.addEventListener("reset", function (e) {
    var form = e.target;
    if (!form || form.tagName !== "FORM") return;
    setTimeout(function () {
      form.querySelectorAll("[data-sc-select], [data-sc-combobox]").forEach(function (root) {
        var initVal = listboxInitial.has(root) ? listboxInitial.get(root) : "";
        applyListboxValue(root, initVal, false);
        var trigger = root.querySelector(".sc-listbox-trigger");
        if (trigger) trigger.removeAttribute("aria-invalid");
      });
    }, 0);
  });

  document.addEventListener("keydown", function (e) {
    var target = e.target;
    if (!target || target.nodeType !== 1) return;

    // 1. Tabs keyboard navigation
    var tab = target.closest('[role="tab"]');
    if (tab) {
      var tabsRoot = tab.closest("[data-sc-tabs]");
      if (tabsRoot) {
        var enabledTabs = getTabs(tabsRoot).filter(function (t) {
          return !isDisabled(t);
        });
        var idx = enabledTabs.indexOf(tab);
        if (idx !== -1 && enabledTabs.length > 0) {
          var next = null;
          if (e.key === "ArrowRight") {
            next = enabledTabs[(idx + 1) % enabledTabs.length];
          } else if (e.key === "ArrowLeft") {
            next = enabledTabs[(idx - 1 + enabledTabs.length) % enabledTabs.length];
          } else if (e.key === "Home") {
            next = enabledTabs[0];
          } else if (e.key === "End") {
            next = enabledTabs[enabledTabs.length - 1];
          }
          if (next) {
            e.preventDefault();
            selectTab(tabsRoot, next, true);
            return;
          }
        }
      }
    }

    // 2. Listbox trigger keyboard
    var lbTrigger = target.closest(".sc-listbox-trigger");
    if (lbTrigger) {
      var lbRoot = lbTrigger.closest("[data-sc-select], [data-sc-combobox]");
      if (lbRoot && lbRoot.getAttribute("data-state") !== "open") {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          openListbox(lbRoot);
          return;
        }
      }
    }

    // 3. Listbox menu / search keyboard
    var lbMenu = target.closest(".sc-listbox-menu");
    if (lbMenu) {
      var menuLbRoot = lbMenu.closest("[data-sc-select], [data-sc-combobox]");
      if (menuLbRoot && menuLbRoot.getAttribute("data-state") === "open") {
        var inSearch = target.classList.contains("sc-listbox-search");
        if (e.key === "Escape") {
          e.preventDefault();
          closeListbox(menuLbRoot, true);
          return;
        }
        if (e.key === "Tab") {
          closeListbox(menuLbRoot, false);
          return;
        }
        var opts = getEnabledVisibleOptions(menuLbRoot);
        var activeOpt = opts.find(function (o) {
          return o.hasAttribute("data-active");
        });
        var activeIdx = activeOpt ? opts.indexOf(activeOpt) : -1;

        if (e.key === "ArrowDown") {
          e.preventDefault();
          if (opts.length) {
            var nextDown = activeIdx < opts.length - 1 ? opts[activeIdx + 1] : opts[opts.length - 1];
            setActiveOption(menuLbRoot, nextDown);
          }
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          if (opts.length) {
            var nextUp = activeIdx > 0 ? opts[activeIdx - 1] : opts[0];
            setActiveOption(menuLbRoot, nextUp);
          }
          return;
        }
        if (e.key === "Home" && (!inSearch || e.ctrlKey)) {
          e.preventDefault();
          if (opts.length) setActiveOption(menuLbRoot, opts[0]);
          return;
        }
        if (e.key === "End" && (!inSearch || e.ctrlKey)) {
          e.preventDefault();
          if (opts.length) setActiveOption(menuLbRoot, opts[opts.length - 1]);
          return;
        }
        if (e.key === "Enter" || (e.key === " " && !inSearch)) {
          e.preventDefault();
          if (activeOpt) selectListboxOption(menuLbRoot, activeOpt);
          return;
        }
        if (!inSearch && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          var state = listboxTypeahead.get(menuLbRoot) || { buf: "", timer: null };
          if (state.timer) clearTimeout(state.timer);
          state.buf += normalizeText(e.key);
          state.timer = setTimeout(function () {
            state.buf = "";
          }, 500);
          listboxTypeahead.set(menuLbRoot, state);

          var match = opts.find(function (o) {
            return normalizeText(o.textContent.trim()).indexOf(state.buf) === 0;
          });
          if (match) setActiveOption(menuLbRoot, match);
          return;
        }
      }
    }

    // 4. Dropdown toggle keyboard navigation
    var ddToggle = target.closest("[data-sc-dropdown-toggle]");
    if (ddToggle) {
      var ddRoot = ddToggle.closest("[data-sc-dropdown]");
      if (ddRoot) {
        var isOpen = ddRoot.getAttribute("data-state") === "open";
        if (!isOpen && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
          e.preventDefault();
          openDropdown(ddRoot, "first");
          return;
        }
        if (!isOpen && e.key === "ArrowUp") {
          e.preventDefault();
          openDropdown(ddRoot, "last");
          return;
        }
        if (isOpen && e.key === "Escape") {
          e.preventDefault();
          closeDropdown(ddRoot, true);
          return;
        }
        if (isOpen && e.key === "ArrowDown") {
          e.preventDefault();
          openDropdown(ddRoot, "first");
          return;
        }
        if (isOpen && e.key === "ArrowUp") {
          e.preventDefault();
          openDropdown(ddRoot, "last");
          return;
        }
      }
    }

    // 4b. Menubar trigger ArrowLeft / ArrowRight
    var mbTrigKey = target.closest("[data-sc-menubar] .sc-menubar-trigger");
    if (mbTrigKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      var mbBar = mbTrigKey.closest("[data-sc-menubar]");
      var mbTrigs = Array.prototype.slice.call(mbBar.querySelectorAll(".sc-menubar-trigger"));
      var mbIdx = mbTrigs.indexOf(mbTrigKey);
      if (mbIdx !== -1 && mbTrigs.length > 1) {
        e.preventDefault();
        var nextTrig = mbTrigs[(mbIdx + (e.key === "ArrowRight" ? 1 : mbTrigs.length - 1)) % mbTrigs.length];
        if (mbBar.querySelector('[data-sc-dropdown][data-state="open"]')) {
          openDropdown(nextTrig.closest("[data-sc-dropdown]"), "first");
        } else {
          nextTrig.focus();
        }
        return;
      }
    }

    // 4c. Popover Escape
    var openPop = target.closest('[data-sc-popover][data-state="open"]');
    if (openPop && e.key === "Escape") {
      e.preventDefault();
      closePopover(openPop, true);
      return;
    }

    // 4d. Navmenu keyboard (Escape, ArrowDown, ArrowLeft, ArrowRight)
    if (e.key === "Escape" && !document.querySelector("dialog.sc-dialog[open]")) {
      var openNm =
        target.closest('[data-sc-navmenu-item][data-state="open"]') ||
        document.querySelector('[data-sc-navmenu-item][data-state="open"]');
      if (openNm) {
        e.preventDefault();
        closeNavmenu(openNm, true);
        return;
      }
    }
    var nmTrigKey = target.closest("[data-sc-navmenu] [data-sc-navmenu-toggle]");
    if (nmTrigKey && e.key === "ArrowDown") {
      e.preventDefault();
      openNavmenu(nmTrigKey.closest("[data-sc-navmenu-item]"), true);
      return;
    }
    var nmTop = target.closest("[data-sc-navmenu] > li > a, [data-sc-navmenu] > li > [data-sc-navmenu-toggle]");
    if (nmTop && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      var nmRoot = nmTop.closest("[data-sc-navmenu]");
      var nmTops = Array.prototype.slice.call(
        nmRoot.querySelectorAll(":scope > li > a, :scope > li > [data-sc-navmenu-toggle]")
      );
      var nmIdx = nmTops.indexOf(nmTop);
      if (nmIdx !== -1 && nmTops.length > 1) {
        e.preventDefault();
        var nextTop = nmTops[(nmIdx + (e.key === "ArrowRight" ? 1 : nmTops.length - 1)) % nmTops.length];
        var hadOpen = Boolean(nmRoot.querySelector('[data-sc-navmenu-item][data-state="open"]'));
        var nextNmItem = nextTop.closest("[data-sc-navmenu-item]");
        if (hadOpen && nextNmItem) {
          openNavmenu(nextNmItem, false);
        } else {
          closeAllNavmenus(null);
        }
        nextTop.focus();
        return;
      }
    }

    // 5. Dropdown menu keyboard navigation
    var ddMenu = target.closest(".sc-dropdown-menu");
    if (ddMenu) {
      var menuRoot = ddMenu.closest("[data-sc-dropdown]");
      if (menuRoot && menuRoot.getAttribute("data-state") === "open") {
        var parentBar = menuRoot.closest("[data-sc-menubar]");
        if (parentBar && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
          var barDds = Array.prototype.slice.call(parentBar.querySelectorAll("[data-sc-dropdown]"));
          var ddIdx = barDds.indexOf(menuRoot);
          if (ddIdx !== -1 && barDds.length > 1) {
            e.preventDefault();
            var nextDd = barDds[(ddIdx + (e.key === "ArrowRight" ? 1 : barDds.length - 1)) % barDds.length];
            openDropdown(nextDd, "first");
            return;
          }
        }
        if (e.key === "Escape") {
          e.preventDefault();
          closeDropdown(menuRoot, true);
          return;
        }
        if (e.key === "Tab") {
          closeDropdown(menuRoot, false);
          return;
        }
        var items = getMenuItems(menuRoot);
        if (items.length) {
          var currentIdx = items.indexOf(target.closest('[role="menuitem"]'));
          if (e.key === "ArrowDown") {
            e.preventDefault();
            items[(currentIdx + 1) % items.length].focus();
            return;
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            items[(currentIdx - 1 + items.length) % items.length].focus();
            return;
          }
          if (e.key === "Home") {
            e.preventDefault();
            items[0].focus();
            return;
          }
          if (e.key === "End") {
            e.preventDefault();
            items[items.length - 1].focus();
            return;
          }
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            var ch = e.key.toLowerCase();
            for (var i = 1; i <= items.length; i++) {
              var candidate = items[(Math.max(currentIdx, -1) + i) % items.length];
              if (candidate.textContent.trim().toLowerCase().indexOf(ch) === 0) {
                candidate.focus();
                break;
              }
            }
            return;
          }
        }
      }
    }

    // 6. Escape closes open narrow sidebar
    if (e.key === "Escape" && !wideQuery.matches) {
      var openApp = document.querySelector('.sc-app[data-sidebar="open"]');
      if (openApp && !document.querySelector("dialog.sc-dialog[open]")) {
        e.preventDefault();
        setSidebarState(openApp, false, null);
      }
    }
  });

  function init() {
    initTabs();
    initDropdowns();
    initPopovers();
    initListboxes();
    initSidebars();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.SlickCSS = {
    toast: toast,
    openDialog: openDialog,
    closeDialog: closeDialog,
    setValue: setValue,
    version: "0.6.0",
  };
})();
