"use strict";
/** the sitemap with every catalog page in it; a page already listed keeps its place and date */
function sitemap(xml, pages) {
  const end = "</urlset>";
  const clean = xml.replace(/  <!-- catalog -->[\s\S]*?  <!-- end catalog -->\n/, "");
  if (!clean.includes(end)) throw Error("Invalid sitemap.xml");
  const missing = pages.filter(p => !clean.includes("<loc>https://nerdhub.tech/" + p + "</loc>"));
  if (!missing.length) return clean;
  const entries = missing.map(p => "  <url><loc>https://nerdhub.tech/" + p + "</loc></url>");
  return clean.replace(end, ["  <!-- catalog -->", ...entries, "  <!-- end catalog -->", end].join("\n"));
}
module.exports = { sitemap };
