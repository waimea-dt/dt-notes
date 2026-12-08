# Site Theme - Design Decisions

Why the theme looks and is built the way it is. Tokens: `docs/_css/core/theme.css`; demo with contrast checks: `docs/_tests/colour-tokens.md`. CSS rules for plugins: `.claude/CLAUDE.md`.

- **Inspiration:** [Online Course Student Dashboard](https://dribbble.com/shots/26411864-Online-Course-Student-Dashboard) (Dribbble); screenshots in `inspiration/`.
- **Redesign:** [Claude design](https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q#page-b5a377c0c1bb); mock-ups in `redesign/`.

## Look

- Light theme by default, dark via the rail's toggle. Fonts: Figtree, IBM Plex Mono.
- **Shell:** rail, sidebar and page are rounded panels on a grey ground, `--space-m` apart and from the window's edges; a hairline edge (`--box-shadow-panel`, invisible on the dark ground). The page's headings get their own panel at 1600px and wider.
- **Theme colour** ("theme", not "brand": not a business site): blue (`--blue`), with a lime accent on the home hero (`--text-accent`). Headings in the text colour, the h1 extra bold; a page's h2 has a 3px rule in the topic colour. Bold and italic in the topic's ink (the theme's bold colour in a grey topic).
- **Widgets:** flat. Box `--bg-widget` + `--border-widget`; a panel in it a step towards the text (`--bg-panel`); a panel in a panel back to the widget; wells (`--bg-well`: inputs, output) with `--border`. Shadows only for hover, tooltips and pop-ups.
- **Nested radii:** inside a rounded box `--border-radius` steps down a size (the list of boxes is in `plugin-parts.css`).
- **Tables:** small rounded box, theme-soft header, hairlines; inside another box (widget, callout) a well. Highlights are yellow outlines, not fills.
- **Code:** a pale theme-blue back in light, near-black in dark; the eight syntax hues are one recipe (below). Code editors own their border; runners add only what's below them.
- **Novelty themes** (easter.css) change tier 1 only (candy and 90s share the light block, retro the dark one). Contrast isn't checked in them.

## Colour system

Three tiers (the usual design-token pattern: Material, Primer, Atlassian):

1. **Colours** - only theme.css reads them.
    - Frame colours, the same in both themes: the topic hues `--orange --amber --lime --green --aqua --sky --violet --pink`, the theme `--blue`, and `--black` / `--white` for text on them.
    - Palette roles for every hue: `--<hue>-fill / -tint / -soft / -edge / -ink`, from one lightness and chroma per role per theme and the hue's angle. Fill: chips and tiles. Tint / soft: backgrounds (12 / 24% light, 20 / 34% dark). Edge: lines (3:1). Ink: text (4.5:1).
    - Tints mix in **OKLab**: OKLCh drags the hue towards the grey's angle (lime came out pink).
    - Light nudges aqua and green fills darker (cool hues look lighter), so white text passes 4.5.
    - Red (errors, danger) is off the recipe (at the shared lightness and chroma it's salmon): fill / edge / ink per theme.
    - Greys `--grey-0…7`, furthest from the text to the text, with a trace of the blue.
2. **Uses** - what plugins read: `--<bg|text|border>-<meaning>[-soft|-fill]`; `--bg-x` = tint, `-soft` = soft, `-fill` = fill, `--border-x` = edge, `--text-x` = ink.
    - Status: note blue, tip / good green, important violet, warning amber, attention pink, danger / error red, question aqua, example lime.
    - Palette slots, taken in order, never by name: 1 aqua, 2 violet, 3 orange, 4 green, 5 magenta, 6 amber, 7 sky, 8 pink, 9 lime, 10 blue.
    - Neutral surfaces and lines: `--bg-ground / -sunken / -page / -widget / -panel / -well`, `--border-line` (dividers), `--border-widget`, `--border` (inputs), `--text`, `--text-muted`.
    - Theme, accents (accent-2 is the frame orange), highlight (a yellow highlighter), and the topic uses.
3. **Components** - a plugin's own vars on its root, named for the part (`--hierarchy-item-bg`), set from tier 2; its rules read only those.

Docsify's colour names (`--color-bg`, `--theme-color`, `--border-color`, `--mark-*`...) are outputs set from tier 2; our CSS never reads them. Buttons use Docsify's `--button-*` names, so its `button[type]` rule matches ours.

**Roles, not hues, carry meaning:** topic colours are solid and only in the frame (rail, panel header, heroes, h2 rule); palette colours are tints and edges inside the page; status colours are a tint plus an icon tile. Equal lightness means red-green colour blindness can't separate orange / green / aqua by colour alone: labels or icons carry meaning in diagrams.

### Why some values differ from the recipe

- Light darkens `--text-highlight` (the yellow edge is too light on white), `--border-accent` (the frame lime is far under 3:1 on white) and accent-2's text and edge (`oklch(from var(--orange) 0.54 c h)`: passes as text on its tints). Dark accent-2 text is a touch lighter than the frame orange, to pass on its tint.
- `--text-accent` is for the blue hero (the accent has no ink); `--text-on-accent` is black, as on the topics (`--text-on-fill` would be white in light).
- Dark: `--bg-panel` sits between grey-3 and grey-4 (grey-4 is the divider); `--border-widget` a touch past the divider; `--border` softer than grey-5 against the wells.
- `--plugin-header-title` is `--text-theme`, not the h1 blue (fails 4.5 on the widget grey in dark); `--plugin-muted` is `--text` (size and caps set panel titles apart).
- Code hues: one lightness and chroma per theme (`--code-ink-l / -c`, richer than `--ink`; in light, aqua sets the limit), the palette's angles where they match, their own for red, orange, yellow and green.
- Accepted contrast failures: the lime accent on the blue (4.24: only the home hero's large h1 line) and a glossary term on a palette tint in light (4.33).

## Topics

- The root `_sidebar.md` menu items take `--topic-1…9` in order (DT Courses is slot 1, the grey); items after its `---` are neutral. Reorder a sidebar and the colours follow (`core/topic.js`).
- `topic.js` / `rail.js` only mark classes (`.topic .topic-<slot>`, `.topic-shaded` + `--topic-step` on sub-topic links only: inside a sub-topic the page keeps its topic's colour); theme.css turns them into colours on each marked element, so a tile or link works out its own.
- Sub-topics turn the hue up to 24° in menu order; grey topics lighten instead (up to +0.2) (OKLab: OKLCh reads a grey's missing hue as red).
- `--text-topic` mixes 45% towards black / white in OKLab (OKLCh towards the text colour shifted green to olive).

## Navigation

- **Rail** on every page: mascot (home), search, topic tiles, plain icons for the items after the root menu's `---`, the easter eggs' trophy and the theme toggle. Built from the root `_sidebar.md`.
- **Panel** = Docsify's sidebar, drilling down by folder (each sub-topic has its own `_sidebar.md`; deeper folders fall back to it). Header: the menu's icon and name, a back link for sub-topics, the hide button. Group headings never fold, with no rules between them; the current page's group is tinted, and the page is a pill in the menu's colour (as the Up next card). The menu fades at a scrollable end instead of showing a scrollbar.
- **Breadcrumb** built from the route and the parent sidebars; hidden on landing pages with a hero.
- **Landing pages:** a hero tinted in the page's shade (title, intro, Mac), then "Explore ..." and `<menu>` cards.
- **Phones:** Docsify's drawer holds the rail and panel as one sheet; a page link closes it, a folder link keeps it open on the new menu.
