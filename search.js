/* The hub loads its public index on demand. No queries leave this dialog. */
(function () {
  "use strict";
  const trigger = document.querySelector(".hub-find");
  const dialog = document.querySelector(".hub-search");
  if (!trigger || !dialog?.showModal) return;
  const field = dialog.querySelector("input"), list = dialog.querySelector("ul"), status = dialog.querySelector("p");
  const normalize = s => s.toLowerCase().replace(/[-_/]+/g, " ").replace(/\s+/g, " ").trim();
  let rows, pending, count;
  function load() {
    if (!pending) pending = fetch("/search-index.json").then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(data => {
      rows = data.map(([name, kind, title, detail, url]) => ({
        name, kind, title, detail, url, key: normalize(title),
        text: normalize([name, kind, title, detail, url].join(" "))
      }));
      run();
    }).catch(() => {
      pending = null;
      status.textContent = "Index unavailable. Reopen search to try again.";
    });
    return pending;
  }
  function run() {
    if (!rows) return;
    count = 20;
    const query = normalize(field.value);
    // Keep dates together so a question number and a word like "separate"
    // cannot accidentally match a paper date.
    const terms = query.match(/\b\d{1,2} [a-z]{3,9} \d{4}\b|\b\d{4} \d{2} \d{2}\b|\S+/g) || [];
    const hits = query ? rows.filter(r => terms.every(t => r.text.includes(t))) : rows.filter(r => r.kind === "Subject");
    const rank = r => {
      if (r.kind === "PYQ") return 6;
      if (r.key === query || normalize(r.name) === query && r.kind === "Subject") return 0;
      if (r.key.startsWith(query)) return 1;
      if (r.key.includes(query)) return 2;
      return r.kind === "Subject" ? 3 : 4;
    };
    if (query) hits.sort((a, b) => rank(a) - rank(b));
    list.replaceChildren();
    list.scrollTop = 0;
    function append(from) {
      for (const r of hits.slice(from, count)) {
        const li = document.createElement("li"), a = document.createElement("a"), sub = document.createElement("small");
        a.href = "/" + r.url;
        a.textContent = r.title;
        sub.textContent = r.name + " · " + r.kind;
        a.prepend(sub);
        li.append(a);
        list.append(li);
      }
      status.textContent = !hits.length ? "No matches. Try fewer words." : Math.min(count, hits.length) + " of " + hits.length + (hits.length === 1 ? " result" : " results");
      if (hits.length > count) {
        const more = document.createElement("button"), li = document.createElement("li");
        more.type = "button";
        more.textContent = "Show more";
        more.onclick = () => {
          li.remove();
          const start = count;
          count += 20;
          append(start);
          list.children[start].firstChild.focus();
        };
        li.append(more);
        list.append(li);
      }
    }
    append(0);
  }
  function open() {
    if (!dialog.open) dialog.showModal();
    field.focus();
    field.select();
    if (rows) run();
    else { status.textContent = "Loading subjects…"; load(); }
  }
  trigger.onclick = open;
  trigger.onpointerenter = trigger.onfocus = () => { if (!rows) load(); };
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.onclose = () => {
    if (location.hash === "#search") history.replaceState(null, "", location.pathname + location.search);
    trigger.focus({ preventScroll: true });
  };
  field.oninput = run;
  dialog.onkeydown = e => {
    if (e.key === "Escape") {
      e.preventDefault();
      dialog.close();
      return;
    }
    if (e.key === "Enter" && e.target === field) {
      e.preventDefault();
      list.querySelector("a")?.click();
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    const items = [field, ...list.querySelectorAll("a,button")], at = items.indexOf(e.target);
    if (at < 0) return;
    e.preventDefault();
    items[(at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
  };
  document.addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.isComposing || e.target.closest("input,textarea,select,[contenteditable]")) return;
    if ((e.key === "/" && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      open();
    }
  });
  if (location.hash === "#search") open();
})();
