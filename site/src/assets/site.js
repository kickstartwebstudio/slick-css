(() => {
  const d = document, r = d.documentElement, q = (s, c = d) => c.querySelectorAll(s);
  const send = (f, dark) => f?.contentWindow?.postMessage({ type: "sc-preview-dark", dark }, "*");

  const setPv = (b, dark) => {
    if (b) {
      b.setAttribute("aria-pressed", dark);
      b.textContent = dark ? "Light preview" : "Dark preview";
    }
  };

  const sync = () => {
    const dark = r.classList.contains("sc-dark");
    q("[data-doc-theme-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", dark);
      b.textContent = dark ? "Light" : "Dark";
    });
    q("iframe.doc-iframe").forEach((f) => {
      send(f, dark);
      setPv(f.closest(".doc-example")?.querySelector("[data-doc-preview-toggle]"), dark);
    });
  };

  const fallback = (txt) => {
    const ta = d.createElement("textarea");
    ta.value = txt;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    d.body.appendChild(ta);
    ta.select();
    try { d.execCommand("copy"); } catch {}
    ta.remove();
  };

  const flash = (b) => {
    const o = b.dataset.o || (b.dataset.o = b.textContent);
    b.textContent = "Copied";
    clearTimeout(b._t);
    b._t = setTimeout(() => { b.textContent = o; }, 1600);
  };

  d.addEventListener("click", (e) => {
    const t = e.target;
    if (!t || t.nodeType !== 1) return;

    if (t.closest("[data-doc-theme-toggle]")) {
      r.classList.toggle("sc-dark");
      return sync();
    }

    const copy = t.closest("[data-doc-copy]");
    if (copy) {
      const txt = copy.closest(".doc-code")?.querySelector("code")?.textContent || "";
      const done = () => flash(copy);
      navigator.clipboard?.writeText ? navigator.clipboard.writeText(txt).then(done, () => { fallback(txt); done(); }) : (fallback(txt), done());
      return;
    }

    const pv = t.closest("[data-doc-preview-toggle]");
    if (pv) {
      const ex = pv.closest(".doc-example");
      const dark = pv.getAttribute("aria-pressed") !== "true";
      setPv(pv, dark);
      const f = ex?.querySelector("iframe.doc-iframe");
      if (f) send(f, dark);
      else ex?.querySelector(".doc-preview")?.classList.toggle("sc-dark", dark);
    }
  });

  sync();
})();
