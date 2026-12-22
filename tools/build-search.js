#!/usr/bin/env node
/* Regenerate search-index.json.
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
const { exams, oppes } = require("./lib/catalog");
const v1 = new Set(exams.map(e => e.dir));
const courses = {
  ...Object.fromEntries(exams.map(e => [e.dir, [e.short + " " + (e.pilot ? "Endterm" : e.label), e.title]])),
  mlt: ["MLT Quiz 2", "Machine Learning Techniques"],
  mlf: ["MLF", "Machine Learning Foundations"],
  pdsa: ["PDSA", "Programming, Data Structures and Algorithms"],
  java: ["Java", "Programming Concepts using Java"],
  mad1: ["MAD 1", "Modern Application Development I"]
};

/* what the pages load: a finished build is complete; this repository needs the packs beside it */
let opened;
const siteTree = () => (opened ||= openTree(ROOT, rootIdx >= 0 || publicOnly ? null : packsDir()));

/** one course as its page loads it, and the ids of its newest paper; noPyqs leaves every past question out */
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

  if (noPyqs) return { rows, reserved: new Set() };

  const questions = rows.flatMap(r => r.qs);
  let hidden;
  if (v1.has(dir)) {
    const papers = new Map();
    for (const q of questions) {
      const date = paperTime(q.date);
      if (!Number.isFinite(date) || date !== paperTime(q.paper) ||
          (papers.has(date) && papers.get(date) !== q.paper)) {
        throw Error(dir + " " + q.uid + ": ambiguous paper date or label");
      }
      papers.set(date, q.paper);
    }
    if (papers.size < 2) throw Error(dir + ": need two papers for unseen protection");
    const newest = Math.max(...questions.map(q => paperTime(q.date)));
    if (!Number.isFinite(newest)) throw new Error("Missing paper date");
    hidden = questions.filter(q => paperTime(q.date) === newest).map(q => q.id);
  } else {
    run(data + "backtest.js");
    hidden = (box.BACKTEST || api.backtest).items.map(q => q.latestId);
  }
  const reserved = new Set(hidden.map(String));
  if (!reserved.size || questions.filter(q => reserved.has(String(q.id))).length !== reserved.size) {
    throw new Error("Check newest paper for " + dir);
  }
  return { rows, reserved };
}

const clean = value => String(value || "")
  .replace(/!\[([^\]\n]*)\]\([^)\n]*\)/g, "$1")
  .replace(/<\/?[a-z][^>]*>|https?:\/\/\S+|\[ADDED\]/gi, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[$*`\\{}]/g, "").replace(/\s+/g, " ").trim();

function build(tree = siteTree(), noPyqs = publicOnly) {
  const index = [];
  for (const [dir, [name, full]] of Object.entries(courses)) {
    const { rows, reserved } = load(dir, tree, noPyqs);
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
  index.push(["OPPE", "Subject", "Programming practice", "PDSA timed mocks", "oppe/"]);
  for (const e of oppes) index.push([e.short + " OPPE", "Subject", e.title, e.detail, e.dir + "/"]);
  return index;
}

const serialize = index => "[\n" + index.map(row => JSON.stringify(row)).join(",\n") + "\n]\n";
if (require.main === module) {
  const index = build();
  const outPath = path.join(ROOT, "search-index.json");
  fs.writeFileSync(outPath, serialize(index));
  const pyqCount = index.filter(r => r[1] === "PYQ").length;
  console.log(`${index.length} search entries (${pyqCount} PYQ) -> ${outPath}`);
}
module.exports = { courses, load, build, serialize };
