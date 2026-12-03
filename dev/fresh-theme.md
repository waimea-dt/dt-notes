# Fresh Theme - Handoff Notes

Redesign of the site on the `fresh-theme` branch. Read this before carrying on. Delete it (and its line in `.claude/CLAUDE.md`) once the branch is merged.

- Design canvas: https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q (artboards Home8d, Mobile*; the rail: https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q#page-rail-design)
- Palette explorer: https://claude.ai/artifact/Fvf1HGnivfH1gR6oJLbdpE
- Inspiration (Dribbble): https://dribbble.com/shots/26411864-Online-Course-Student-Dashboard

## Decisions

- **Light theme by default**, dark via the toggle. Fonts: Figtree, IBM Plex Mono.
- **Shell:** rail, sidebar and page are rounded panels on a grey ground (`--color-ground`). The page's headings ("On this page") get their own panel on the right at 1600px and wider; narrower, they stay under the current page in the sidebar.
    - **Gaps:** `--space-m` everywhere - at the window's edges and between every pair of panels (rail, sidebar, page, headings). Once the page reaches its max width it centres, the extra split evenly either side.
    - **Scrollbar:** `--sidebar-scrollbar` is the page's real scrollbar width (0 for overlay scrollbars), measured by `core/sidebar-scroll.js`, so the headings panel clears it exactly (a guessed 1rem made it touch the page).
- **Brand:** `--brand-color` #2d5ddc (home hero, h1), `--brand-accent` lime (hero only).
- **Headings:** text colour; h1 brand blue; a page's h2 has a 3px rule above it in `--topic-light` (the page's shade at 60%; `--theme-color-3` in grey / neutral topics), no underline; the home page's h2s have no rule. **Bold:** `--theme-color-5` (dark theme blue).
- **Topic colours by position:** the root `_sidebar.md` Menu items (before its `---`) take `--topic-1…9` in order - DT Courses (grey), CS (orange), Programming (lime), Game Dev (aqua), Web Dev (violet), UI Design (amber), Databases (sky), Digital Media (pink), Design Process (green). Items after the `---` are neutral. Sub-topics shift the hue from 0° (the topic colour) to +24° in the order of the topic's own menu; a grey topic's (DT Courses, most senior course first) get lighter instead, in OKLab. No hand-kept lists: reorder a sidebar and the colours follow (`core/topic.js`).
- **Page topic variables** (theme.css, a `body { }` block - they're built from the page's `--topic-shade`, which `topic.js` sets on `<body>`, so they can't live on `:root`): `--topic-tint` (the shade as a background: 40% in light, 25% in dark, `--topic-tint-strength`) and `--topic-deep` (the same hue darker in light, lighter in dark: mixed 45% in **OKLab** towards `--topic-deepen`, black / white - mixing in OKLCh towards the text colour shifted the hue, e.g. green to olive). Hero backgrounds and titles and the sidebar's group icons use them.
- **Sidebar:** see phase 8 - a topic rail plus a panel that drills down by folder.
- **Breadcrumb** (`core/breadcrumb.js`) built from the route and the parent sidebars - the manual "Home ↓ Topic ↓" chains are gone from every `_sidebar.md`. Hidden on a landing page with a hero (its one crumb repeats the panel's back link).
- **Home:** "My class" chips (top on desktop; after the hero on the DT Courses grey on phones), brand hero, topic cards in their colours, "More to Explore" neutral cards, a quiet footer on the ground (Digital Technologies @ Waimea College and the GitHub repo on the left, "Built with" credits with links on the right; stacked on phones).
- **Topic and sub-topic landing pages:** a hero (title, intro, Mac) tinted in the page's shade, then "Explore ..." and the cards, on the ground (no page panel). Every topic and sub-topic done (phase 8 step 6).
- **Icons:** Lucide, plus Tabler's webfont (`ti ti-*`) for brand icons - outline, like Lucide.
- **Code:** light palette in the light theme (background `--theme-color-1`), dark in the dark theme. Borders in `--code-border-color` (`--code-color-border`: `--theme-color-3` light, `--border-color` dark).
- **Code editors / runners:** the CodeMirror owns its border (1px `--code-border-color`, `--theme-color` when focused; top corners rounded). Each runner only adds what it needs below it: the toolbar / Run button and output panel draw the right, bottom and left borders (`border-top: none`), and the last one shown takes the rounded bottom corners. Containers around them (the page's `pre`, `.codapi-runner`, PRIMM's code box) draw no border or background of their own - a container's background shows past the parts' rounded corners. Output panels clip their content (`overflow: hidden`) for the same reason. Kotlin: the playground's bundled CodeMirror sets an inline `clip-path` and fades its disabled Run button - both overridden in `kotlin-runner.css`.
- **Widgets:** flat - `--plugin-wrapper-bg` a step darker than the page with a hairline border. Shadows only for hover, tooltips and pop-ups (`--shadow` at 12%). `--border-radius` is 1rem.
- **Callouts:** tinted box in the type's colour, icon on a tile; note blue, tip green.
- **Course menus:** no `---` before the Teaching Slides group (it split the menu into two lists, each closed with Docsify's group rule: three lines). Its group heading separates it; the teaching pages now get a "Teaching Slides" crumb.
- **Easter eggs:** the trophy is a faint plain icon at the foot of the rail, above the theme toggle (intentionally hard to spot). A click opens the achievements panel - a native `popover` beside the rail (top layer, so the rail's scroll doesn't clip it); click outside / Esc / the trophy closes it; quick taps keep it open for the 5-tap console unlock. Built on `ready`: `easter.js` mounts before `rail.js` builds the rail.
- **Theme mode:** `persistTheme` also saves light / dark as `theme-mode` (`getThemeMode()`, utils); novelty themes leave it alone. Turning a novelty theme off - its secret again, or the rail's toggle, which then acts as an exit - returns to that mode.

## Done (phases)

1. Tokens, fonts, light default
2. Topic colours from sidebar order, Game Dev / Digital Media stubs, folder reorganisation
3. Shell: panels on the ground colour
4. Drill-down sidebar (+ details: collapsible groups, section label, dots, guide lines)
5. Breadcrumb, manual chains removed
6. Home page
7. Content sweep - **in progress**

## Phase 8: topic rail (CS and Programming done first, as the model for the other topics)

Docsify's own features wherever they fit; new code only for the rail.

**Decisions**

- **Rail** on every page: mascot (home), search, the topic tiles, plain icons for the items after the root menu's `---`, the easter eggs' trophy and the theme toggle at the bottom. A pip beside the current topic's tile. Built from the root `_sidebar.md` (no hand-kept list).
- **Panel** = Docsify's `.sidebar`, drilling down by folder (Docsify's own per-folder `_sidebar.md`):
    - A topic's `_sidebar.md` lists its sub-topics (links to their folders; a tile and a chevron each) plus any loose topic pages.
    - A sub-topic's `_sidebar.md` lists its groups and pages; deeper folders without one (`python/basics/`) fall back to it. A sub-topic with no `_sidebar.md` (`cs/data-rep/`) shows the topic's menu.
    - Header: the menu's icon on a tile in its colour (as on its row in the topic's menu) and its name - together a link to the menu's landing page - a "‹ Topic" link back to the topic's landing page when it's a sub-topic's menu, and the hide button (Docsify's own toggle; the page widens). `topic.js` sets `--topic-name`, `--topic-panel-color`, `data-menu-icon`, `data-menu-home`, `data-menu-parent(-name)` from the sidebar files; `rail.js` draws them. Routes are matched without `.md` (the rail links `/_glossary.md`).
    - Group headings = unlinked items, bold, never fold, a rule above each in the menu's colour (Docsify's own `--sidebar-group-border` / `-spacing`: its group rule beats a plain `border-top`), icons in `--topic-deep`. Pages indented. Current page = ink pill (kept on purpose: a clear "you are here").
    - The menu fades at an end with more to scroll to, instead of a scrollbar (`core/sidebar-scroll.js`), and scrolls the current page into view.
    - (Tried and dropped: one sidebar per topic with sections opening in place - the other sections were clutter.)
- **Tiles:** every tile goes to its topic's home page and opens the panel. The panel's hide button (or Docsify's `\` shortcut) hides it. Search opens the panel and focuses the search box. The rail sits in front of the panel as it slides.
- **Home:** panel closed, tiles are plain links (the topic cards are already there).
- **"On this page":** its own panel only on very wide screens; narrower, folded back under the current page in the panel.
- **Phones:** Docsify's drawer holds the rail and the panel as one sheet (no gap, a hairline between; the rail fades with the panel). Docsify's toggle is the menu button (top left; back only once the drawer has slid away) and, open, the dimmed strip beside the drawer (tap to close). A page or heading link closes the drawer; a folder link (tile, sub-topic, back link) keeps it open on the new menu (`rail.js`). Smaller rail tiles, no search button (the box is right there); the rail scrolls with fades if it still doesn't fit.
- **Hover / current on the rail:** a pip beside the tile - two-thirds tall for the current topic, a faint third on hover. No outlines.
- **First load on the home page:** the panel is shut before the page shows, with no transitions until `body.ready` (no flash).
- **Breadcrumb:** unchanged (route + parent sidebars + the current page's group) - it works with the drill-down menus.
- **Root pages** (`/_glossary`, `data-root-page` from `topic.js`): the panel shows the page as a group heading over its headings. A root page the root menu doesn't list (`mac.md`, `_404.md`) has no menu: the panel closes, as on the home page (`rail.js`).
- **Single-computer pages** (`mac.md`, `data-computer-page`): the page panel keeps its margins and fills the window's height.

**Steps**

1. ~~Spike~~ (done, Programming + Python merged, served from the test script):
    - The parent-sidebar fallback works. Each page first asks for the missing sub-folder sidebars (small 404s, not cached); kept as plain Docsify. If deep pages ever lag, Docsify's `alias` can point them at the topic's sidebar in one regex (keep `courses/` out: its courses have their own sidebars).
    - Nested linked sections do **not** collapse in 5.1: every section shows open. A few lines of JS must close the sections off the current path and toggle them (repurpose `sidebar-groups.js`).
    - The page's headings already fold in under the current page (`subMaxLevel`), and the breadcrumb still works unchanged.
2. ~~Sidebars~~ (done): CS and Programming drill down by folder - the topic's menu lists sub-topics, each sub-topic has its own `_sidebar.md`.
3. ~~Panel styles~~ (done): group headings, ink pill, the menu's name as the header (`--topic-name`, was `--topic-section`), headings panel from 1600px.
4. ~~Rail~~ (done): `core/rail.js` + `core/rail.css`, `_tests/rail.md`. It builds the panel header (topic name + hide button) too, and opens / closes the panel by clicking Docsify's own toggle button (hidden on wider screens). Sub-topic landing pages (complexity, encryption, formal-langs, kotlin, python, scratch) got heroes tinted in their shade. The theme toggle moved into the rail; the sidebar's branding is gone (the mascot is the home link). `fetchSidebarLinks` (utils) returns a sidebar's links in their `---` groups; `fetchSidebarMenu` is its first group.
5. ~~Phone drawer~~ (done): menu button, tap-to-close, link behaviour, one sheet, the rail fitting / fading. Tested headless at phone sizes only - check on a real phone.
6. ~~Other topics~~ (done), each as CS / Programming: a sub-topic folder has its own `_sidebar.md`; its landing page has a hero (`<header class="topic-hero">`: h1, intro, `<speak>` Mac) + "## Explore ..." over `<menu>` cards, one per menu group. Where the landing page was itself a content page, the content moved to its own page (as `python/python.md`).
    - Web Dev: its sidebars were already split; Front-End / Back-End are only group headings in its menu (no folders), so the back link needed no change. `parseSidebarLinks` now reads links under group headings too (it only read top-level ones, so Web's sub-topics got no tiles, shades, panel name or breadcrumb crumb), and `findSubtopic` counts only folder links.
    - Media: heroes + cards; content moved to `design/good.md`, `graphics/graphics.md`, `3d-model/3d-model.md`, `animation/wick.md`.
    - Databases: SQL split out to `db/sql/_sidebar.md` (content to `db/sql/sql.md`), listed as a sub-topic in the topic menu.
    - UI Design and The Design Process have no sub-folders; Game Dev and Data Representation are stubs; Courses read fine in the drill-down. Headless screenshots of each (both themes, desktop + phone) were clean.
    - Sub-topic names in the panel header and breadcrumb come from the menu label, taglines included ("HTML for Content"), as plain text: the header is CSS `content`, so no italic there.

## Next

- **Check the flat widgets** (`node` puppeteer screenshots of `_tests/_smoke`, both themes): commit 6c4e78e removed resting shadows and darkened the widget tint. Plugins that draw their own box (slides, animation, flash cards, cpu-sim, `sim-block`, quizzes, cards) may now need a hairline border too - not yet checked.
- Dark theme pass of the whole smoke page after the radius / flat changes - including the code runners (borders only checked in light).
- Code runners not yet checked after the border rework: PRIMM with a Kotlin or JS runner, and the other code-block plugins (web-playground, python-test, rolling-code). The trace table's code panel has a grey widget border, not `--code-border-color` - make it match?
- **Panel contrast:** the panels' edges are faint on the ground (`#f1f2f4` vs white, ~1.1:1). Three trials, side by side in `_tests` (General): **Panel Shadow** (5% two-layer shadow), **Nav on the Ground** (rail, menu and headings on the ground, the page the only white panel - as in the Dribbble shot) and **Panel Border** (a 1px hairline, text at 8-10%, drawn as a spread shadow). Pick one in a real browser (and on a projector), build it into the CSS properly, then delete the three test pages and their sidebar entries.
- The rail now needs a window 914px tall to fit without scrolling (847px before the trophy); shorter, it scrolls with fades. If 900px screens matter: the trophy at the theme toggle's 2rem and a tighter foot saves ~12px.
- Phone panel is narrow (~255px on a 400px phone): long names wrap (sooner now the header has its icon tile); the back link wraps on very narrow phones.
- **Phase 9, clean-up** (confirm each removal): the old `--palette-color-*` and `--secondary-color` (tan) still used by em, pagination and some plugins; anything else the new layout replaced.
    - Search: Docsify 5.1's search indexes heading titles as raw markdown (`token.text`), so `**` / `*` / `_` show in result titles and mid-word bold (`## **P**redict`) doesn't match "predict". Body text is plain. Fix: strip the markers from titles before indexing (no config or hook for it - check how to reach the plugin's index first).

## Checks

As in `.claude/CLAUDE.md`: `node tools/css/lint.js` must be clean; puppeteer the `_tests` pages for page errors and screenshots. Headless Chrome doesn't paint focus states - check those in a real browser.
