# Fresh Theme - Handoff Notes

Redesign of the site on the `fresh-theme` branch. Read this before carrying on. Delete it (and its line in `.claude/CLAUDE.md`) once the branch is merged.

- Design canvas: https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q (artboards Home8d, LessonDrill, Mobile*)
- Palette explorer: https://claude.ai/artifact/Fvf1HGnivfH1gR6oJLbdpE

## Decisions

- **Light theme by default**, dark via the toggle. Fonts: Figtree, IBM Plex Mono.
- **Shell:** sidebar and page are rounded panels on a grey ground (`--color-ground`). The page's headings ("On this page") get their own panel on the right at 1280px and wider; narrower, they stay under the current page in the sidebar.
- **Brand:** `--brand-color` #2d5ddc (home hero, h1), `--brand-accent` lime (hero only).
- **Headings:** text colour; h1 brand blue; h2 underline in `--border-color`. **Bold:** `--theme-color-5` (dark theme blue).
- **Topic colours by position:** the root `_sidebar.md` Menu items (before its `---`) take `--topic-1…9` in order - DT Courses (grey), CS (orange), Programming (lime), Game Dev (aqua), Web Dev (violet), UI Design (amber), Databases (sky), Digital Media (pink), Design Process (green). Items after the `---` are neutral. Sub-topics shift the hue from 0° (the topic colour) to +24° in the order of the topic's own menu. No hand-kept lists: reorder a sidebar and the colours follow (`core/topic.js`).
- **Sidebar:** drill-down. Docsify's collapsible groups (the current page's group opened by `core/sidebar-groups.js`), the section name as the menu label, a dot for the current page, no icons on page links, guide lines under open groups, colour only for "you are here". Only the menu scrolls.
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

## Next

- **Check the flat widgets** (`node` puppeteer screenshots of `_tests/_smoke`, both themes): the last commit removed resting shadows and darkened the widget tint. Plugins that draw their own box (slides, animation, flash cards, cpu-sim, `sim-block`, quizzes, cards) may now need a hairline border too - not yet checked.
- Dark theme pass of the whole smoke page after the radius / flat changes.
- Sidebar rows use `--border-radius` (now 1rem) - may be too round; give them a smaller radius if so.
- Search box focus: Steve saw a faint double edge (not reproducible headless). Already: `appearance: none`, `box-shadow: none`, focus as a border. If it's still there, try an inset `box-shadow` ring. Which browser?
- Persist trophy icon overlaps the top-right corner of the "On this page" panel / home chips panel.
- Course chips on phones: one row that scrolls sideways (as the mobile artboard) instead of wrapping.
- DT Courses sub-topics: grey tonal variants (the hue shift does nothing on grey).
- `programming/algorithms/` and `programming/minecraft/` aren't in `programming/_sidebar.md`'s menu: no breadcrumb crumb or sub-topic shade until they are (Steve's call - it shifts the other shades).
- Skipped, ask before doing: topic switcher grid in the sidebar.
- **Phase 8, clean-up** (confirm each removal): the old `--palette-color-*` and `--secondary-color` (tan) still used by em, pagination and some plugins; anything else the new layout replaced.

## Checks

As in `.claude/CLAUDE.md`: `node tools/css/lint.js` must be clean; puppeteer the `_tests` pages for page errors and screenshots. Headless Chrome doesn't paint focus states - check those in a real browser.
