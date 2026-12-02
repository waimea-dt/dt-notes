# Fresh Theme - Handoff Notes

Redesign of the site on the `fresh-theme` branch. Read this before carrying on. Delete it (and its line in `.claude/CLAUDE.md`) once the branch is merged.

- Design canvas: https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q (artboards Home8d, Mobile*; the rail: https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q#page-rail-design)
- Palette explorer: https://claude.ai/artifact/Fvf1HGnivfH1gR6oJLbdpE

## Decisions

- **Light theme by default**, dark via the toggle. Fonts: Figtree, IBM Plex Mono.
- **Shell:** sidebar and page are rounded panels on a grey ground (`--color-ground`). The page's headings ("On this page") get their own panel on the right at 1280px and wider; narrower, they stay under the current page in the sidebar.
- **Brand:** `--brand-color` #2d5ddc (home hero, h1), `--brand-accent` lime (hero only).
- **Headings:** text colour; h1 brand blue; h2 underline in `--border-color`. **Bold:** `--theme-color-5` (dark theme blue).
- **Topic colours by position:** the root `_sidebar.md` Menu items (before its `---`) take `--topic-1…9` in order - DT Courses (grey), CS (orange), Programming (lime), Game Dev (aqua), Web Dev (violet), UI Design (amber), Databases (sky), Digital Media (pink), Design Process (green). Items after the `---` are neutral. Sub-topics shift the hue from 0° (the topic colour) to +24° in the order of the topic's own menu; a grey topic's (DT Courses, most senior course first) get lighter instead, in OKLab. No hand-kept lists: reorder a sidebar and the colours follow (`core/topic.js`).
- **Sidebar:** one per topic (phase 8): sections open and close in place, bold group headings, the ink pill for the current page, no icons on page links. Only the menu scrolls.
- **Breadcrumb** (`core/breadcrumb.js`) built from the route and the parent sidebars - the manual "Home ↓ Topic ↓" chains are gone from every `_sidebar.md`.
- **Home:** "My class" chips, brand hero, topic cards in their colours, "More to Explore" neutral cards.
- **Code:** light palette in the light theme, dark in the dark theme.
- **Widgets:** flat - `--plugin-wrapper-bg` a step darker than the page with a hairline border. Shadows only for hover, tooltips and pop-ups (`--shadow` at 12%). `--border-radius` is 1rem.
- **Callouts:** tinted box in the type's colour, icon on a tile; note blue, tip green.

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

- **Rail** on every page: mascot (home), search, the topic tiles, plain icons for the items after the root menu's `---`, theme toggle at the bottom. A pip beside the current topic's tile. Built from the root `_sidebar.md` (no hand-kept list).
- **Panel** = Docsify's `.sidebar`, drilling down by folder (Docsify's own per-folder `_sidebar.md`):
    - A topic's `_sidebar.md` lists its sub-topics (links to their folders; a tile and a chevron each) plus any loose topic pages.
    - A sub-topic's `_sidebar.md` lists its groups and pages; deeper folders without one (`python/basics/`) fall back to it. A sub-topic with no `_sidebar.md` (`cs/data-rep/`) shows the topic's menu.
    - Header: the menu's name, a "‹ Topic" link back to the topic's landing page when it's a sub-topic's menu (`topic.js` sets `data-menu-parent`, `rail.js` draws it), and the hide button (Docsify's own toggle; the page widens).
    - Group headings = unlinked items, bold, never fold. Pages indented. Current page = ink pill.
    - The menu fades at an end with more to scroll to, instead of a scrollbar (`core/sidebar-scroll.js`), and scrolls the current page into view.
    - (Tried and dropped: one sidebar per topic with sections opening in place - the other sections were clutter.)
- **Tiles:** every tile goes to its topic's home page and opens the panel. The panel's hide button (or Docsify's `\` shortcut) hides it. Search opens the panel and focuses the search box. The rail sits in front of the panel as it slides.
- **Home:** panel closed, tiles are plain links (the topic cards are already there).
- **"On this page":** its own panel only on very wide screens; narrower, folded back under the current page in the panel.
- **Phones:** Docsify's drawer holds the rail and the panel side by side. Home shows the root menu ("pick a topic").
- **Breadcrumb:** unchanged (route + parent sidebars + the current page's group) - it works with the drill-down menus.
- **Root pages** (`/_glossary`): the panel shows only the page's headings (`data-root-page`, `topic.js`).

**Steps**

1. ~~Spike~~ (done, Programming + Python merged, served from the test script):
    - The parent-sidebar fallback works. Each page first asks for the missing sub-folder sidebars (small 404s, not cached); kept as plain Docsify. If deep pages ever lag, Docsify's `alias` can point them at the topic's sidebar in one regex (keep `courses/` out: its courses have their own sidebars).
    - Nested linked sections do **not** collapse in 5.1: every section shows open. A few lines of JS must close the sections off the current path and toggle them (repurpose `sidebar-groups.js`).
    - The page's headings already fold in under the current page (`subMaxLevel`), and the breadcrumb still works unchanged.
2. ~~Sidebars~~ (done): CS and Programming drill down by folder - the topic's menu lists sub-topics, each sub-topic has its own `_sidebar.md`.
3. ~~Panel styles~~ (done): group headings, ink pill, the menu's name as the header (`--topic-name`, was `--topic-section`), headings panel from 1600px.
4. ~~Rail~~ (done): `core/rail.js` + `core/rail.css`, `_tests/rail.md`. It builds the panel header (topic name + hide button) too, and opens / closes the panel by clicking Docsify's own toggle button (hidden on wider screens). Sub-topic landing pages (complexity, encryption, formal-langs, kotlin, python, scratch) got heroes tinted in their shade. The theme toggle moved into the rail; the sidebar's branding is gone (the mascot is the home link). `fetchSidebarLinks` (utils) returns a sidebar's links in their `---` groups; `fetchSidebarMenu` is its first group.
5. Phone drawer: the basics are in (the rail shows with the open panel, which narrows to fit). Still to do: Docsify's toggle as a proper menu button (with the drawer open, the panel covers its strip, so tapping it doesn't close the drawer - only the panel's « does), check the dimmed page and closing on a link.
6. Screenshots (CS, Programming, both themes, desktop + phone), then the other topics.

## Next

- **Check the flat widgets** (`node` puppeteer screenshots of `_tests/_smoke`, both themes): the last commit removed resting shadows and darkened the widget tint. Plugins that draw their own box (slides, animation, flash cards, cpu-sim, `sim-block`, quizzes, cards) may now need a hairline border too - not yet checked.
- Dark theme pass of the whole smoke page after the radius / flat changes.
- Sidebar rows use `--border-radius` (now 1rem) - may be too round; give them a smaller radius if so.
- Search box focus: Steve saw a faint double edge (not reproducible headless). Already: `appearance: none`, `box-shadow: none`, focus as a border. If it's still there, try an inset `box-shadow` ring. Which browser?
- Persist trophy icon overlaps the top-right corner of the "On this page" panel / home chips panel.
- Course chips on phones: one row that scrolls sideways (as the mobile artboard) instead of wrapping.
- **Phase 9, clean-up** (confirm each removal): the old `--palette-color-*` and `--secondary-color` (tan) still used by em, pagination and some plugins; anything else the new layout replaced.

## Checks

As in `.claude/CLAUDE.md`: `node tools/css/lint.js` must be clean; puppeteer the `_tests` pages for page errors and screenshots. Headless Chrome doesn't paint focus states - check those in a real browser.
