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
- **Theme colour** ("theme", not "brand"): blue #2d5ddc (home hero, h1), with a lime accent (hero only). Today `--brand-color` / `--brand-accent`; `--blue` (in OKLCH) in the colour system; the accent is `--text-accent`, the topic lime made lighter where it's set (`oklch(from var(--lime) 0.893 c h)`) - a `-bright` role per hue was turned down: blue and violet can't stay vivid that light.
- **Headings:** text colour; h1 theme blue; a page's h2 has a 3px rule above it in `--topic-light` (the page's shade at 60%; `--theme-color-3` in grey / neutral topics), no underline; the home page's h2s have no rule. **Bold:** `--theme-color-5` (dark theme blue).
- **Topic colours by position:** the root `_sidebar.md` Menu items (before its `---`) take `--topic-1…9` in order - DT Courses (grey), CS (orange), Programming (lime), Game Dev (aqua), Web Dev (violet), UI Design (amber), Databases (sky), Digital Media (pink), Design Process (green). Items after the `---` are neutral. Sub-topics shift the hue from 0° (the topic colour) to +24° in the order of the topic's own menu; a grey topic's (DT Courses, most senior course first) get lighter instead, in OKLab. No hand-kept lists: reorder a sidebar and the colours follow (`core/topic.js`).
- **Page topic variables** (theme.css, a `body { }` block - they're built from the page's `--topic-shade`, which `topic.js` sets on `<body>`, so they can't live on `:root`): `--topic-tint` (the shade as a background: 40% in light, 25% in dark, `--topic-tint-strength`) and `--topic-deep` (the same hue darker in light, lighter in dark: mixed 45% in **OKLab** towards `--topic-deepen`, black / white - mixing in OKLCh towards the text colour shifted the hue, e.g. green to olive). Hero backgrounds and titles and the sidebar's group icons use them.
- **Sidebar:** see phase 8 - a topic rail plus a panel that drills down by folder.
- **Breadcrumb** (`core/breadcrumb.js`) built from the route and the parent sidebars - the manual "Home ↓ Topic ↓" chains are gone from every `_sidebar.md`. Hidden on a landing page with a hero (its one crumb repeats the panel's back link).
- **Home:** "My class" chips (top on desktop; after the hero on the DT Courses grey on phones), theme blue hero, topic cards in their colours, "More to Explore" neutral cards, a quiet footer on the ground (Digital Technologies @ Waimea College and the GitHub repo on the left, "Built with" credits with links on the right; stacked on phones).
- **Topic and sub-topic landing pages:** a hero (title, intro, Mac) tinted in the page's shade, then "Explore ..." and the cards, on the ground (no page panel). Every topic and sub-topic done (phase 8 step 6).
- **Icons:** Lucide, plus Tabler's webfont (`ti ti-*`) for brand icons - outline, like Lucide.
- **Code:** light palette in the light theme (background `--theme-color-1`), dark in the dark theme. Borders in `--code-border-color` (`--code-color-border`: `--theme-color-3` light, `--border-color` dark).
- **Code editors / runners:** the CodeMirror owns its border (1px `--code-border-color`, `--theme-color` when focused; top corners rounded). Each runner only adds what it needs below it: the toolbar / Run button and output panel draw the right, bottom and left borders (`border-top: none`), and the last one shown takes the rounded bottom corners. Containers around them (the page's `pre`, `.codapi-runner`, PRIMM's code box) draw no border or background of their own - a container's background shows past the parts' rounded corners. Output panels clip their content (`overflow: hidden`) for the same reason. Kotlin: the playground's bundled CodeMirror sets an inline `clip-path` and fades its disabled Run button - both overridden in `kotlin-runner.css`.
- **Panels:** the shell's panels (rail, sidebar, page, headings) have a hairline edge, `--box-shadow-panel` (a 1px spread shadow in `--shadow-color` at 10%: invisible on the dark ground). Heroes and menu cards sit on the ground without it. (Trialled against a faint drop shadow and nav-on-the-ground: the shadow and border trial pages stay in `_tests` (General); nav-on-the-ground's was removed - not liked.)
- **Widgets:** flat - `--plugin-wrapper-bg` a step darker than the page with a hairline border. The trace table's code panel uses `--code-border-color`, like the other code blocks. Shadows only for hover, tooltips and pop-ups (`--shadow` at 12%). `--border-radius` is 1rem.
- **Callouts:** tinted box in the type's colour, icon on a tile. GitHub's full alert set (`[!CAUTION]` added) plus our question, example, attention, danger. Colours move to the palette's status hues (see Colour system).
- **Nested radii:** inside a rounded box `--border-radius` steps down a size (`--border-radius-nested`, then xs for a box in a box) - one list of boxes in `plugin-parts.css`; a widget whose inner corners are too round gets its outer box added there. `--plugin-wrapper-radius` is gone. CLAUDE.md allows deliberate, commented token redefinitions like this.
- **Rail:** a show-menu button (`»`) under search while the panel is hidden on a page with a menu (the partner of the panel's hide button); search's tooltip names its `/` shortcut.
- **Progress bars** (animation, slides): no track, inset by the radius, rounded ends.
- **Course menus:** no `---` before the Teaching Slides group (it split the menu into two lists, each closed with Docsify's group rule: three lines). Its group heading separates it; the teaching pages now get a "Teaching Slides" crumb.
- **Easter eggs:** the trophy is a faint plain icon at the foot of the rail, above the theme toggle (intentionally hard to spot). A click opens the achievements panel - a native `popover` beside the rail (top layer, so the rail's scroll doesn't clip it); click outside / Esc / the trophy closes it; quick taps keep it open for the 5-tap console unlock. Built on `ready`: `easter.js` mounts before `rail.js` builds the rail.
- **Theme mode:** `persistTheme` also saves light / dark as `theme-mode` (`getThemeMode()`, utils); novelty themes leave it alone. Turning a novelty theme off - its secret again, or the rail's toggle, which then acts as an exit - returns to that mode.

## Colour system (agreed - next)

Trialled on `_tests/palette.md` (since removed: `_tests/colour-tokens.md` shows the real tokens). Steve's verdict: "a great palette". The plan:

- **Roles, not hues, carry the meaning.** Hue reuse is unavoidable; form and place tell them apart:
    - **Topic** (navigation): solid, the loudest colours, only in the frame - rail, panel header, heroes, h2 rule, breadcrumb. Content never uses `--topic-*`.
    - **Palette** (content parts): tints and edges, never solid tiles, only inside the page. Plugins take slots in order, never pick by name.
    - **Status** (callouts, buttons, good / warning / error): hues picked from the same set by meaning; a tint + icon-tile form that's theirs alone.
    - **Highlight:** its own tokens - a highlighter pen in light (yellow fill, amber edge), a bright yellow edge in dark.
    - **Neutrals:** named by job, with a trace of the theme blue.
- **One hue set** (OKLCH angles): the topic hues - orange 34, amber 78, lime 120, green 160, aqua 200, sky 242, violet 298, pink 350 - plus the theme blue 264 and magenta 324 in the two widest gaps.
- **Palette slots** (busiest first: little status meaning, ~100° apart, neighbours ≥96° apart): 1 aqua, 2 violet, 3 orange, 4 green, 5 magenta, 6 amber, 7 sky (late: near the link blue), 8 pink, 9 lime (late: olive fills in light; the hero's accent), 10 blue (the theme blue).
- **Roles per hue** (same lightness and chroma for every hue, per theme; values from the trial page):
    - `fill` - small chips, badges, icon tiles; text in a per-theme fill ink (white in light, dark in dark). Light L 0.55 C 0.17, dark L 0.72 C 0.15. Light-theme nudge: aqua -0.04, green -0.03 (cool hues look lighter; white text then passes 4.5).
    - `tint` - a part's background: the fill mixed into the page bg, 12% light / 20% dark.
    - `soft` - headers, hover: 24% light / 34% dark.
    - `edge` - borders, lines, arrows: light L 0.60 C 0.16, dark L 0.68 C 0.14 (3:1 on the page).
    - `ink` - text and icons on the page: light L 0.46 C 0.14, dark L 0.84 C 0.11 (4.5:1).
    - The theme blue gets the same roles (replacing most of `--theme-color-0…8`).
- **Status hues:** note blue, tip green, important violet (as GitHub), warning amber, attention pink, danger / caution orange, question aqua, example lime. Callouts: tile = fill, icon = fill ink, title = ink, box = tint.
- **Neutrals** (by job): ground, page, widget, sunken, line, border, muted text, text - OKLCH chroma ~0.005-0.015 at hue 260. Values on the trial page.
- **Naming** (agreed; demo with every token and a contrast check: `_tests/colour-tokens.md`). Three tiers - colours defined first, uses set from them, components read the uses (the usual design-token pattern: Material, Primer, Atlassian):
    - **Tier 1, colours** (theme.css only - nothing else reads them):
        - Frame colours, as now in both themes: `--orange --amber --lime --green --aqua --sky --violet --pink` (the topic colours), `--blue` (#2d5ddc, the theme blue), `--black` / `--white` (text on them).
        - Palette roles per hue: `--<hue>-fill / -tint / -soft / -edge / -ink` for all ten hues (magenta and blue included), from the per-theme settings `--fill-l / -c`, `--edge-l / -c`, `--ink-l / -c`, `--tint`, `--soft` and the hue's angle. Tints / softs mix the fill into the page grey **in OKLab** (OKLCh drags the hue towards the grey's angle: lime came out pink).
        - Greys `--grey-0…7`, furthest from the text to the text (the approved neutrals, per theme); `--yellow-fill / -edge` for the highlight.
    - **Tier 2, uses** (theme.css; plugins read only these): `--<bg|text|border>-<meaning>[-soft|-fill]`, the suffixes being tier 1's role words - `--bg-x` = tint, `--bg-x-soft` = soft, `--bg-x-fill` = fill, `--border-x` = edge, `--text-x` = ink.
        - Meanings: status (`note tip important warning attention danger question example good error`), `palette-1…10` (slot order above), `theme`, `highlight`.
        - Neutral jobs: `--bg-ground / -page / -widget / -sunken` (the one per-theme mapping: dark's ground and sunken sit below the page), `--border-line` (dividers, hairlines), `--border` (inputs), `--text`, `--text-muted`, `--text-on-fill` (white in light, the page grey in dark).
        - Frame: `--bg-theme-fill` (hero) + `--text-on-theme` (white), `--text-title` (h1, the theme blue), `--text-accent` (hero lime); `--bg-topic-fill` (rail tiles, cards) + `--text-on-topic` (black), `--bg-topic` (hero tint), `--border-topic` (h2 rule), `--text-topic` (hero titles, group icons) - today's `--topic-shade / -tint / -light / -deep` formulas, renamed, still on `body`. `topic.js` keeps giving out `--topic-1…9`, now set from tier 1 (`--topic-2: var(--orange)`; `--topic-1`, the courses' grey, as now).
        - "theme", not "brand": not a business site. `--brand-*` is renamed.
    - **Tier 3, components:** a component's own variables in its own CSS (Docsify's pattern, `--<component>[-<part>]-<property>`), set from tier 2 per variant; its rules read only those. E.g. `.callout.note { --callout-bg: var(--bg-note); --callout-icon-bg: var(--bg-note-fill); --callout-title-color: var(--text-note); }`. Button hover: `color-mix(in oklab, var(--butt-action-color), var(--text) 15%)` once in buttons.css - darker in light, lighter in dark (the dark theme-blue Reset's white text drops to 4.3 - accepted).
    - **Docsify's names become outputs**, set once from tier 2 (`--color-bg: var(--bg-page)`, `--color-text: var(--text)`, `--theme-color: var(--text-theme)`, `--border-color: var(--border-line)`, `--mark-bg: var(--bg-highlight)`); our CSS stops reading them, `--color-mono-*` and `--theme-color-N` included. Size tokens (`--font-size-*`, `--border-radius`, `--space-*`) stay as they are.
    - Why a new scheme: Docsify's colour names mix two word orders (`--color-bg` / `--border-color`) and two differently numbered scales (`--color-mono-1…9`, `--theme-color-1…8`), and ours added more (`-back-color` vs `-bg`, `--butt-` vs `--button-`, "ink" meaning text *on* a fill).
- **Steps:**
    1. ~~Tokens into `theme.css`~~ (done): tiers 1 and 2 beside the old tokens; `--topic-2…9` set from the frame colours; `--brand-*` gone (hero and h1 read tier 2; the speech bubbles and the home footer's icon hover read `--blue` / `--orange` as fixed looks - `--brand-accent-2` was exactly `--orange`). `_tests/colour-tokens.md` reads the real tokens and names every tier 2 token in full (the CSS lint counts that as a read until plugins use them). Keep every test page until Steve says otherwise (palette.md, panel-ground.md and _components.md removed, Dec 2026); `topic.md` was removed (covered by palette / colour-tokens).
       - For step 2: the tier 2 topic uses are declared on `body` (one shade per page), but rail tiles and topic links get their colour per element - `topic.js` / `rail.js` set `--topic-color` / `--topic-ink` inline. Decide then whether the scripts set the tier 2 names directly.
    2. Move plugins over a family at a time: structures, hierarchies, requests first (the main palette users), then callouts, highlight users (tables, code lines), buttons' state colours.
       - Pattern (in CLAUDE.md): each plugin's colours are one block of tier 3 vars on its root, named for the part (`--hierarchy-item-bg`), set from tier 2; rules read only those.
       - ~~Structures, hierarchies, requests~~ (done): parts are tint + 2px edge + soft heading + ink title (hierarchy items got the edge too; solid fills with white text were tried and rejected - white fails on dark's bright fills). Levels / end-points go in palette order, slot 1 (aqua) first. Top level: hierarchy keeps the theme blue; structure's outer box is neutral (widget grey, `--border` edge, `--bg-sunken` heading bar) - palette slot 1 at the top was tried and rejected. Structure items are in the nested radii list, so corners step down per level.
       - ~~Callouts, highlight users, buttons~~ (done): callouts set `--callout-bg / -title-text / -icon-bg` per type (caution = danger). Highlight: edges / rings / icons `--border-highlight`, tints `--bg-highlight`, text the new `--text-highlight` (amber ink in light). Buttons: normal and selected toggle = theme fill + white; Go / Reset / Stop = good / warning (amber, kept) / error fills + `--text-on-fill`; hover one rule (15% towards `--text`); disabled = own colour 35% into the page + `--text-muted`; toggle track `--bg-sunken` (kept, though near-black in dark). buttons.css matches Docsify core's `button:not([type]) { color: inherit }` so button text colours apply. Left: plugins' own names like `--table-highlight-color` (only values changed); frequency.md no longer mentions `--highlight-color`; p-np's tabs use the old palette (fail in dark, as before).
       - ~~Topic colours~~ (done): topic.js / rail.js only mark classes (`.topic .topic-<slot>` / `.topic-neutral`, `.topic-shaded` + `--topic-step`, `.own-menu`); theme.css turns them into `--topic-color / -shade / -ink / -panel-color` and the tier 2 topic uses on each marked element. Slot 1's colour is the grey (theme.css owns both): colours go by menu position, so no menu marker is needed.
    3. ~~Widget surfaces~~ (done; trial page `_tests/surfaces.md`). Every plugin the same for now, adjusted one by one later:
       - Levels (Material / Primer / Atlassian: nesting steps towards the text - darker in light, lighter in dark): widget box `--bg-widget` + `--border-widget` hairline; panel in it `--bg-panel` + hairline; panel in a panel back to `--bg-widget`; stats are panels; wells `--bg-well` (inputs, output, registers, drag-drop items) with `--border`; code editors keep the code colours (`--code-color-border` is `--border` in dark). Full-width control bars / footers stay on the widget (hairline above), not panel-coloured.
       - Text: `--text`, muted only for hints, units and status lines (panel titles and stat labels are `--text`).
       - Buttons and toggle thumbs `--butt-height` (2rem); toggle track 1px padding, `--bg-sunken` on the page, `--bg-well` in a widget (`--butt-segments-bg`, set by plugin-parts.css); toggle groups fit their content. Selects get a chevron in the text colour (base.css) - a plugin setting the `background` shorthand on a select loses it.
       - Left for the hue pass: plugins' own palette / status names (`--palette-color-N`, `--color-good / warning / attention`, `--error-color`) and tints mixed from `--color-mono-min / max` (exchange parties, quiz right / wrong, mermaid nodes, database tables). Left for step 4: site chrome (sidebar, rail, home, breadcrumb, tooltips). code.css / codemirror.css wait for code colours to tier 2.
       - ~~Code colours~~ (done; kept the Catppuccin-based look): the eight syntax hues are one recipe in theme.css, `oklch(var(--code-ink-l) var(--code-ink-c) <angle>)`, with code-ink settings per theme (dark 0.78 / 0.15, light 0.48 / 0.17: richer than `--ink`; aqua sets the light limit, 4.7) and the palette's angles where they match (aqua 200, blue 264, violet 298, pink 350), their own for red 25, orange 60, yellow 105, green 140 (the palette has no red or yellow). The greys stay hex; light muted is `#656a73` (4.5). Light background `--bg-theme` (pale blue, chosen over neutral and the well), border halfway between `--border-theme` and `--bg-theme`. Plugins read the code roles in code.css (`--code-fg / bg / border-color`, `--code-hl-*`, `--code-control-info-color`, `--code-warning-color`, now the code yellow), not the hues; `--code-color-dark` removed. Still reading hues, as their own languages' palettes: cpu-sim (instructions, labels, registers, memory, numbers), pseudo-highlighter, mermaid, codemirror's extra tokens - look at them in the hue pass. The `--code-color-*` names stay (a rename to `--code-<hue>` was judged not worth the churn). Demos of code inside each plugin: `_tests/code.md`.
       - ~~Tables~~ (done; widget-like, as shadcn / Stripe): small rounded box (`--border-radius-s`), `--bg-widget`, `--border-widget` hairlines on rows and columns, header `--bg-theme-soft` with `--text-theme`; hover a 6% theme tint for rows / columns, 12% for the cell (was a full soft fill). Inside another box (`.plugin-wrapper`, `.callout`) the table is a well (`--bg-well`). Highlights: yellow outlines, no fills; corner cells follow the rounded corners. Plugin tables follow it: trace table (current row and line `--bg-highlight`; hovering a code line lights its revealed rows, hovering a row lights that row and its line; the current step's highlight steps aside meanwhile), logic tables (firmer `--border` line under the header and left of the output; 1s semi-bold theme ink, 0s muted, no fills; off wires / inputs `--border`). Database schema tables keep their own colours (agreed).
    4. Point Docsify's names at tier 2, then phase 9: delete `--palette-color-N(-dark)`, `--secondary-color-*`, `--color-good / important / warning / attention`, `--brand-*`, the old topic tone names and `--highlight-color` once unused.
- **Accessibility:** equal lightness means red-green colour blindness can't separate orange / green / aqua by colour alone - labels or icons carry meaning in diagrams.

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

- **Colour system, what's left** (in order; check each with `node tools/css/contrast.js`):
    1. **Hue pass** - mostly done (a commit per family). Decided: language highlighting (mermaid, cpu-sim, pseudo) keeps the code hues - mermaid's node backgrounds are now the code hue 20% into `--bg-page` (OKLab), its errors `--*-error`; the demo form stays inverted (`--text` box, `--bg-page` text, violet edge mixed 40% towards `--bg-page`); light accent-2 stays as it is. Both accents have tint, soft, fill and edge (accent: lime tint / soft, frame lime fill, edge the frame lime in dark and `--lime-edge` in light; accent-2's fill the frame orange), with `--text-on-accent` (black) on the fills. img-notes, unicode-lucide's icons, the animation glow (`--anim-mark`) and `_tests/frequency.md` moved too. Novelty themes (easter.css) change tier 1 only: candy and 90s share theme.css's light block (`:root:is([data-theme="light"], [data-theme="candy"], [data-theme="90s"])`), retro the dark one; each sets its greys, hue settings, theme blue and topic colours: 90s the 16 VGA colours (heroes untinted, no sub-topic shades), retro greens on black (no sub-topic shades; square corners and bright green `--border-*` / panel lines, tier 2 overrides; one-column heroes, its images hidden; the rail's mascot is the original Mac's happy icon, neutral menu cards edged in green), 90s white text on its dark topics (blue, purple, green) and its forced link colours skip the cards and rail tiles, candy pastels with navy text. Contrast is not checked in novelty themes. They keep `--theme-color` / `--secondary-color` for the chrome until step 4. Left: the chrome uses (pagination, site-search, tooltips) for step 4. To look at:
        - Candy: green tints mixed into its pink base come out grey (the tip callout); its note callout is the theme pink. Retro keeps the topic colours on the rail.
        - Mermaid in dark: the sequence actors keep Mermaid's pale lavender, and a subgraph's title is nearly invisible.
        - Asides now follow the callout meanings' colours.
        - Animation named colours map to the nearest new hue's line colour, so `blue` is now the theme's blue; cheat-sheet swatches redone.
        - Database schema tables: header palette-N soft, second header row / hover its tint.
       Then remove the old names in theme.css (Phase 9). The agreed mapping, for reference:
        - `--palette-color-N` → `palette-N` by number (slots are taken in order; blue, the theme's hue, comes last). Exceptions: big-o-chart's curves run cool to warm, so map them by hue (the slowest can be red); the forms demo's blue accent → theme.
        - `--color-good` → good, `--color-warning` → warning, `--color-attention` → danger (or error where it marks an error), `--error-color` → error. Error and danger are **red**: an extra hue, not a topic one, off the recipe (at the shared lightness and chroma it's salmon) - `--red-fill / -edge / -ink` set per theme, tint / soft mixed as the others.
        - `--color-important`, `--highlight-color` (the old yellow) → highlight, not the new important (violet).
        - `--secondary-color*` (the old tan / orange accent) → **accent-2**: `--bg-accent-2(-soft)`, `--border-accent-2`, `--text-accent-2` - the frame orange (bright) in dark, `oklch(from var(--orange) 0.54 c h)` in light (passes as text); no -fill. Site chrome uses (pagination, search, tooltips, file trees) may move to theme / neutral in step 4 instead.
        - Each use takes its role: text → ink (`--text-x`), solid background → `--bg-x-fill`, line → `--border-x`, a light mix → tint / soft.
    2. **Step 4: Docsify's names and the site chrome** - sidebar, rail, home, breadcrumb, tooltips, links (github-repo's title fails in dark), heading colours (a flash card heading fails in dark).
    3. **Per-plugin adjustments** - every plugin got the same surfaces for now (step 3); tune each one after.
    4. **Phase 9 clean-up** (below).
- Selects: the open option list is drawn by the browser (its highlight colour can't be styled); Chrome's customisable select (`appearance: base-select`) could, later.
- Kotlin blocks: the playground's fold button (shows the hidden `fun main` wrapper) sits on the top border at 10% opacity, a small pill in dark - kept.
- Touch: a tap fires the mouse events hover uses, so the trace table's linking works by tap (checked with touch emulation); plain table row hover relies on the browser keeping `:hover` after a tap - check on a real phone.
- Tables in callouts get the well colour, untested (no example yet).
- The rail needs a window 914px tall to fit without scrolling; shorter, it scrolls with fades - accepted.
- **Phase 9, clean-up** (confirm each removal): the old `--palette-color-*`, `--secondary-color*`, `--color-good / warning / attention / important`, `--highlight-color` (`--error-color` already gone) once forms, mermaid and the chrome are off them; anything else the new layout replaced.

## Checks

As in `.claude/CLAUDE.md`: `node tools/css/lint.js` must be clean; puppeteer the `_tests` pages for page errors and screenshots. Headless Chrome doesn't paint focus states - check those in a real browser.
