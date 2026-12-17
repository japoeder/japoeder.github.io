# TODO: jonathanpoeder.com

## Now

Nothing open.

## Next

- 🤖 Palette follow-ups if wanted: a bloom pass on the hero, or the galaxy and brain shapes from the reference for other sections.
- 🧑 Decide whether to remove the leftover `projects/1_project` to `3_project` template pages (another author's placeholder content).

## Done

- [x] 🤖 2026-12-17: case study pages use the full width on wide screens (two-column prose, caption beside each chart) (#2177)
- 🤖 2026-12-17: Dark mode extension lock (i8l-tech 2176). Every page, including 404, the blog, news and the leftover template pages, carries `<meta name="color-scheme" content="light dark">` and `<meta name="darkreader-lock">`, so Darker, Dark Reader and Auto Dark Mode leave the site alone. The legacy `main.css` and the particle cloud review page declare `color-scheme` on their dark and pinned light themes (`light only` for Safari 27.3). No contrast tokens changed.
- 🤖 2026-12-17: IronClad, TextWave, MovieMate and SecureBank pages rebuilt with 41 inline SVG charts in place of 27 PNGs (theme colors, hover and keyboard tooltips, a table under each). New card covers, each with its own scene and color. Chart color tokens `--s0` to `--s4` in `fabric.css`, also used by TechTrack and model selection. The model selection page's precision and recall curves were drawn from too few points and are now the full curves. The generator is in the private course repo, `case_studies/notes/site_charts/`.
- 🤖 2026-12-17: SecureBank case study page (`projects/case-studies/securebank/`, six figures from the report) and its card beside MovieMate; thumbnail `projects/Images/securebank.svg`.
- 🤖 2026-12-17: Light theme declares `color-scheme: light only`, because Safari 27.3's Adaptive Dark Mode repainted it and left the hero and contact text dark on dark (it skips text over a canvas; a plain `light` does not opt out). `--muted-2` raised above 4.5:1 in both themes, and the lower hero cards now always clear the title.
- 🤖 2026-12-14: MovieMate case study page (`projects/case-studies/moviemate/`, six figures from the report) and its card beside TextWave; thumbnail `projects/Images/moviemate.svg`.
- 🤖 2026-11-14: TextWave case study page (`projects/case-studies/textwave/`, eight figures from the report) and its card beside IronClad; thumbnail `projects/Images/textwave.svg`.
- 🤖 2026-11-06: IronClad case study page (`projects/case-studies/ironclad/`, seven figures copied from the report) and its card beside TechTrack; `.case-figure img` rule added to `fabric.css` for PNG figures; the Case Studies section on `projects/index.html` was missing its closing `div` and `section`, fixed.
- 🤖 2026-10-24: Hero connector traces anchored to the card labels from the DOM instead of fixed hero fractions, so they meet the Experience and Build with me cards at every viewport; Build with me raised to the Experience row (upwork 1491).
- 🤖 2026-10-16: Light/dark toggle restored with an ice-blue light variant of the palette (navy is the default; only an explicit choice switches). Footer wireframes replaced by small particle clouds; particle ramps shifted toward blue `#3f7fcc`, mint kept for the tips.
- 🤖 2026-10-16: Navy and cyan palette site-wide, particle cloud hero (`assets/js/cloud.js`), JP favicon, charts, thumbnail and icons recolored, light/dark toggle removed (a360ab2). Teardown in `docs/vesper-motion-reference.md`; review page stays at `/labs/particle-cloud/`. The previous light and orange styling is on branch `style-light-orange` and tag `style-light-orange-2026-10-16`.
- 🤖 2026-10-15: Light and dark theme toggle in the nav on every page. Follows the OS preference until clicked, remembers the choice in the browser, no flash on load, charts and the explorer re-coloured through CSS tokens.
- 🤖 2026-10-15: Cloudflare Web Analytics on every page (5280729). Site `jonathanpoeder.com` under the i8l Cloudflare account, JS snippet install, cookieless. Dashboard: Analytics & Logs, Web analytics; it also lands in the i8l portal hosts panel. New pages get the tag from `python3 tools/add_analytics.py <token>` (token is in any page's source).
- 🤖 2026-10-15: Downloadable resume (`assets/pdf/Jonathan-Poeder-Resume.pdf`, from the 2026-09-17 PDF) linked in the nav and contact section on every page (d32422f). To update it, replace that file and push.
- 🤖 2026-10-11: TechTrack case study page and card (a7061f3).
