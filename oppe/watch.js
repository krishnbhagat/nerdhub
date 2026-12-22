import { clips } from "./clips.js";

let language = "hi";
const preference = "nerdhub:oppe:video-language";
try {
  if (localStorage.getItem(preference) === "en") language = "en";
} catch {
  // Language switches still work for this page.
}
const mark = (d) =>
  `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${d}"/></svg>`;
const PLAY = mark("M8 5.5v13l10.5-6.5z");
const STOP = mark("M7 7h10v10H7z");
const clock = (seconds) =>
  [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");

const guidance = {
  "Widest path":
    "Adapt Dijkstra. Pop the largest capacity first and extend with min(capacity, edge weight). Keep the larger result.",
  "Custom order":
    "The video selects the nearest points. For OPPE, also order them by squared distance, then x and y.",
  "Bounded relaxation":
    "Watch how the stop limit changes the state. Copy distances before each round to limit the number of edges.",
  "Grid BFS": "Use the eight knight moves from the example, but enforce the board limits in the question.",
  "Min heap":
    "Watch how the smallest value stays at the root. For rope joining, remove two lengths and push back their sum.",
  Knapsack: "Start with the capacity table. Add an item-count dimension for the OPPE question.",
};
export function watch(slot, groups, esc, link, lessons) {
  slot.replaceChildren();
  if (!groups.length) return;
  const box = document.createElement("details");
  box.className = "watch";
  box.open = true;
  box.innerHTML = `<summary><span>${PLAY} Watch Just Enough</span> <small></small></summary>
    <div class="video-controls" role="group" aria-label="Video language">
      <button data-lang="hi">Hinglish</button><button data-lang="en">English</button>
    </div><div class="video-list"></div><button class="video-more"></button>`;
  slot.append(box);
  const list = box.querySelector(".video-list");
  const more = box.querySelector(".video-more");
  let limit = 2;
  function stop() {
    list.querySelector("iframe")?.remove();
    const active = list.querySelector('[aria-pressed="true"]');
    if (active) {
      active.setAttribute("aria-pressed", "false");
      active.innerHTML = PLAY;
    }
  }
  box.ontoggle = () => {
    if (!box.open) stop();
  };
  function draw() {
    const videos = groups.filter(([key]) => clips[key]?.[language]);
    const unique = new Set(videos.map(([key]) => clips[key][language].id)).size;
    const total = groups.reduce((sum, [, items]) => sum + items.length, 0);
    const linked = videos.reduce((sum, [, items]) => sum + items.length, 0);
    box.querySelector("small").textContent =
      `${unique} ${unique === 1 ? "clip" : "clips"} · ${linked}/${total} ${total === 1 ? "question" : "questions"} linked`;
    box
      .querySelectorAll("[data-lang]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === language));
    list.innerHTML = videos
      .slice(0, limit)
      .map(([key, items], i) => {
        const { title, author, start, end, length, id } = clips[key][language];
        const label = esc(key);
        const time =
          start || end !== length
            ? clock(start) + "–" + clock(end) + " · excerpt"
            : clock(length) + " · full video";
        return `<article class="watch-card">
        <button class="play-clip" data-index="${i}" aria-label="Play or stop ${label}" aria-pressed="false">${PLAY}</button>
        <div><strong>${label}</strong><p class="muted">${esc(title)}</p>
        <p class="mono">${esc(author)} · ${time}</p></div>
        <p class="watch-guide">${esc(guidance[key] || lessons[key][0])}</p>
        <div class="watch-links"><a href="${link(items[0])}">${link(items[0]).startsWith("#solve/") ? "Solve " + esc(items[0].title) : "Open lesson · " + items.length + (items.length === 1 ? " question" : " questions")} →</a>
        <a href="https://youtu.be/${id}?t=${start}" target="_blank" rel="noopener noreferrer">YouTube ↗</a></div>
      </article>`;
      })
      .join("");
    more.hidden = videos.length <= 2;
    more.textContent =
      limit < videos.length ? "Show all " + videos.length + " patterns ↓" : "Show fewer clips ↑";
    list.querySelectorAll(".play-clip").forEach(
      (b) =>
        (b.onclick = () => {
          const playing = b.getAttribute("aria-pressed") === "true";
          stop();
          if (playing) return;
          const [pattern] = videos[Number(b.dataset.index)];
          const clip = clips[pattern][language];
          const frame = document.createElement("iframe");
          frame.title = clip.title;
          frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
          frame.referrerPolicy = "strict-origin-when-cross-origin";
          frame.src = `https://www.youtube-nocookie.com/embed/${clip.id}?start=${clip.start}&end=${clip.end}&rel=0&autoplay=1`;
          b.closest("article").append(frame);
          b.innerHTML = STOP;
          b.setAttribute("aria-pressed", "true");
        }),
    );
  }
  box.querySelectorAll("[data-lang]").forEach(
    (b) =>
      (b.onclick = () => {
        if (language === b.dataset.lang) return;
        language = b.dataset.lang;
        try {
          localStorage.setItem(preference, language);
        } catch {
          /* Session only. */
        }
        draw();
      }),
  );
  more.onclick = () => {
    limit = limit === 2 ? groups.length : 2;
    draw();
    if (limit === 2) box.scrollIntoView();
  };
  draw();
}
