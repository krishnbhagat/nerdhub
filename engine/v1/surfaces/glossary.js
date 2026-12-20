/* Glossary (#glossary): every term the subject registered, in alphabetical order, with a filter. In lessons a term is underlined only on
 * its first use in each section (core/render.js); this page is the whole list. Needs no topic file. */
(function (root, factory) {
  "use strict";
  if (typeof module === "object" && module.exports) module.exports = factory(n => require("../core/" + n + ".js"), n => require("./_" + n + ".js"));
  else { root.NHEngine = root.NHEngine || {}; root.NHEngine.surfaces = root.NHEngine.surfaces || {}; root.NHEngine.surfaces.glossary = factory(n => root.NHEngine[n], n => root.NHEngine[n]); }
})(typeof self !== "undefined" ? self : this, function (core, surf) {
  "use strict";
  const R = core("render");
  const U = surf("ui");
  const { esc, inline } = R;
  const sorted = list => list.slice().sort((a, b) => String(a.term).toLowerCase() < String(b.term).toLowerCase() ? -1 : 1);

  return {
    routes: ["glossary"],
    /* most words come from the lessons, so the lessons have to be in */
    need: ctx => (ctx.app.ensureExam ? ctx.app.ensureExam(ctx.exam) : null),
    render(ctx) {
      const said = new Set(), list = sorted(ctx.app.data.glossary).filter(g => { const k = (g.term + "\n" + g.def).toLowerCase(); return !said.has(k) && !!said.add(k); });
      let h = U.head("Glossary", "Short definitions of the terms the lessons use.");
      if (!list.length) return { title: "Glossary", html: h + U.empty("This course has no glossary yet."), mount: () => {} };
      h += '<label class="nh-field nh-gap"><span>Find a term</span><input class="nh-input" type="search" data-f="q" autocomplete="off" spellcheck="false"></label><p class="nh-small nh-muted" data-r="n" aria-live="polite"></p><dl class="nh-dl">'
        + list.map(g => '<div data-term="' + esc((g.term + " " + (g.alias || []).join(" ")).toLowerCase()) + '"><dt>' + esc(g.term) + (!g.topic && g.alias && g.alias.length ? ' <span class="nh-small nh-muted">also ' + esc(g.alias.join(", ")) + "</span>" : "") + "</dt><dd>" + inline(g.def || "") + "" + (g.ex ? "<br>Example: " + inline(g.ex) : "") + "</dd></div>").join("") + "</dl>";
      return {
        title: "Glossary", html: h,
        mount(root) {
          const q = root.querySelector('[data-f="q"]'), n = root.querySelector('[data-r="n"]'), rows = Array.from(root.querySelectorAll("[data-term]"));
          const apply = () => { const w = q.value.toLowerCase().trim(); let c = 0; rows.forEach(r => { const show = !w || r.dataset.term.indexOf(w) >= 0; r.hidden = !show; if (show) c++; }); n.textContent = w ? c + " of " + rows.length + " terms" : ""; };
          q.addEventListener("input", apply);
          ctx.app.math(root);
        }
      };
    }
  };
});
