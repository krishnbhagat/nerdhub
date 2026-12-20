/* Print the site data as JSON for the Python checks. */
"use strict";
const { loadData } = require("./load_data.js");
const A = loadData().APP;
process.stdout.write(JSON.stringify({ manifest: A.manifest, topics: A.topics, packs: A.packs, refreshers: A.refreshers }));
