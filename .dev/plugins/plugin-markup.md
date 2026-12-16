# Plugin Reference for AI Assistants

This site uses Docsify plugins to turn Markdown conventions, fenced code blocks, and custom HTML-like tags into interactive content. When one of these markers appears in a page, interpret its contents using the description below; it is usually widget input, not literal page text. Tags are case-insensitive in the browser, but use the spelling shown here.

## Coding

- ```` ```js run ```` / ```` ```javascript run ````: editable JavaScript runner; ```` ```python run ```` and ```` ```kotlin run ````: corresponding language runners.
- ```` ```python test ````: Python exercise with expected-answer tests and coverage feedback.
- ```` ```python trace ```` / ```` ```kotlin trace ```` / ```` ```js trace ````: step-through variable trace table; `show` reveals all rows, `blank` makes an editable worksheet.
- `<primm language="python|kotlin|js">...</primm>`: Predict-Run-Investigate-Modify-Make coding activity.
- `<web-playground>...</web-playground>`: live HTML/CSS/JS editor and preview; child code fences provide the files.
- ```` ```scratch ... ```` / ```` ```scratch-stage ... ````: render Scratch blocks / a visual Scratch stage.
- ```` ```pseudo ... ````: syntax-highlight pseudocode. Inline code followed by `(python)` (or another language) adds language-specific highlighting.
- `show-indent` on a code fence enables indentation guides; a bracketed line list selects lines. Line numbers/ranges in a fence header enable code-line highlighting.

## Content and page helpers

- `<captioned>![Alt](image) Caption</captioned>`: image with a caption; `<speak>![Character](image) Text</speak>`: speech bubble with an image.
- `<cards>...</cards>`: card grid split at `---`; `<menu>...</menu>`: linked topic-card menu. Each section separated by `---` becomes a card; a link in the card makes the entire card clickable.
- `<img-notes src="...">... </img-notes>`: image with positioned note markers.
- `<response>`, `<value>`, `<check>`: answer-entry, answer-display, and checkable form fields; options such as `placeholder` and `checked` customize them.
- `<videoembed id="YOUTUBE_ID">`, `<videoembed playlist id="PLAYLIST_ID">`, `<videoembed playlist-grid id="ID1,ID2">`: responsive YouTube video or playlist.
- `<github repo="owner/repo">`: repository summary/link panel.
- `<!-- recommendations -->` (optionally `media`, for items with covers): turns the list after each h2 into recommendation rows. Each item: logo or cover image (optional; a tool without one gets its first letter on a tile), title link, nested list of bold tags (**Recommended**, **Free**, **Online**...) and any author / year, description paragraph, then an optional list of series links.
- `!!!` / `!!` markers in table headings or cells: highlight selected columns, rows, or cells.
- `[!NOTE]`, `[!TIP]`, `[!WARNING]`, etc. in blockquotes: styled callouts.
- `<coming-soon></coming-soon>`: "Coming soon" box for a page not written yet; text (or simple HTML) inside replaces the default message. Every page linked from a sidebar or menu must exist, so planned pages are stubs holding this tag (the deploy link check enforces it). Remove the tag once the page has content.
- `<site-search></site-search>`: in-page search box that sends the query to the sidebar search (used on `_404.md`, the page shown for missing routes).
- Glossary entries in `_glossary.md` become definition tooltips; `<i data-lucide="icon-name"></i>` inserts a Lucide icon. A few supported emoji are replaced by corresponding icons.

## Navigation: sidebar and home page

- The Docsify sidebar is authored in `docs/_sidebar.md` and in nested folders' `_sidebar.md` files. Use Markdown lists for links; indent child list items to create nested navigation. Docsify discovers these files automatically, and the configured `sidebarDisplayLevel` and `subMaxLevel` control which levels are initially expanded and shown.
- `sidebar-scrollspy.js` highlights the sidebar entry matching the heading currently in view. It works automatically with normal Markdown headings; it does not create sidebar links.
- `sidebar-filter.js` removes table-of-contents entries for headings inside supported plugin widgets, so internal card/slide/quiz headings do not clutter the page sub-sidebar. No special Markdown syntax is needed.
- `theme-toggle.js` adds the light/dark theme button to the sidebar automatically.
- The home page (`docs/README.md`) uses `<menu>...</menu>` for the large topic-card grid. Put each card's content between horizontal rules (`---`); a Markdown link in a card makes the whole card clickable. This is the same `<menu>` plugin described above, not the Docsify navigation sidebar.

## Visualisations

- `<animation grid="16x9">...</animation>`: step-by-step animated SVG explanation. `---` starts a step, `+++` a beat, `Note:` teacher notes; each step's heading and text are its caption, and ```` ```anim ```` fences hold `Id: type "label" props` lines, ids capitalised (e.g. `A: rect "A" at 2,3 size 2x1`, `A: move +1,0 speed slow`, `L: arrow from A to B draw`, `C: curve from A to B via 5,1 arrow`, `T: text "$ ls" at 2,1 mono typed`, `Arr: row [5 3 8 1] at 2,3` then `Arr: swap 0 3`, `L: signal`, `A: move 9,3 ease spring`). Syntax cheat-sheet: `.dev/animation/language.md`; engine notes and how to extend it: `.dev/animation/engine.md`.
- `<excalidraw src="path.excalidraw" alt="...">`: renders an Excalidraw scene file as an image (`src` from the docs root).
- `<computer type="...">...</computer>`: puts Markdown content inside a computer mockup (desktop, laptop, tablet, mobile, vintage, and related styles).
- `<filetree>...</filetree>`: nested Markdown list rendered as a file/folder tree.
- `<hierarchy>...</hierarchy>` and `<structure>...</structure>`: nested lists rendered as tree / organization diagrams.
- `<sequence>...</sequence>`: numbered steps displayed horizontally or vertically; `<timeline>...</timeline>`: dated list displayed as a timeline.
- `<requests>...</requests>`: client/server request-response sequence diagram.
- ```` ```data ````: binary, decimal, hexadecimal, ASCII, Unicode, pixel, or colour representations.
- ```` ```logic ````: logic gates and truth tables.
- ```` ```cpu-sim ````: TINY-8 CPU assembly program simulation.
- ```` ```memory-sim ```` and ```` ```oop-sim ````: memory and object-oriented programming simulations; `// Step:` or `# Step:` comments divide execution steps.
- The `sim-core` plugin provides shared machinery for visual simulations; it has no separate Markdown tag.

## Database

- `<db-schema>...</db-schema>`: database table/schema diagram; `<db-data>...</db-data>`: rendered table data; `<db-relationship>...</db-relationship>`: entity-relationship chain from a list (each table, then its relationship type nested below it, e.g. `one-to-many`; `!!!` highlights a table).
- ```` ```sql run ````: editable SQLite query runner. Use `id=name` on setup blocks and `depends=name` on blocks that need them.
- `<erd>` containing an SQL code fence: generate an entity-relationship diagram from SQL table definitions.

## Interactive learning widgets

- `<slides>...</slides>`: Reveal.js presentation. `---` starts a slide, `+++` starts a reveal step, `|||` makes columns, and `Note:` starts speaker notes.
- `<flashcards>Front --- Back</flashcards>`: interactive flash cards; `<quiz>...</quiz>`: multiple-choice quiz from Markdown lists.
- `<drag-drop>...</drag-drop>`: reorderable answer/code challenge.
- Accessibility widgets wrap a sample page in an ```` ```html ```` fence (optional `theme`): `<access-reader>` screen-reader announcements and semantic checklist (`audit="false"` hides the checklist); `<access-contrast>` WCAG colour-contrast audit; `<access-sim type="low-vision|colour-blind|motor-impairment">` impairment simulation. `access-core` is their shared code, with no tag of its own.
- `<colours>`: colour-scheme designer; `<frequency>text</frequency>`: letter-frequency analysis.
- `<calculator>...</calculator>`: binary arithmetic/bitwise calculator; `<convertor ...>`: number-base conversion; `<modulus ...>`: modulo arithmetic visualiser.
- `<big-o>`: compare algorithm growth; `<big-o-chart>`: plot complexity curves; `<algo-race type="search|sort">`: race search/sort algorithms.
- `<p-np>`: P / NP / NP-complete / NP-hard Venn diagram (`markers`, `collapse` for the P = NP view); `<p-np-problems>`: example problems by complexity class; `<p-np-verify>`: solving vs verifying times for a chosen problem. `p-np-core` is their shared data, with no tag of its own.
- `<tsp>`: travelling-salesperson routes and solvers; `<knapsack>`: 0/1 knapsack; `<bin-packing>`: bin-packing strategies.
- `<hasher>`: SHA-256 demonstration; `<rainbow>`: precomputed password-hash lookup / rainbow-table demonstration.
- `<sub-cipher>`: Caesar or Vigenere cipher; `<sym-asym>`: symmetric/asymmetric encryption comparison; `<diffie-hellman>`: key exchange.
- `<digital-sig>`: digital-signature authenticity/tampering demonstration; `<tls>`: simplified TLS handshake; `<wifi>`: WPA2/WPA3 authentication handshake; `<rolling-code>`: garage-door rolling-code authentication.
- `exchange-core` is shared animation code used by cryptography widgets; it has no standalone tag.

## Site-wide behavior and visual effects

- Core plugins handle theme toggling, sidebar filtering/scroll tracking, tooltips (`data-tooltip="..."`), persistence of supported editable fields, icons, definitions, and scroll reset; these mostly work automatically.
- SVG zoom adds click-to-zoom to SVGs. Mermaid diagrams use normal ```` ```mermaid ```` fences and follow the current theme.
- Easter egg, Matrix, and mouse-trail effects are route/site behavior, not Markdown widgets. Shared `utils` code is infrastructure, not a page tag.

## Interpretation notes

- These are teaching visualisations, not necessarily production implementations or security tools. In particular, cryptography, CPU, and algorithm demos may simplify real systems.
- Some plugins transform ordinary Markdown structures or do not introduce syntax of their own. If a marker is not listed, inspect its plugin file under `docs/_plugins` and its example page under `docs/_tests`.
