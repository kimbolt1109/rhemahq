# Sync Sanctuary: browser tools, Chrome extensions and VS Code extensions

Small tools for specific jobs, from [rhemahq.com](https://rhemahq.com/).

## Moodle, OJS and 3PL invoices

- **Merge multiple Moodle XML question bank files into one import file:** [Assessment Release Pack](https://rhemahq.com/moodle-release-pack/) merges the XML, checks categories and question IDs, and writes the import file with a source receipt.
- **Turn an accepted Word manuscript into PDF, HTML and JATS XML galleys for OJS 3.5:** [OJS Galley Studio](https://rhemahq.com/ojs-galley-studio/) ([source](https://github.com/kimbolt1109/ojs-galley-studio)).
- **Reconcile 3PL warehouse invoices (CSV or Excel) and total the fees:** [Fulfillment Ledger](https://rhemahq.com/fulfillment-ledger/) keeps fee totals with line-by-line source evidence.

## Browser apps, nothing to install

| What you want to do | Tool | Free version |
|---|---|---|
| Check a freelance contract for red flags and trap clauses | [ContractRedline](https://rhemahq.com/apps/contractredline/) | Unlimited scans with all 15 rules |
| Generate a Zod, TypeScript or Pydantic schema from a CSV or JSON file | [ChaosMonkey CSV](https://rhemahq.com/apps/chaosmonkey-csv/) | First 500 rows of a file |
| Make a crossword from your own word list and clues, then print it | [Crossword Maker](https://rhemahq.com/apps/crossword-maker/) | Up to 10 entries; a separate answer-key page is paid |
| Split one PDF into separate PDFs named from the text on its pages | [Split & Name PDF](https://rhemahq.com/apps/pdf-split-namer/) | First 10 output files |
| Simulate SaaS pricing tiers and audit a pricing page | [PaywallArchitect](https://rhemahq.com/apps/paywallarchitect/) | Editor, 20-point audit and MRR simulator |
| Check product photos for a non-white background and other suppression triggers | [AlgorithmShield](https://rhemahq.com/apps/algorithmshield/) | Scores, near-white snapping; batch ZIP up to 5 images |
| Use a teleprompter under your webcam, with optional voice-synced scrolling | [TalkTrack HUD](https://rhemahq.com/apps/talktrack-hud/) | 1 playbook, sessions up to 10 minutes |
| Record a product demo in the browser and place zoom keyframes with a click | [DemoPolish](https://rhemahq.com/apps/demopolish/) | Recordings up to 45 seconds, 720p |
| Version and diff your LLM prompts like git | [PromptVault Git](https://rhemahq.com/apps/promptvault-git/) | 3 prompt repos, unlimited commits and diffs |

## Chrome extensions

| What you want to do | Extension | Free version |
|---|---|---|
| Hide API keys and secrets when you paste into ChatGPT or Claude | [EnvShield](https://chromewebstore.google.com/detail/kgnckfhndknboocolcolhonlboobplhc) | Free |
| Check a client message for scope creep and price the extra work | [ScopeCreep Radar](https://chromewebstore.google.com/detail/ghahhbfebljgdijphnpdakogdgdngmlf) | One active project |
| Audit a signup, lead or checkout form and get fixed HTML | [FormAutopsy](https://chromewebstore.google.com/detail/aephhpfjnbmbbdmoookeeflbbbnmaidd) | 3 forms per page |

## VS Code extensions

| What you want to do | Extension | Free version |
|---|---|---|
| Format nginx.conf without changing a token, and flag missing semicolons | [Safe Formatter and Linter for nginx conf](https://marketplace.visualstudio.com/items?itemName=syncsanctuary.safe-format-nginx-conf) ([source](https://github.com/kimbolt1109/safe-format-nginx-conf)) | Free, MIT |
| Format and check a Jenkinsfile | [Pipeline Syntax for Jenkinsfile](https://marketplace.visualstudio.com/items?itemName=syncsanctuary.jenkinsfile-pipeline-syntax) ([source](https://github.com/kimbolt1109/jenkinsfile-pipeline-syntax)) | Free, MIT |
| Open .xlsx, .xlsm and .ods files read-only and see formulas | [Workbook Inspector for XLSX](https://marketplace.visualstudio.com/items?itemName=syncsanctuary.xlsx-inspector) | Viewing is free |

## Working on this repository

Static product network for Rhema HQ. The hub connects Fulfillment Ledger, Assessment Release Pack, and OJS Galley Studio. Each product has its own site, workflow, and release assets.

## Run locally

- `npm install` installs the local build dependency.
- `npm test` runs the Node tests.
- `npm run build` checks JavaScript, generates the hub and product pages, and rebuilds the browser workbenches and their offline ZIPs.
- `npm run dev` serves the site locally.

GitHub Pages serves the repository root without a build step. Check in the regenerated pages and packages along with source changes. The custom domain is configured in `CNAME`.

## Source files

- Edit the hub in `src/features/hub/site.html` and `assets/home.css`. The edit sources for the product pages live under `src/features/fulfillment/`, `src/features/learning/`, and `src/features/publishing/`.
- `src/domain/` holds each product's offer, the reconciliation and release rules, and the Galley Studio format definitions. Each offer feeds both the hub and its product page. File readers are in `src/infrastructure/`.
- `scripts/build_site_pages.py` generates the legal, procurement, service, checkout and guide pages plus search metadata. Edit the generator for page copy and `assets/page.css` for their layout.
- `python -X utf8 scripts/sync_apps.py` copies each Sync Sanctuary app's site kit, hosted build and `.vsix` from the sideproject folder into `apps/` and writes `src/domain/apps/apps.json`. The page generator builds the apps pages from that file, and `src/domain/apps/pro.json` holds the Sync Sanctuary Pro checkout. Run the sync by hand when an app changes; `npm test` and `npm run build` do not run it. `.nojekyll` keeps GitHub Pages from dropping files whose names start with an underscore.
- `assets/archive-cover.webp` and the three archive still lifes provide the original artwork. `src/home-motion.js` connects native scroll to the cover, pinned gallery, chapter entrances, and download artwork. Narrow viewports show the gallery in document order, and reduced-motion visitors see the static artwork.
- `src/artifact.js` runs the three-step sample trace and handles drag, keyboard, and playback controls. `src/scene.js` renders the document sheets in 3D. Touch and WebGL-free browsers use the CSS illustration. Reduced-motion visitors can step through the same trace manually.
- `src/trace.js` draws the invoice connections in sync with scroll and keeps the chapter buttons available.
- `src/workbench.js` shares file selection, preview tables, and download controls. Ledger and Moodle each supply their own workbench and processing rules. The build produces one classic-script bundle per product so each ZIP opens from disk. Ledger includes SheetJS 0.20.3. Font licenses are in `assets/fonts/`.
- `src/track.js` buffers homepage events in memory and forwards them once a Plausible or GA4 sink is available. The site currently ships without a configured sink. Checkout attribution uses the existing Polar UTM parameters.

The checkout return page shows the reference provided in the URL. The Polar receipt remains the record of payment and license delivery. Customer validation on representative files is tracked in the portfolio launch records.

## Galley Studio release

Run `python -X utf8 scripts/package_galley_release.py ../deliverables/ojs-galley-studio` from this checkout of the site to package the five public Studio files. The production note under `src/features/publishing/sample/` includes the input DOCX and metadata, the actual PDF, HTML and JATS outputs, and the checksum manifest written by Studio. The proof page also uses a WebP rendered from the first PDF page.

After a deploy, run `python scripts/indexnow_ping.py` to preview the IndexNow body for every sitemap URL (dry run).
Then run `python scripts/indexnow_ping.py --send` to notify Bing and other IndexNow engines; it exits non-zero unless the answer is 200 or 202.
