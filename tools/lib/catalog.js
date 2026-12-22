"use strict";
const fs = require("node:fs"), path = require("node:path");
const { BANKS, slug, legacy } = require("../banks/banks");
const { siteOf } = require("../banks/lib/check-emit");

const exams = Object.values(BANKS).map(bank => {
  const { site } = siteOf(bank);
  const { short, subject: title } = site.manifest;
  return { id: bank.id, exam: bank.exam, subject: bank.subject, dir: bank.route, short, title,
    label: site.exams[bank.exam].label, pilot: bank.id === "mlt-et" };
});
const folder = path.join(__dirname, "../oppe");
const oppes = (fs.existsSync(folder) ? fs.readdirSync(folder).sort() : [])
  .filter(f => f.endsWith(".json")).map(file => {
    const id = file.slice(0, -5);
    const { short, title, detail } = JSON.parse(fs.readFileSync(path.join(folder, file), "utf8"));
    if (!slug(id) || id === "pdsa" || ![short, title, detail].every(v => typeof v === "string" && v.trim())) {
      throw Error(file + ": expected unique OPPE slug, short, title and detail");
    }
    return { id, short, title, detail, dir: "oppe/" + id };
  });
const names = new Map();
for (const e of exams) {
  const label = e.short + " / " + e.title;
  if (names.has(e.subject) && names.get(e.subject) !== label) throw Error(e.id + ": inconsistent subject name");
  names.set(e.subject, label);
}
const codes = oppes.map(e => e.short.trim().toLowerCase());
if (codes.includes("pdsa") || new Set(codes).size !== codes.length) throw Error("Duplicate OPPE display name");
const additions = [...exams.filter(e => !e.pilot), ...oppes];
const pages = additions.flatMap(e => [e.dir + "/", ...(e.subject ? [e.dir + "/study/"] : [])]);
/** the sitemap with every catalog page in it; a page already listed keeps its place and date */
function sitemap(xml) {
  const end = "</urlset>";
  const clean = xml.replace(/  <!-- catalog -->[\s\S]*?  <!-- end catalog -->\n/, "");
  if (!clean.includes(end)) throw Error("Invalid sitemap.xml");
  const missing = pages.filter(p => !clean.includes("<loc>https://nerdhub.tech/" + p + "</loc>"));
  if (!missing.length) return clean;
  const entries = missing.map(p => "  <url><loc>https://nerdhub.tech/" + p + "</loc></url>");
  return clean.replace(end, ["  <!-- catalog -->", ...entries, "  <!-- end catalog -->", end].join("\n"));
}
if (require.main === module) console.log(JSON.stringify({ exams, oppes, legacy }));
module.exports = { exams, oppes, legacy, pages, sitemap };
