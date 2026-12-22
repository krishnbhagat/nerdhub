/* The hub loads a small list of courses and topics when search opens, and the courses' own files as somebody types (tools/build-search.js
 * writes both). No queries leave this dialog. */
(function () {
  "use strict";
  const trigger = document.querySelector(".hub-find");
  const dialog = document.querySelector(".hub-search");
  if (!trigger || !dialog?.showModal) return;
  const field = dialog.querySelector("input"), list = dialog.querySelector("ul"), status = dialog.querySelector("p");
  const normalize = s => s.toLowerCase().replace(/[-_/]+/g, " ").replace(/\s+/g, " ").trim();
  /* One entry per course. `rows` starts as what the router knows (the course, its topics and pattern names) and becomes everything in the
   * course's own file once that has loaded: 0 not asked for, 1 on its way, 2 here, 3 failed. */
  let courses, pending, count;
  const BUDGET = 1200000;   /* bytes of course files one visit reads by itself; the rest waits for "Search more courses" */
  const row = (c, kind, title, detail, at, more) => ({
    name: c.name, kind, title, url: c.url + at, key: normalize(title),
    text: normalize([c.name, kind, title, detail, c.url + at].concat(more || []).join(" "))
  });
  const stored = key => { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } };
  function load() {
    if (!pending) pending = fetch("/search-index.json").then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(data => {
      const term = (stored("nerdhub:hub:v1") || {}).term || [];
      courses = data.map(([name, title, detail, url, size, topics]) => {
        const c = { name, url, size, state: 0 }, subject = url.split("/")[0];
        c.first = row(c, "Subject", title, detail, "");
        c.rows = [c.first].concat(topics.map(([topic, at, patterns]) => row(c, "Topic", topic, "", at, patterns)));
        c.mine = term.includes(subject) || !!stored("nerdhub:visit:" + url.replace(/\/$/, "")) || !!stored("nerdhub:visit:" + subject);
        return c;
      });
      run();
    }).catch(() => {
      pending = null;
      status.textContent = "Index unavailable. Reopen search to try again.";
    });
    return pending;
  }
  function fetchCourse(c) {
    c.state = 1;
    return fetch("/assets/search/" + c.url.replace(/\/$/, "").replace(/\//g, "-") + ".json").then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(data => {
      c.rows = [c.first].concat(data.map(([kind, title, detail, at]) => row(c, kind, title, detail, at)));
      c.state = 2;
    }).catch(() => { c.state = 3; }).then(() => { if (courses.every(x => x.state !== 1)) run(true); });
  }
  const waiting = () => courses.filter(c => c.size && (c.state === 0 || c.state === 3));
  /* the courses a search needs: those it names, then the student's own, then those with a topic that matches, then the rest while they fit */
  function need(query, terms) {
    if (query.length < 2) return;
    const worth = c => {
      if (terms.some(t => (" " + c.first.text + " ").includes(" " + t + " "))) return 0;
      return c.mine ? 1 : terms.some(t => c.rows.some(r => r.text.includes(t))) ? 2 : 3;
    };
    let used = courses.reduce((n, c) => n + (c.state ? c.size : 0), 0);
    waiting().filter(c => !c.state).map(c => [worth(c), c]).sort((a, b) => a[0] - b[0]).forEach(([w, c]) => {
      if (w && used + c.size > BUDGET) return;
      used += c.size;
      fetchCourse(c);
    });
  }
  /** @param {boolean} [arrived] more courses have loaded under the same words: the list stays as long as it was */
  function run(arrived) {
    if (!courses) return;
    if (!arrived) count = 20;
    const query = normalize(field.value);
    // Keep dates together so a question number and a word like "separate"
    // cannot accidentally match a paper date.
    const terms = query.match(/\b\d{1,2} [a-z]{3,9} \d{4}\b|\b\d{4} \d{2} \d{2}\b|\S+/g) || [];
    need(query, terms);
    const rows = courses.flatMap(c => c.rows);
    const hits = query ? rows.filter(r => terms.every(t => r.text.includes(t))) : rows.filter(r => r.kind === "Subject");
    const rank = r => {
      if (r.kind === "PYQ") return 6;
      if (r.key === query || normalize(r.name) === query && r.kind === "Subject") return 0;
      if (r.key.startsWith(query)) return 1;
      if (r.key.includes(query)) return 2;
      return r.kind === "Subject" ? 3 : 4;
    };
    if (query) hits.sort((a, b) => rank(a) - rank(b));
    const top = arrived ? list.scrollTop : 0, held = arrived && list.contains(document.activeElement) ? document.activeElement.getAttribute("href") : null;
    list.replaceChildren();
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
      const busy = courses.some(c => c.state === 1), left = query.length < 2 ? [] : waiting();
      status.textContent = (hits.length ? Math.min(count, hits.length) + " of " + hits.length + (hits.length === 1 ? " result" : " results") : busy ? "" : "No matches. Try fewer words.")
        + (busy ? (hits.length ? " · " : "") + "Searching every lesson and question…" : "");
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
      } else if (!busy && left.length) {
        const more = document.createElement("button"), li = document.createElement("li");
        more.type = "button";
        more.textContent = left.some(c => c.state === 3) ? "Some courses did not load. Try again" : "Search " + left.length + (left.length === 1 ? " more course" : " more courses");
        more.onclick = () => { left.forEach(fetchCourse); field.focus(); run(true); };
        li.append(more);
        list.append(li);
      }
    }
    append(0);
    list.scrollTop = top;
    if (held) Array.from(list.querySelectorAll("a")).find(a => a.getAttribute("href") === held)?.focus();
  }
  function open() {
    if (!dialog.open) dialog.showModal();
    field.focus();
    field.select();
    if (courses) run();
    else { status.textContent = "Loading subjects…"; load(); }
  }
  trigger.onclick = open;
  trigger.onpointerenter = trigger.onfocus = () => { if (!courses) load(); };
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.onclose = () => {
    if (location.hash === "#search") history.replaceState(null, "", location.pathname + location.search);
    trigger.focus({ preventScroll: true });
  };
  field.oninput = () => run();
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
