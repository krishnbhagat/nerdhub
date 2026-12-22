# NerdHub

An open-source, local-first study engine and visual pedagogy platform for the **IIT Madras BS in Data Science** curriculum.

Live site: **[https://nerdhub.tech](https://nerdhub.tech)**

> **Independence notice:** NerdHub is an independent, community-built open-source project. It is **not affiliated with, sponsored by, or endorsed by IIT Madras**. No institutional past exam papers or third-party scraped question banks are stored in this repository.

## Why NerdHub?

Every course gets its own **subject-native visual model** instead of generic PDF dumps:

| Subject | Visual Mental Model |
|---|---|
| **PDSA** | Topics arranged as a graph — visited, frontier, and unvisited. |
| **MLT** | Cited pen-blue notes linking concepts back to their source ideas. |
| **MAD 1** | Request-and-response framing across Flask, templates, APIs, and SQL. |
| **MLF** | Matrix transformations drawn geometrically before algebra. |
| **Java** | Stack-and-heap diagrams showing object identity and references. |
| **PDSA OPPE** | Zero-backend Python coding sandbox running locally via WebAssembly/Pyodide. |

Students study **100% free, offline-capable, and signed out by default**, with optional Google sign-in for cloud sync and a bring-your-own-key (BYO-key) AI doubt drawer.

## Curriculum Roadmap (Built vs. Planned)

| Subject | Quiz 1 | Quiz 2 | End term | OPPE | Engine |
|---|---|---|---|---|---|
| **MLT** (Machine Learning Techniques) | Built | Built | Built | — | v1 (Q1, ET) + Legacy (Q2) |
| **MLF** (Machine Learning Foundations) | Built | Built | In progress | — | v1 (Q1, ET) + Legacy (Q2) |
| **PDSA** (Data Structures & Algorithms) | Planned | Built | Planned | Starter (3 original) | Legacy + Pyodide |
| **MAD 1** (Modern App Dev I) | Planned | Built | Planned | Planned | Legacy |
| **Java** (Programming Concepts in Java) | Planned | Built | Planned | Planned | Legacy |
| **Remaining IITM BS DS courses** | Planned | Planned | Planned | Planned | Engine v1 |

## Architecture & Dual-Mode Build

This repository uses a clean **hybrid architecture** so the public codebase stays legally clean while production builds can attach optional private question packs at deploy time:

- **Standalone OSS mode (default, zero secrets required):**
  ```sh
  npm run build:oss
  python3 -m http.server -d dist 8123 --bind 127.0.0.1
  ```
  Builds the full study engine, original lessons, visual assets, OPPE Pyodide sandbox (3 original PDSA problems), and a **0-PYQ lesson-only search index**. Question/PYQ tabs hide cleanly when no packs are attached.

- **Hybrid Production mode (private packs injected at build time):**
  ```sh
  # Local pack folder
  NERDHUB_PACKS_DIR=../nerdhub-packs npm run build:hybrid

  # Cloudflare Pages (CI secret)
  # Env vars: NERDHUB_PACKS_REPO=owner/nerdhub-packs, NERDHUB_PACKS_TOKEN=<read-only PAT>
  npm run build:hybrid
  ```
  Merges question packs, generates every study page, the guide and the sitemap from that data, rebuilds the search index (`search-index.json` and one file per course in `assets/search/`) with the newest-paper lock enforced, and runs the deploy gate (`tools/lib/check-public.js`).

## Check and Ship

```sh
npm run gate                  # every check that needs no browser, as a PASS/FAIL table (CI runs this too)
node tools/ship.mjs mlf-q1    # one exam: validate, emit, study pages, search and sitemap, then the gate (needs the packs)
```

`catalog.json` is the only list of subjects and exams. After editing it, run `node tools/entries.js write`.

## Progress Export / Import

Signed-out progress lives locally in `localStorage` (`nerdhub:*`, `pdsa-q2-v1`). You can export or import a JSON snapshot anytime via the **Move your progress** widget on `/` or `/privacy.html` (`shared/progress-transfer.js`).

## Contributing & License

- See [CONTRIBUTING.md](CONTRIBUTING.md) for templates to add original lessons or original OPPE starter problems.
- See [SECURITY.md](SECURITY.md) for vulnerability reporting and privacy details.
- Dual licensed under **MIT** (code) and **CC BY-SA 4.0** (original educational content). See [LICENSE](LICENSE).
