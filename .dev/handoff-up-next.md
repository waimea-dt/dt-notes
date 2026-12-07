# Hand-off - Up next tile (#24)

Issue: https://github.com/waimea-dt/dt-notes/issues/24 (enhancement). Delete this file when the issue closes.

## The idea

- Mock-up: `.dev/theme/redesign/Lesson - light.png` - the orange **Up next** tile on the right, under On this page: "Up next", the page title, a Continue button.
- Claude design: https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q#page-b5a377c0c1bb
- Any page (topic, course, lesson) with a **following sibling in the same part of the sidebar** gets the tile. Last in its group: no tile.
- Built from the sidebar, which already orders pages so each one flows on to the next. No lists to keep by hand.
- Where it goes:
    - Wide screens: under the On this page panel, on the right.
    - Narrower: a card below the page's content.
- Maybe later: the "Computer Science · Lesson 1 of 7" pill below the breadcrumbs. Only for real lesson pages (courses), not notes, so it needs a way to tell them apart.

## What's there now

- `docs/_plugins/core/breadcrumb.js` - already works out a page's place from the route and the sidebar menus (folder names from parent `_sidebar.md` Menu lists, the page's sidebar group). The nearest pattern to copy.
- `docs/_plugins/core/topic.js` - topic colours from sidebar order; sets `--topic-color` / `--topic-shade` / `--topic-ink` on `<body>`. The tile should take the topic colour (the mock-up's orange is Computer Science's).
- `docs/_plugins/core/rail.js` - the rail and the panel header; shows how the rendered sidebar is walked (`.app-sub-sidebar` = the headings list, `.menu-label` = group headings).
- `docs/_css/core/sidebar.css` - the headings panel ("On this page") is under the current page in the sidebar, and only becomes its own panel on the right at **1600px and wider** (`@media (min-width: 1600px)`, `--sidebar-toc-width`). So below 1600px there's no right column, and the tile has to be the card below the content.
- `docs/_css/core/pagination.css` - a hand-written `<pagination>` bar some series pages use (e.g. Computing History). CSS only, no plugin. Overlaps with Up next: decide whether to keep it, or replace it once Up next exists.
- `docs/index.html` - `loadSidebar: true`, `sidebarDisplayLevel: 1`, `subMaxLevel: 2`. Each folder can have its own `_sidebar.md`.

## Questions to settle first

1. **Next sibling of what?** The simplest version: the current page's `<li>` in the rendered sidebar menu, then the next `<li>` in the same list that has a page link. Check what that gives for:
    - a topic or sub-topic README (is it in its own list?),
    - a page that's last in a group (no tile, or carry on to the next group? The issue says same part only),
    - pages not in any sidebar (`_tests`, `mac.md`): no tile.
2. **Rendered sidebar or `_sidebar.md`?** Reading the DOM Docsify renders is less code, but it only has the current folder's menu. That should be enough for "same part".
3. **Wide placement:** a fixed tile under the headings panel (sidebar.css positions that panel), or part of the panel itself?
4. **Pagination:** keep `<pagination>` for series, or let Up next replace it?
5. **Lesson n of N:** how to mark lesson pages - by folder (`docs/courses/...`)? Leave it until Up next is done.

## Plan (smallest version)

1. `docs/_plugins/core/up-next.js` (IIFE, `DocsifyUtils.registerPlugin`): in `doneEach`, find the active sidebar link, take the next sibling page link, add the card at the end of `.markdown-section`. Idempotent: remove or skip an existing card.
2. `docs/_css/core/up-next.css`: card built from the shared parts (`plugin-parts.css`) and buttons (`buttons.css` - Continue is an action button with an arrow). Topic colours via tier 3 vars (`--up-next-bg` etc.) on the card, set from the tier 2 topic uses in theme.css. Read `.dev/theme/theme.md` first.
3. From 1600px: move the card under the headings panel (CSS only if possible, else the plugin places it).
4. Script and stylesheet links in `docs/index.html`.
5. Test page in `docs/_tests` (listed in `docs/_tests/_sidebar.md`) - or check on real pages, since it depends on the sidebar: a mid-group page, the last page of a group, a topic README, a course lesson.

## Checks

- `node .dev/tools/css/lint.js` - must be clean.
- `node .dev/tools/css/compare.js` and `node .dev/tools/css/contrast.js` on the changed pages.
- Puppeteer: a few real pages at phone, laptop and 1600px+ widths, light and dark, with screenshots. Keep browser runs small.

## Home machine (Fedora)

- Push from work first: `main` was 2 commits ahead of origin when this was written, and this file is a third.
- `eslint` (via nvm) and puppeteer (`NODE_PATH` in `~/.bashrc`) work anywhere.
- The `dt-notes` VS Code extension now lives in `.dev/vscode/dt-notes/`. Reinstall from there (see its README) if the old `vscode/` copy was installed at home.
