"use strict";
/* sitemap.xml: the hub, every exam in catalog.json, the guide, the Key Ledger, OPPE, and every generated study page. */
const HOST = "https://nerdhub.tech/";

/** the paths to list, in order. files: names of the generated study pages */
function sitemapPaths(catalog, files) {
  const study = [...files].filter(f => /\/study\/.*index\.html$|\/study\/index\.html$/.test(f)).map(f => f.slice(0, -"index.html".length)).sort();
  return ["", ...catalog.ready.map(e => e.dir + "/"), "guide/", "key-ledger/", "oppe/", ...catalog.oppes.map(e => e.dir + "/"), ...study];
}

/** the sitemap for these paths. A date is kept from the old one; today is given to paths in `changed`; a page with neither has none */
function sitemap(old, paths, changed = new Set(), today = "") {
  if (new Set(paths).size !== paths.length) throw Error("sitemap.xml: a page is listed twice");
  const dates = new Map([...old.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m => [m[1], m[2]]));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + paths.map(p => {
    const date = changed.has(p) ? today : dates.get(HOST + p);
    return "  <url><loc>" + HOST + p + "</loc>" + (date ? "<lastmod>" + date + "</lastmod>" : "") + "</url>\n";
  }).join("") + "</urlset>\n";
}

module.exports = { sitemap, sitemapPaths };
