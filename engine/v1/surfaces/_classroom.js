/* Class links only address entries in the public catalogue. The recipient
 * resolves IDs again, even on devices where the mock has been revealed. */
(function (E) {
  "use strict";
  const { esc, inline, rich, plain } = E.render;
  const limit = E.share.MAX_STEPS;
  const button = (id, label) => '<button type="button" class="nh-btn nh-btn-sm" data-class="' + id + '">' + label + '</button>';
  const topics = ctx => E.select.examTopics(ctx.app.manifest, ctx.exam).filter(E.select.isReady);
  const need = ctx => Promise.all(topics(ctx).flatMap(m => [ctx.app.ensureTopic(m.id), ctx.app.ensurePyqs(m.id, ctx.exam)]));

  function catalogue(ctx, views) {
    const { app, exam } = ctx, reserved = app.reservedPapers?.(exam) || [];
    const items = new Map();
    for (const m of topics(ctx)) {
      const t = app.data.topics[m.id];
      for (const s of t.sections || []) {
        const id = m.id + "/" + s.id;
        const url = app.href("topic.lesson", { id: m.id, section: s.id });
        items.set(id, { id, m, t, s, title: plain(s.title), url });
      }
      for (const raw of app.pyqsFor(m.id, exam)) {
        if (reserved.includes(raw.paper) || raw.exam !== exam) continue;
        const q = E.ui.prep(raw, m.id), id = q.uid;
        items.set(id, { id, m, t, q, title: q.paper + " · Q" + q.qno + " · " + plain(q.pattern || q.stem).slice(0, 80),
          url: app.href("pyq", { id }), print: () => views.printQuestion(app, q) });
      }
    }
    return items;
  }

  function decode(token, items) {
    if (!token.startsWith("v1.") || token.length > E.share.MAX_TOKEN) return null;
    let data;
    try { data = JSON.parse(E.share.decodeText(token.slice(3))); } catch { return null; }
    if (!Array.isArray(data) || data.length < 2 || data.length > limit + 1) return null;
    const [mode, ...ids] = data;
    if (!["solve", "present"].includes(mode) || new Set(ids).size !== ids.length || !ids.every(id => items.has(id))) return null;
    return { ids, privateClass: mode === "present" };
  }

  function draw(canvas, url) {
    const qr = new window.NHQRCode(0, 0);
    qr.addData(url);
    qr.make();
    const n = qr.getModuleCount(), scale = 4;
    canvas.width = canvas.height = (n + 8) * scale;
    const c = canvas.getContext("2d");
    c.fillStyle = "white";
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = "black";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (qr.isDark(y, x)) c.fillRect((x + 4) * scale, (y + 4) * scale, scale, scale);
    }
  }

  /* Render from data with the same deterministic option order on both
   * sheets. No student card, ink, hint or form enters the print tree. */
  function pack(app, selected, kind, heading) {
    const sheet = document.createElement("section");
    sheet.className = "nh-print-pack";
    sheet.innerHTML = "<h1>" + esc(heading) + "</h1>";
    const seen = new Set();
    for (const item of selected) {
      const { m, t, q } = item;
      const block = document.createElement("article");
      if (kind === "revision") {
        if (seen.has(m.id)) continue;
        seen.add(m.id);
        const notes = t.remember || {};
        block.innerHTML = "<h2>" + esc(m.name) + "</h2>" +
          (notes.formulas || []).map(f => "<p>" + inline(f.tex) + " · " + inline(f.means) + "</p>").join("") +
          (notes.traps || []).slice(0, 4).map(a => "<p><b>Trap</b> · " + inline(a.text) + "</p>").join("");
      } else {
        if (!q) continue;
        const model = item.print();
        block.innerHTML = "<h2>" + (sheet.children.length) + ". " + esc(q.paper) + " · Q" + esc(q.qno) + " · " + esc(q.type) + "</h2>";
        block.append(model.prompt);
        if (model.options.length) block.insertAdjacentHTML("beforeend", '<ol type="A">' + model.options.map(o => "<li>" + o + "</li>").join("") + "</ol>");
        if (kind === "teacher") {
          const sol = q.sol || {};
          const steps = [sol.idea || sol.rule, ...(sol.steps || []).slice(0, 2)].filter(Boolean);
          block.insertAdjacentHTML("beforeend", "<p>" + model.answer + "</p>" + E.qcard.keyNoteHtml(sol.keyNote) +
            steps.map(step => rich(step.text || step)).join(""));
        } else block.insertAdjacentHTML("beforeend", '<div class="nh-writing-space">Working</div>');
      }
      sheet.append(block);
    }
    app.math(sheet);
    return sheet;
  }

  function render(ctx, views) {
    const { app, route } = ctx, token = route.params.token;
    const items = catalogue(ctx, views), shared = decode(token, items);
    if (!shared && !topics(ctx).some(m => m.id === token)) return {
      title: "Class unavailable", html: E.ui.head("Class unavailable", "Check the link with the person who shared it. Some items may no longer be public.")
    };
    const title = shared ? "Shared class" : "Share a class as a link";
    const html = E.ui.head(title, "Pick up to " + limit + " items in teaching order. Only the item IDs travel in the link.") +
      '<section class="nh-class"><div data-picked></div><div class="nh-row" data-launch></div>' +
      '<div data-output hidden><div class="nh-row"><input readonly aria-label="Class link">' + button("copy", "Copy link") +
      button("qr", "Show QR") + '</div><canvas hidden aria-label="Class link QR code"></canvas>' +
      '<div class="nh-row"><select aria-label="Printable pack" data-pack><option value="student">Student worksheet</option><option value="teacher">Teacher sheet</option><option value="revision">Revision sheet</option></select>' +
      button("print", "Print") + '</div></div><p role="status"></p><label>Topic <select data-topic>' +
      topics(ctx).map(m => '<option value="' + esc(m.id) + '">' + esc(m.short || m.name) + '</option>').join("") +
      '</select></label><div data-choices></div></section>';
    return { title, html, mount(root) {
      const get = s => root.querySelector(s), action = k => get("[data-class=" + k + "]");
      const topic = get("[data-topic]"), output = get("[data-output]");
      const status = get("[role=status]"), link = get("input"), canvas = get("canvas"), format = get("[data-pack]");
      const ids = shared?.ids || [];
      topic.value = shared ? items.get(ids[0]).m.id : token;
      const selected = () => ids.map(id => items.get(id));
      function update() {
        const rows = selected(), host = get("[data-launch]");
        const code = "v1." + E.share.encodeText(JSON.stringify(["solve", ...ids]));
        const hasQuestions = rows.some(row => row.q);
        output.hidden = !ids.length || code.length > E.share.MAX_TOKEN;
        link.value = output.hidden ? "" : location.origin + location.pathname + app.href("classroom", { token: code });
        status.textContent = ids.length + " / " + limit + (ids.length && output.hidden ? " · Shorten this class to share it." : "");
        canvas.hidden = true;
        action("qr").textContent = "Show QR";
        for (const option of format.options) option.disabled = !hasQuestions && option.value !== "revision";
        if (!hasQuestions && rows.length) format.value = "revision";
        get("[data-picked]").innerHTML = rows.map((row, i) => '<div><a href="' + esc(row.url) + '">' + (i + 1) + ". " + esc(row.title) + '</a> ' + button("remove", "Remove") + "</div>").join("");
        get("[data-choices]").innerHTML = [...items.values()].filter(row => row.m.id === topic.value).map(row =>
          '<label><input type="checkbox" value="' + esc(row.id) + '"' + (ids.includes(row.id) ? " checked" : ids.length >= limit ? " disabled" : "") + '><span>' +
          (row.s ? "Lesson · " : "") + esc(row.title) + "</span></label>").join("");
        host.replaceChildren();
        if (!ids.length) return;
        const cards = rows.map(row => {
          let card;
          return { card() {
            if (card) return card;
            if (row.q) {
              card = document.createElement("article");
              card.className = "nh-q";
              // Old classroom links never record answers in the student's history.
              E.ui.mountQuestion(app, card, row.q, { mode: "pyq", record: !shared?.privateClass });
            } else {
              card = views.publicBlocks(app, row.s.core);
              card.insertAdjacentHTML("afterbegin", "<h2>" + inline(row.s.title) + "</h2>" + inline(row.s.plain || ""));
              app.math(card);
            }
            return card;
          } };
        });
        host.classList.add("nw-private", "ph-no-capture");
        window.NHSolve.mount(host, () => cards, "nh-btn nh-btn-sm");
      }
      get("[data-choices]").onchange = e => {
        const { value, checked } = e.target;
        const before = e.target.getBoundingClientRect().top;
        if (checked && items.get(value).q && !selected().some(r => r.q)) format.value = "student";
        if (checked) ids.push(value);
        else ids.splice(ids.indexOf(value), 1);
        update();
        const current = [...get("[data-choices]").querySelectorAll("input")].find(el => el.value === value);
        current.focus({ preventScroll: true });
        window.scrollBy(0, current.getBoundingClientRect().top - before);
      };
      get("[data-picked]").onclick = e => {
        if (!e.target.matches("button")) return;
        ids.splice([...get("[data-picked]").querySelectorAll("button")].indexOf(e.target), 1);
        update();
        (action("remove") || topic).focus();
      };
      topic.onchange = update;
      action("copy").onclick = async () => {
        try { await navigator.clipboard.writeText(link.value); status.textContent = "Class link copied."; }
        catch { link.select(); status.textContent = "Copy the selected link."; }
      };
      action("qr").onclick = async () => {
        if (!canvas.hidden) { canvas.hidden = true; action("qr").textContent = "Show QR"; return; }
        try {
          if (!window.NHQRCode) await app.files(["../../shared/vendor/qr/qr"]);
          draw(canvas, link.value);
          canvas.hidden = false;
          action("qr").textContent = "Hide QR";
        } catch { status.textContent = "QR unavailable. Copy the link instead."; }
      };
      action("print").onclick = async () => {
        const sheet = pack(app, selected(), format.value, format.selectedOptions[0].text);
        document.body.append(sheet);
        await document.fonts.ready;
        try { window.print(); } finally { sheet.remove(); }
      };
      update();
      if (shared) get("[data-solve=start]").click();
    } };
  }
  E.classroom = { need, render };
})(window.NHEngine);
