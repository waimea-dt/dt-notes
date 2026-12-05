# dt-notes

Docsify site in `docs/`. Work directly on `main`.

## Current work

The site redesign is on the `fresh-theme` branch (work there, not on `main`, until it's merged). Read `dev/fresh-theme.md` first: the decisions made, what's done and what's next. Delete this section and that file once the branch is merged.

## Plugin conventions

For files in `docs/_plugins` and `docs/_css`, plus their `docs/_tests` pages and `docs/_tests/_sidebar.md` entries.

- Structure:
    - One JS file per plugin feature in the right `docs/_plugins` subfolder, with styles in the matching `docs/_css` subfolder.
    - Document plugin-specific features in the JS file header.
- JS:
    - IIFE pattern.
    - Use `window.DocsifyUtils` helpers before writing local utilities. Register plugins with `window.DocsifyUtils.registerPlugin`.
    - Keep `doneEach` logic idempotent with the `processBlocks` / `processVisualBlocks` helpers.
    - Keep domain-specific parsing/rendering in the plugin file. Only add general-purpose helpers to `docs/_plugins/core/utils.js`.
    - Don't override other plugins' behaviour. Use unique namespaces/prefixes for plugin-specific logic.
- CSS:
    - Use the global vars in `docs/_css/core/theme.css` (colours, spacing, buttons, etc.) before plugin-specific styles.
    - Build widgets from the shared parts in `docs/_css/core/plugin-parts.css`: `.plugin-wrapper`, `.plugin-header` / `.plugin-title` / `.plugin-subtitle` (markup from `DocsifyUtils.pluginHeader(prefix, title, subtitle)`), `.plugin-panel-title`, and `.plugin-stats` / `.plugin-stat` / `-label` / `-value` / `-status`. Put the shared class next to the plugin's own (`class="plugin-stat knapsack-stat"`); the plugin's CSS keeps only what differs (e.g. an `xl` title, a shadow). Buttons use `docs/_css/core/buttons.css` (actions: `btn-go` / `btn-reset` / ... with their icons; a choice between options, incl. on/off: a `.btn-segments` group whose selected button has `aria-pressed="true"`, set with `DocsifyUtils.selectSegment`), errors `DocsifyUtils.renderErrorBox`. Don't restyle the shared parts or buttons per plugin without a real reason. A pattern repeated across plugins belongs in plugin-parts.css, not copied. A family of related plugins shares a core file with its own shared classes: `interactive/exchange-core.css` (exchange plugins), `visualisation/sim-core.css` (simulators), `interactive/packing-core.css` (knapsack, bin-packing), `interactive/p-np-core.css` (p-np, p-np-problems, p-np-verify), `interactive/access-core.css` (access-reader, access-contrast, access-sim). One plugin per view: modes that each look different are separate plugins over a shared core.
    - Use the tokens directly: `--space-xxxs/xxs/xs/s/m/l/xl/xxl/xxxl` for any gap, padding or margin (no `calc(N * token)` just to reach a size: use or add a token), `--font-size-xxs/xs/s/m/l/xl/xxl` (Docsify's names plus `xxs`), `--border-radius-xs/s` / `--border-radius`, `--box-shadow-s/m/l` and `--text-shadow` (every shadow is --shadow-color at 12%; a glow in a state colour is not a shadow). No plugin-prefixed copies of them (`--x-gap-small: var(--space-xs)`): a copy takes the token's value where it's declared, so it misses any redefinition below. A global token may be redefined for a part of the page when that is the design, with a comment saying so - e.g. nested radii: inside a rounded box `--border-radius` steps down a size (plugin-parts.css). For a widget whose inner parts' corners are too round, add its outer box to that list rather than setting radii on the parts.
    - Colours: a plugin's colours are tier 3 vars on its root container, `--<plugin>-<part>-<property>` (e.g. `--hierarchy-item-bg: var(--bg-theme-soft)`), set from the tier 2 uses in theme.css; its rules read only those, and variants (levels, states) override them. Name the part, not the colour (`--x-item-bg`, never `--x-blue`).
    - No hard-coded colours: `--color-on-fill` for text on coloured fills, `--shadow-color` (alpha via `color-mix`) for shadows and overlays, `--color-min` / `--color-mono-max` to mix towards the background / the text. A deliberately fixed look gets a `/* fixed look: ... */` comment.
    - Every CSS file starts with the standard header: `/** Title (folder/plugin.js)`, a one-line purpose, then `Scope:` (root selectors), `Features:`, `Vars:` (the plugin's own), `Gotchas:` (anything non-obvious, incl. why each `!important` exists), `Notes:`. Purpose and Scope are required; leave out empty sections. Every `!important` gets a comment saying why.
    - `em` only where the widget's own font size is responsive and its spacing should scale with it (say so in a comment); otherwise use the tokens.
    - If needed, scope local CSS vars to the plugin's root container, e.g. `.markdown-section diffie-hellman { ... }`. Local vars are for values the plugin genuinely owns (state colours, sizes of its own parts). Every one starts with the plugin's prefix (its name, or one short abbreviation used throughout the file, e.g. `--ar-` for algo-race): vars inherit, so a generic name like `--input-bg` collides when one plugin sits inside another.
    - Specificity: when a general base rule (theme.css, content/*.css) keeps beating plugins, lower it with `:where()` to Docsify's own specificity (e.g. code.css's inline-code rule, `.markdown-section :where(:not(pre)) > code`) rather than adding `!important` in the plugins. Do this per rule as conflicts appear: wrapping every base rule would let Docsify core beat the theme.
    - `!important` only when nothing else can win: beating a library's own `!important` (Docsify's code blocks) or styles a library injects at runtime, or a modifier class that must beat plugin styles. Never just to win against our own CSS.
- Content: complexity notation in HTML with uppercase N, not LaTeX - **O(N)**, **O(N<sup>2</sup>)**, **O(log N)**, **O(N log N)**, **O(2<sup>N</sup>)**, **O(N!)**.

### Checklist for new plugins

1. JS in `docs/_plugins`, CSS in `docs/_css`, built from the shared plugin parts (wrapper, header, stats...).
2. Script and stylesheet links in `docs/index.html`.
3. Test/demo page in `docs/_tests`, listed in `docs/_tests/_sidebar.md`.
4. Look for outdated or unused plugins and suggest removing them and their references (confirm first).

## Testing

Drive the relevant `docs/_tests/` page with headless puppeteer: check for page errors, plus screenshots for visual changes.

Serve `docs/` from inside the puppeteer script (Node's `http` module, closed in a `finally`), so the server dies with the script.

CSS checks, after any change in `docs/_css`:

- `node tools/css/lint.js` - the conventions above (undefined / unused vars, hard-coded colours, literal sizes and shadows instead of tokens, uncommented `!important`, token aliases, prefixes, headers...). A literal that has to stay gets a comment on its line saying why.. Must be clean.
- `node tools/css/compare.js [pages]` - computed styles before / after against HEAD (default: the `_tests` pages named like the changed CSS files). A refactor should change nothing; widgets with random or animated content differ run to run.
- `node tools/css/contrast.js [pages]` - text contrast (WCAG 4.5 / 3) and page errors, both themes, against HEAD: lists the failures the change adds. After colour changes. `--all` for every page, `--ref <commit>`, `--list` for every failure, `--shots <dir>` for screenshots.

## Animation plugin

`<animation>` blocks with scene language in ```` ```anim ```` fences.

- `dev/animation/language.md` - syntax cheat-sheet. Keep it terse: one example per line with `#` comments, no design history.
- `dev/animation/engine.md` - engine guide: how it's built, language rules, where to add things. Read before changing the plugin.
- Code: `docs/_plugins/visualisation/` (`anim-core.js`, `anim-parse.js`, `anim-compile.js`, `anim-render.js`, `animation.js`). CSS: `docs/_css/visualisation/animation.css`.
- Tests: `docs/_tests/animation*.md` (menu page `animation.md`). Step every animation on the changed test pages.
- Checks: `node tools/anim/compare.js` (before / after against HEAD), `node tools/anim/finder.js` (changes to shapes past beats share) and `node tools/anim/lint.js`. Run all three after an engine change.
- Syntax design: one way to do each thing, natural reading (e.g. `ink` for text colour, no aliases; side-first placement words; `speed <word|seconds>`).

## VS Code extension

`vscode/dt-notes-syntax/` provides highlighting for the anim language. After changing it: bump the version in `package.json`, rebuild and reinstall per its README, then tell Steve to reload the window.
