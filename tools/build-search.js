#!/usr/bin/env node
/* Regenerate the search index: search-index.json, the small list the hub loads when search opens (every course, topic and pattern name),
 * and assets/search/<course>.json, one file per course with its topics, lessons, boards and past questions, loaded as somebody searches.
 *   node tools/build-search.js --public-only                (0 PYQ rows: the index kept in this repository)
 *   node tools/build-search.js --root dist                  (a finished build, enforces newest-paper lock)
 */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const args = process.argv.slice(2);
const publicOnly = args.includes("--public-only");
const rootIdx = args.indexOf("--root");
const ROOT = rootIdx >= 0 && args[rootIdx + 1] ? path.resolve(args[rootIdx + 1]) : path.resolve(__dirname, "..");

const { paperTime } = require("../engine/v1/core/select.js");
const { packsDir } = require("./lib/packs");
const { openTree } = require("./lib/tree");
const { ready, exams, oppes, exam: findExam } = require("./lib/catalog");
const v1 = new Set(exams.map(e => e.dir));
const courses = Object.fromEntries(ready.map(e => [e.dir, [e.searchName, e.title]]));

/* what the pages load: a finished build is complete; this repository needs the packs beside it */
let opened;
const siteTree = () => (opened ||= openTree(ROOT, rootIdx >= 0 || publicOnly ? null : packsDir()));

/** one course as its page loads it, the ids of its newest paper and its manifest; noPyqs leaves every past question out */
function load(dir, tree = siteTree(), noPyqs = publicOnly) {
  const topics = {}, packs = {};
  const api = {
    topics,
    registerTopic(id, t) { topics[id] = t; },
    registerPack(ex, id, pack) { (packs[id] ||= []).push(...pack.pyqs); }
  };
  const box = vm.createContext({ APP: api, PDSA: api });
  box.window = box;
  const run = file => vm.runInContext(tree.read(dir + "/" + file), box, { filename: file });
  const data = "js/data/";
  const list = sub => tree.list((dir + "/" + data + sub).replace(/\/$/, "")).filter(f => f.endsWith(".js"));
  if (dir === "mlt") {
    run("js/manifest.js");
    run(data + "boards.js");
    for (const m of box.MANIFEST.topics.filter(t => t.status === "ready")) run(m.file);
    Object.assign(topics, box.TOPICS);
    api.manifest = box.MANIFEST;
  } else {
    if (dir === "pdsa") run("js/core.js");
    run(data + "manifest.js");
    list("").filter(f => f.startsWith("topic-")).forEach(f => run(data + f));
    if (!noPyqs && dir !== "pdsa") {
      const sub = "pyqs/" + api.manifest.defaultExam + "/";
      list(sub).forEach(f => run(data + sub + f));
    }
    if (!v1.has(dir)) run(data + "teacher.js");
  }
  const rows = api.manifest.topics.filter(m => topics[m.id]).map(m => {
    const t = topics[m.id];
    const board = dir === "mlt"
      ? (box.BOARDS[m.id] || []).map((slide, i) => ({ ...slide, ...t.teacher.parts[i] }))
      : api.teacher?.[m.id]?.board || [];
    return { m, t, board, qs: noPyqs ? [] : (packs[m.id] || t.pyqs || []) };
  });

  const { manifest } = api;
  if (noPyqs) return { rows, reserved: new Set(), manifest };

  const questions = rows.flatMap(r => r.qs);
  let hidden;
  if (v1.has(dir)) {
    const papers = new Map();   /* label -> the day it was sat; one day may have two sittings */
    for (const q of questions) {
      const date = paperTime(q.date);
      if (!Number.isFinite(date) || date !== paperTime(q.paper) || (papers.has(q.paper) && papers.get(q.paper) !== date)) {
        throw Error(dir + " " + q.uid + ": ambiguous paper date or label");
      }
      papers.set(q.paper, date);
    }
    const days = new Set(papers.values());
    if (days.size < 2) throw Error(dir + ": need two exam days for unseen protection");
    const chosen = findExam(dir).reservedPaper;
    if (chosen && !papers.has(chosen)) throw Error(dir + ": catalog.json reserves " + chosen + ", which is not one of its papers");
    const day = chosen ? papers.get(chosen) : Math.max(...days);
    hidden = questions.filter(q => paperTime(q.date) === day).map(q => q.id);
  } else {
    run(data + "backtest.js");
    hidden = (box.BACKTEST || api.backtest).items.map(q => q.latestId);
  }
  const reserved = new Set(hidden.map(String));
  if (!reserved.size || questions.filter(q => reserved.has(String(q.id))).length !== reserved.size) {
    throw new Error("Check newest paper for " + dir);
  }
  return { rows, reserved, manifest };
}

const clean = value => String(value || "")
  .replace(/!\[([^\]\n]*)\]\([^)\n]*\)/g, "$1")
  .replace(/<\/?[a-z][^>]*>|https?:\/\/\S+|\[ADDED\]/gi, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[$*`\\{}]/g, "").replace(/\s+/g, " ").trim();

/** every row of the index @param {object} [tree] @param {boolean|function(string): boolean} [without] leave the past questions out, everywhere or per course */
function build(tree = siteTree(), without = publicOnly) {
  const index = [];
  index.patterns = new Map();   /* a topic's address -> the pattern names of the questions listed under it */
  for (const [dir, [name, full]] of Object.entries(courses)) {
    const noPyqs = typeof without === "function" ? without(dir) : without, { rows, reserved } = load(dir, tree, noPyqs);
    const add = (kind, title, detail, hash) => index.push([name, kind, clean(title), clean(detail), dir + "/" + hash]);
    add("Subject", full, name, "");
    for (const { m, t, qs, board } of rows) {
      const nameOfTopic = m.name || m.title;
      const topic = m.short && /^[A-Z0-9]+$/.test(m.short) && !nameOfTopic.toLowerCase().includes(m.short.toLowerCase())
        ? nameOfTopic + " (" + m.short + ")"
        : nameOfTopic;
      const base = (dir === "mlt" ? "#t-" : dir === "pdsa" ? "#topic-" : "#topic/") + m.id;
      add("Topic", topic, m.why || m.blurb, base);
      for (const s of t.sections || []) {
        if (dir === "mlt" && (!s.html || ["pyqs", "revision", "test", "checklist"].includes(s.id))) continue;
        if (dir === "pdsa" && ["map", "hub"].includes(s.id)) continue;
        const suffix = dir === "mlt" ? "/lessons/" : dir === "pdsa" ? "/" : "/lesson/";
        add("Lesson", s.title, topic + " " + (s.plain || s.studying || ""), base + suffix + s.id);
      }
      board.forEach((b, i) => add("Board", b.title || b.t || b.ask || b.plain, topic + " " + (b.plain || ""),
        (dir === "mlt" ? "#teach-" + m.id + "/" : base + "/teacher/") + (i + 1)));
      if (!noPyqs) {
        const seen = new Set(qs.filter(q => q.pattern && !reserved.has(String(q.id))).map(q => clean(q.pattern)));
        if (seen.size) index.patterns.set(dir + "/" + base, [...seen]);
        for (const q of qs) {
          if (reserved.has(String(q.id))) continue;
          const url = dir === "mlt"
            ? "?pyq=" + encodeURIComponent(q.id) + base
            : dir === "pdsa"
              ? base + "/pyqs/" + q.id
              : "#pyq/" + (q.uid || "q2:" + q.id);
          const label = [m.short || nameOfTopic, dir === "mlf" ? q.date : q.paper || q.date || q.exam, q.qno && "Q" + String(q.qno).replace(/^Q/i, "")].filter(Boolean).join(" · ");
          add("PYQ", label, [q.pattern, q.stem || q.wording, q.parent?.text || q.context].filter(Boolean).join(" "), url);
        }
      }
    }
  }
  index.push(["OPPE", "Subject", "Programming practice", "PDSA timed papers", "oppe/"]);
  for (const e of oppes) index.push([e.short + " OPPE", "Subject", e.title, e.detail, e.dir + "/"]);
  return index;
}

const ROUTER = "search-index.json", SHARDS = "assets/search/";
const lines = list => "[\n" + list.map(row => JSON.stringify(row)).join(",\n") + "\n]\n";
/**
 * The files the site serves. One line of the router is one course:
 *   [name, title, detail, address, size of its file in bytes (0: no file), [[topic, address after the course's, [pattern, ...]], ...]]
 * and one line of a course's file is [kind, title, detail, address after the course's].
 * @param {string[][]} index from build() @returns {Map<string, string>} path -> text
 */
function files(index) {
  const out = new Map(), router = [];
  const dirOf = Object.fromEntries(Object.entries(courses).map(([dir, [name]]) => [name, dir]));
  for (const [name, kind, title, detail, url] of index) {
    if (kind !== "Subject") continue;
    const dir = dirOf[name];
    if (!dir) { router.push([name, title, detail, url, 0, []]); continue; }
    const own = index.filter(r => r[0] === name && r[1] !== "Subject"), at = r => r[4].slice(dir.length + 1);
    const text = lines(own.map(r => [r[1], r[2], r[3], at(r)]));
    out.set(shard(url), text);
    router.push([name, title, detail, url, Buffer.byteLength(text), own.filter(r => r[1] === "Topic").map(r => [r[2], at(r), index.patterns?.get(r[4]) || []])]);
  }
  return out.set(ROUTER, lines(router));
}
const shard = url => SHARDS + url.replace(/\/$/, "").replaceAll("/", "-") + ".json";
/** the whole index again from the files, for the checks @param {function(string): string} read */
const expand = read => JSON.parse(read(ROUTER)).flatMap(([name, title, detail, url, size]) => [[name, "Subject", title, detail, url],
  ...(size ? JSON.parse(read(shard(url))).map(([kind, t, d, at]) => [name, kind, t, d, url + at]) : [])]);

if (require.main === module) {
  const index = build(), made = files(index);
  for (const [file, text] of made) {
    fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
    fs.writeFileSync(path.join(ROOT, file), text);
  }
  const pyqCount = index.filter(r => r[1] === "PYQ").length;
  console.log(`${index.length} search entries (${pyqCount} PYQ) -> ${ROUTER} (${Math.round(Buffer.byteLength(made.get(ROUTER)) / 1024)} KB) and ${made.size - 1} course files in ${path.join(ROOT, SHARDS)}`);
}
module.exports = { courses, load, build, files, expand, ROUTER, SHARDS };
