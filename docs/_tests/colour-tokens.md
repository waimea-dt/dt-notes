# Colour Tokens

The approved palette ([Palette](/_tests/palette.md)) as implemented: the naming, and the cascade from colours to what's on screen, in three tiers. **Colours** are defined first, **uses** are set from them, and **components** read the uses. Tiers 1 and 2 are the real tokens in `_css/core/theme.css`; tier 3 and the demos are on this page only (scoped to `.ct`). Toggle the theme to compare. Contrast ratios are worked out live: **AA** text needs 4.5, borders 3.

<style>
    /* Tiers 1 and 2 live in _css/core/theme.css: this page reads them from there. */

    /* Demo only: the topic uses again, so each demo can show its own shade (on the site, topic.js
       sets one shade on <body>, where theme.css declares these) */

    /* ── The demos (they read tier 2 only) ── */
    .ct {
        table { width: 100%; }
        td, th { vertical-align: middle; }
        code { font-size: var(--font-size-xxs); }

        .ct-swatch {
            display: flex; align-items: center; justify-content: center;
            min-height: 2.5rem; padding: var(--space-xxs);
            border: 1px solid var(--border-line); border-radius: var(--border-radius-xs);
            font-weight: 600;
        }
        .ct-bar { display: block; height: 0; border-top: 3px solid; margin: var(--space-s) 0; }
        small.ct-cr { display: block; font-size: var(--font-size-xxs); opacity: 0.8; }
        small.ct-cr.fail { color: var(--text-error); opacity: 1; font-weight: 700; }
        .ct-name { display: block; font-size: var(--font-size-xxs); color: var(--text-muted); }

        .ct-reads { display: block; margin-top: var(--space-xs); font-size: var(--font-size-xxs); color: var(--text-muted); }
        .ct-demo { margin-block: var(--space-l); }
        .ct-buttons { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-s); }

        /* Shell: panels on the ground */
        .ct-ground {
            display: flex; gap: var(--space-m); padding: var(--space-m);
            background: var(--bg-ground); border-radius: var(--border-radius);

            > div { flex: 1; padding: var(--space-m); background: var(--bg-page); color: var(--text); border-radius: var(--border-radius-s); box-shadow: var(--box-shadow-panel); }
            .ct-widget { margin-top: var(--space-s); padding: var(--space-s); background: var(--bg-widget); border: 1px solid var(--border-line); border-radius: var(--border-radius-s); }
            input { width: 100%; margin-top: var(--space-xs); padding: var(--space-xxs) var(--space-xs); background: var(--bg-sunken); color: var(--text); border: 1px solid var(--border); border-radius: var(--border-radius-xs); }
            .ct-muted { color: var(--text-muted); font-size: var(--font-size-s); }
        }

        /* Heroes and cards, as home.css draws them */
        .ct-hero { padding: var(--space-xl); border-radius: var(--border-radius-l); }
        .ct-hero b { display: block; font-weight: 800; font-size: var(--font-size-xxl); line-height: 1.1; margin-bottom: var(--space-s); }
        .ct-hero.theme { background: var(--bg-theme-fill); color: var(--text-on-theme); em { font-style: normal; color: var(--text-accent); } }
        .ct-hero.topic { background: var(--bg-topic); color: var(--text); b { color: var(--text-topic); } }
        .ct-h1 { color: var(--text-title); font-size: var(--font-size-xxl); font-weight: 700; }
        .ct-h2 { padding-top: var(--space-s); border-top: 3px solid var(--border-topic); font-size: var(--font-size-xl); font-weight: 700; }
        .ct-link { color: var(--text-theme); text-decoration: underline; }

        .ct-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-m); }
        .ct-card { padding: var(--space-m); border-radius: var(--border-radius-l); background: var(--bg-topic-fill); color: var(--text-on-topic); b { display: block; font-weight: 700; font-size: var(--font-size-l); } }

        /* Structure parts */
        .ct-boxes { display: flex; gap: var(--space-m); flex-wrap: wrap; }
        .ct-box {
            flex: 1 1 10rem; overflow: hidden;
            background: var(--bg-palette-n); border: 1px solid var(--border-palette-n); border-radius: var(--border-radius-s);

            > b { display: block; padding: var(--space-xs) var(--space-s); background: var(--bg-palette-n-soft); color: var(--text-palette-n); }
            > p { margin: 0; padding: var(--space-s); font-size: var(--font-size-s); }
        }

        /* Chips */
        .ct-chips { display: flex; gap: var(--space-xs); flex-wrap: wrap; }
        .ct-chip { padding: var(--space-xxxs) var(--space-s); border-radius: var(--border-radius-xs); background: var(--bg-palette-n-fill); color: var(--text-on-fill); font-weight: 600; font-size: var(--font-size-s); }

        /* Quiz feedback */
        .ct-answer { margin-block: var(--space-xs); padding: var(--space-xs) var(--space-s); border-radius: var(--border-radius-s); border: 1px solid; }
        .ct-answer.good  { background: var(--bg-good);  border-color: var(--border-good);  b { color: var(--text-good); } }
        .ct-answer.error { background: var(--bg-error); border-color: var(--border-error); b { color: var(--text-error); } }

        /* Highlight */
        .ct-hl { background: var(--bg-highlight) !important; box-shadow: inset 0 0 0 2px var(--border-highlight); }   /* !important: beats the table's striped rows */
        .ct-mark { background: var(--bg-highlight); box-shadow: inset 0 -2px 0 var(--border-highlight); padding: 0 var(--space-xxxs); }
    }

    /* Each structure part / chip picks its slot: the demo's only per-slot rule */
    .ct [data-slot="1"] { --bg-palette-n: var(--bg-palette-1); --bg-palette-n-soft: var(--bg-palette-1-soft); --bg-palette-n-fill: var(--bg-palette-1-fill); --border-palette-n: var(--border-palette-1); --text-palette-n: var(--text-palette-1); }
    .ct [data-slot="2"] { --bg-palette-n: var(--bg-palette-2); --bg-palette-n-soft: var(--bg-palette-2-soft); --bg-palette-n-fill: var(--bg-palette-2-fill); --border-palette-n: var(--border-palette-2); --text-palette-n: var(--text-palette-2); }
    .ct [data-slot="3"] { --bg-palette-n: var(--bg-palette-3); --bg-palette-n-soft: var(--bg-palette-3-soft); --bg-palette-n-fill: var(--bg-palette-3-fill); --border-palette-n: var(--border-palette-3); --text-palette-n: var(--text-palette-3); }
    .ct [data-slot="4"] { --bg-palette-n: var(--bg-palette-4); --bg-palette-n-soft: var(--bg-palette-4-soft); --bg-palette-n-fill: var(--bg-palette-4-fill); --border-palette-n: var(--border-palette-4); --text-palette-n: var(--text-palette-4); }
    .ct [data-slot="5"] { --bg-palette-n-fill: var(--bg-palette-5-fill); }
    .ct [data-slot="6"] { --bg-palette-n-fill: var(--bg-palette-6-fill); }
    .ct [data-slot="7"] { --bg-palette-n-fill: var(--bg-palette-7-fill); }
    .ct [data-slot="8"] { --bg-palette-n-fill: var(--bg-palette-8-fill); }
    .ct [data-slot="9"] { --bg-palette-n-fill: var(--bg-palette-9-fill); }
    .ct [data-slot="10"] { --bg-palette-n-fill: var(--bg-palette-10-fill); }
</style>

<div class="ct">

## Tier 1: Colours

Defined once, in theme.css; nothing else reads them. The values are the approved palette's, unchanged.

**Frame colours** - the topic hues at full strength, the theme blue and the hero's accent, the same in both themes. Black text on them, white on the blue.

<div id="ct-frame"></div>

**Palette roles** - each hue has the same five roles, one lightness and chroma per role (per theme), so a hue is just its angle: **fill** (chips, tiles), **tint** and **soft** (backgrounds), **edge** (lines, 3:1), **ink** (text, 4.5:1).

<div id="ct-hues"></div>

**Greys** run from 0 (furthest from the text) to 7 (the text), with a trace of the theme blue. **Yellow** is for the highlight only.

<div id="ct-greys"></div>

## Tier 2: Uses

Set from tier 1, in theme.css. Plugins read only these. Every name is `--<bg|text|border>-<meaning>[-soft|-fill]`, with the role words from tier 1: `--bg-note` is the tint, `--bg-note-soft` the soft, `--bg-note-fill` the fill, `--border-note` the edge, `--text-note` the ink. Text on a fill: `--text-on-fill`. Hover a swatch for its full name; the small text is the colour it's set from.

### Neutral jobs

<div id="ct-neutrals"></div>

The surfaces are the one place the mapping differs per theme: in dark, the ground and sunken greys go below the page, in light all three sit below it.

### Meanings

<div id="ct-meanings"></div>

Frame uses that don't follow the five roles: `--text-title` (h1, the theme blue), `--text-on-theme` (white, on `--bg-theme-fill`), accent (the hero's lime: tint, soft, fill and edge as the others, its text `--text-accent` only on the blue), accent-2 (the frame orange, a second accent), `--text-on-accent` (black, on both accent fills), `--text-on-topic` (black, on the topic colours). The **topic** row follows the page's topic (orange here) with today's formulas, renamed; topic.js / rail.js mark elements `.topic .topic-<slot>`, and theme.css turns those into the topic colours (`--topic-2: var(--orange)`) and these uses - as on this page's demos.

## Tier 3: Components

A component's own variables, in its own CSS file, set from tier 2 for each variant - Docsify's existing pattern (`--callout-bg`, `--sidebar-bg`). The component's rules then read only its own variables:

```css
.callout {
    &.note    { --callout-bg: var(--bg-note);    --callout-icon-bg: var(--bg-note-fill);    --callout-title-text: var(--text-note); }
    &.warning { --callout-bg: var(--bg-warning); --callout-icon-bg: var(--bg-warning-fill); --callout-title-text: var(--text-warning); }

    background-color: var(--callout-bg);
    .callout-title { color: var(--callout-title-text); }
    .callout-title .icon { background: var(--callout-icon-bg); color: var(--text-on-fill); }
}
```

Docsify's own base names become outputs, set once from tier 2: `--color-bg: var(--bg-page)`, `--color-text: var(--text)`, `--theme-color: var(--text-theme)`, `--border-color: var(--border-line)`, `--mark-bg: var(--bg-highlight)`.

## On Screen

Every part below reads tier 2 only (or tier 3, set from it). The small line under each names what it reads.

### Frame: home and topic pages

<div class="ct-demo">
<div class="ct-hero theme"><b>Digital Technologies<br><em>@ Waimea College</em></b>How do you create cool things with a computer? This site has notes, tips, snippets of code, and all sorts of other useful things.</div>
<small class="ct-reads">--bg-theme-fill, --text-on-theme, --text-accent</small>
</div>

<div class="ct-demo">
<div class="ct-cards">
    <div class="ct-card topic topic-2"><b>Computer Science</b>Learn about the technology</div>
    <div class="ct-card topic topic-3"><b>Programming</b>Learn how to code</div>
    <div class="ct-card topic topic-4"><b>Game Development</b>Design, build and playtest</div>
    <div class="ct-card topic topic-5"><b>Web Development</b>Create and design websites</div>
</div>
<small class="ct-reads">--bg-topic-fill, --text-on-topic</small>
</div>

<div class="ct-demo">
<div class="ct-hero topic topic-2"><b>Computer Science</b>A topic landing page's hero, tinted in its shade.</div>
<small class="ct-reads">--bg-topic, --text-topic, --text</small>
</div>

<div class="ct-demo topic topic-5">
<div class="ct-h1">A page title</div>
<div class="ct-h2">A section heading</div>
<p>Body text with <span class="ct-link">a link</span> in it.</p>
<small class="ct-reads">h1: --text-title; h2's rule: --border-topic (violet here); link: --text-theme</small>
</div>

### The shell

<div class="ct-demo">
<div class="ct-ground">
    <div>
        <b>A panel</b>
        <div class="ct-muted">Muted text on the page.</div>
        <div class="ct-widget">A widget on the page. <span class="ct-muted">Muted text in it.</span>
            <input value="An input, sunken">
        </div>
    </div>
    <div>
        <b>Another panel</b>
        <div class="ct-muted">Rail, sidebar, page and headings are all panels on the ground.</div>
    </div>
</div>
<small class="ct-reads">--bg-ground, --bg-page, --bg-widget, --bg-sunken, --bg-panel, --bg-well, --border-line, --border-widget, --border, --text, --text-muted</small>
</div>

### Callouts (tier 3)

<div class="ct-demo">

> [!NOTE]
> A note: useful to know.

> [!TIP]
> A tip: a better way.

> [!IMPORTANT]
> Important: needed to succeed.

> [!WARNING]
> A warning: needs care.

> [!DANGER]
> Danger: could break things.

> [!QUESTION]
> A question: something to think about.

<small class="ct-reads">--callout-bg / --callout-icon-bg / --callout-title-text, set from --bg-&lt;type&gt;, --bg-&lt;type&gt;-fill, --text-&lt;type&gt;; the icon in --text-on-fill</small>
</div>

### Buttons (tier 3)

<div class="ct-demo ct-buttons">
    <button>Normal</button>
    <button class="btn-go">Run</button>
    <button class="btn-reset">Reset</button>
    <button class="btn-stop">Stop</button>
</div>
<div class="ct-demo ct-buttons">
    <button disabled>Normal</button>
    <button class="btn-go" disabled>Run</button>
    <button class="btn-reset" disabled>Reset</button>
    <button class="btn-stop" disabled>Stop</button>
</div>
<div class="ct-demo ct-buttons">
    <div class="btn-segments" role="group" aria-label="Speed">
        <button aria-pressed="false">Slow</button>
        <button aria-pressed="true">Normal</button>
        <button aria-pressed="false">Fast</button>
    </div>
    <div class="btn-segments" role="group" aria-label="Sound">
        <button aria-pressed="true">Off</button>
        <button aria-pressed="false">On</button>
    </div>
    <div class="btn-segments" role="group" aria-label="Theme">
        <button aria-pressed="true"><i data-lucide="sun"></i> Light</button>
        <button aria-pressed="false"><i data-lucide="moon"></i> Dark</button>
        <button aria-pressed="false"><i data-lucide="monitor"></i> Auto</button>
    </div>
    <div class="btn-segments" role="group" aria-label="Alignment">
        <button aria-pressed="false" aria-label="Left"><i data-lucide="align-left"></i></button>
        <button aria-pressed="true" aria-label="Centre"><i data-lucide="align-center"></i></button>
        <button aria-pressed="false" aria-label="Right"><i data-lucide="align-right"></i></button>
    </div>
<small class="ct-reads">--butt-action-color: --bg-theme-fill (normal), --bg-good-fill / --bg-warning-fill / --bg-error-fill; text --text-on-theme / --text-on-fill; hover: 15% towards --text; disabled: the colour 35% into --bg-page, text --text-muted; toggles: --bg-sunken on the page, --bg-well in a widget, selected --bg-theme-fill (buttons.css)</small>
</div>

### Structure parts (palette slots)

<div class="ct-demo">
<div class="ct-boxes">
    <div class="ct-box" data-slot="1"><b>Server</b><p>Listens for HTTP requests.</p></div>
    <div class="ct-box" data-slot="2"><b>Language</b><p>Runs code for each request.</p></div>
    <div class="ct-box" data-slot="3"><b>Framework</b><p>Routes, sessions, templates.</p></div>
    <div class="ct-box" data-slot="4"><b>Database</b><p>Stores the data.</p></div>
</div>
<small class="ct-reads">--bg-palette-N (box), --bg-palette-N-soft (header), --border-palette-N, --text-palette-N</small>
</div>

<div class="ct-demo">
<div class="ct-chips">
    <span class="ct-chip" data-slot="1">1</span><span class="ct-chip" data-slot="2">2</span><span class="ct-chip" data-slot="3">3</span><span class="ct-chip" data-slot="4">4</span><span class="ct-chip" data-slot="5">5</span>
    <span class="ct-chip" data-slot="6">6</span><span class="ct-chip" data-slot="7">7</span><span class="ct-chip" data-slot="8">8</span><span class="ct-chip" data-slot="9">9</span><span class="ct-chip" data-slot="10">10</span>
</div>
<small class="ct-reads">Chips: --bg-palette-N-fill, --text-on-fill</small>
</div>

### Feedback

<div class="ct-demo">
<div class="ct-answer good"><b>Correct!</b> A list keeps its order.</div>
<div class="ct-answer error"><b>Not quite.</b> A set has no order.</div>
<small class="ct-reads">--bg-good / --border-good / --text-good, and the same for error</small>
</div>

### Highlight

<div class="ct-demo">

| Name | Age | City |
|---|---|---|
| Alice | 28 | London |
| <span class="ct-hl-target">Bob</span> | 34 | Paris |
| Carol | 42 | Berlin |

Inline: <span class="ct-mark">a highlighted phrase</span> in a sentence. The <span style="color: var(--text-highlight); font-weight: 600">answer is 42</span>.

<small class="ct-reads">--bg-highlight, --border-highlight, --text-highlight (amber ink in light: the yellow edge is too light for text)</small>
</div>

</div>

<script>
(function () {
    // The demo toggles: pick one option per group
    document.querySelectorAll('.ct .btn-segments > button').forEach(b => b.addEventListener('click', () => DocsifyUtils.selectSegment(b)))

    const hues = ['orange', 'amber', 'lime', 'green', 'aqua', 'sky', 'blue', 'violet', 'magenta', 'pink', 'red']

    // What a token is set from, read from theme.css's rules (the light block wins in light)
    function sourceOf(token) {
        const selectors = [':root', '.topic', ...(document.documentElement.dataset.theme === 'light' ? [':root:is([data-theme="light"], [data-theme="candy"], [data-theme="90s"])'] : [])]
        let found = ''
        for (const sheet of document.styleSheets) {
            let rules
            try { rules = sheet.cssRules } catch { continue }
            for (const rule of rules) {
                if (selectors.includes(rule.selectorText)) found = rule.style.getPropertyValue(token).trim() || found
            }
        }
        return /^var\(--[\w-]+\)$/.test(found) ? found.slice(6, -1) : ''
    }

    // A swatch cell, drawn as it's used, with the contrast that matters for it
    function cell(token, kind, onFill = 'var(--text-on-fill)') {
        const v = `var(${token})`
        const part = {
            fill:   `<div class="ct-swatch" style="background: ${v}; color: ${onFill}" data-cr="text">Aa</div>`,
            bg:     `<div class="ct-swatch" style="background: ${v}; color: var(--text)">Aa</div>`,
            border: `<span class="ct-bar" style="border-color: ${v}" data-cr="edge"></span>`,
            text:   `<div class="ct-swatch" style="color: ${v}" data-cr="text">Aa</div>`,
            plain:  `<div class="ct-swatch" style="background: ${v}"></div>`
        }[kind]
        return `<td title="${token}">${part}<span class="ct-name">${sourceOf(token) || token}</span></td>`
    }

    function renderTier1() {
        const frame = [['--orange'], ['--amber'], ['--lime'], ['--green'], ['--aqua'], ['--sky'], ['--violet'], ['--pink'], ['--blue', 'var(--white)']]
        document.getElementById('ct-frame').innerHTML = `<table><tbody><tr>${frame.map(([t, on]) => cell(t, 'fill', on || 'var(--black)')).join('')}</tr></tbody></table>`

        const rows = hues.map(h => `<tr><td>${h}</td>${cell(`--${h}-fill`, 'fill') + cell(`--${h}-tint`, 'bg') + cell(`--${h}-soft`, 'bg') + cell(`--${h}-edge`, 'border') + cell(`--${h}-ink`, 'text')}</tr>`).join('')
        document.getElementById('ct-hues').innerHTML = `<table><thead><tr><th>Hue</th><th>-fill</th><th>-tint</th><th>-soft</th><th>-edge</th><th>-ink</th></tr></thead><tbody>${rows}</tbody></table>`

        const greys = [0, 1, 2, 3, 4, 5, 6, 7].map(n => cell(`--grey-${n}`, 'plain')).join('')
        const others = ['--black', '--white', '--yellow-fill', '--yellow-edge'].map(t => cell(t, 'plain')).join('')
        document.getElementById('ct-greys').innerHTML = `<table><tbody><tr>${greys}</tr><tr>${others}</tr></tbody></table>`
    }

    function renderTier2() {
        const neutrals = [['--bg-ground', 'bg'], ['--bg-page', 'bg'], ['--bg-widget', 'bg'], ['--bg-sunken', 'bg'], ['--bg-panel', 'bg'], ['--bg-well', 'bg'], ['--border-line', 'border'], ['--border-widget', 'border'], ['--border', 'border'], ['--text-muted', 'text'], ['--text', 'text'], ['--text-on-fill', 'plain']]
        document.getElementById('ct-neutrals').innerHTML = `<table><thead><tr><th>Token</th><th>Colour</th></tr></thead><tbody>${neutrals.map(([t, k]) => `<tr><td><code>${t}</code></td>${cell(t, k)}</tr>`).join('')}</tbody></table>`

        // Every token by its full name (the CSS lint counts a name written here as read)
        const meanings = [
            ['--bg-note',       '--bg-note-soft',       '--bg-note-fill',       '--border-note',       '--text-note'],
            ['--bg-tip',        '--bg-tip-soft',        '--bg-tip-fill',        '--border-tip',        '--text-tip'],
            ['--bg-important',  '--bg-important-soft',  '--bg-important-fill',  '--border-important',  '--text-important'],
            ['--bg-warning',    '--bg-warning-soft',    '--bg-warning-fill',    '--border-warning',    '--text-warning'],
            ['--bg-attention',  '--bg-attention-soft',  '--bg-attention-fill',  '--border-attention',  '--text-attention'],
            ['--bg-danger',     '--bg-danger-soft',     '--bg-danger-fill',     '--border-danger',     '--text-danger'],
            ['--bg-question',   '--bg-question-soft',   '--bg-question-fill',   '--border-question',   '--text-question'],
            ['--bg-example',    '--bg-example-soft',    '--bg-example-fill',    '--border-example',    '--text-example'],
            ['--bg-good',       '--bg-good-soft',       '--bg-good-fill',       '--border-good',       '--text-good'],
            ['--bg-error',      '--bg-error-soft',      '--bg-error-fill',      '--border-error',      '--text-error'],
            ['--bg-palette-1',  '--bg-palette-1-soft',  '--bg-palette-1-fill',  '--border-palette-1',  '--text-palette-1'],
            ['--bg-palette-2',  '--bg-palette-2-soft',  '--bg-palette-2-fill',  '--border-palette-2',  '--text-palette-2'],
            ['--bg-palette-3',  '--bg-palette-3-soft',  '--bg-palette-3-fill',  '--border-palette-3',  '--text-palette-3'],
            ['--bg-palette-4',  '--bg-palette-4-soft',  '--bg-palette-4-fill',  '--border-palette-4',  '--text-palette-4'],
            ['--bg-palette-5',  '--bg-palette-5-soft',  '--bg-palette-5-fill',  '--border-palette-5',  '--text-palette-5'],
            ['--bg-palette-6',  '--bg-palette-6-soft',  '--bg-palette-6-fill',  '--border-palette-6',  '--text-palette-6'],
            ['--bg-palette-7',  '--bg-palette-7-soft',  '--bg-palette-7-fill',  '--border-palette-7',  '--text-palette-7'],
            ['--bg-palette-8',  '--bg-palette-8-soft',  '--bg-palette-8-fill',  '--border-palette-8',  '--text-palette-8'],
            ['--bg-palette-9',  '--bg-palette-9-soft',  '--bg-palette-9-fill',  '--border-palette-9',  '--text-palette-9'],
            ['--bg-palette-10', '--bg-palette-10-soft', '--bg-palette-10-fill', '--border-palette-10', '--text-palette-10'],
            ['--bg-theme',      '--bg-theme-soft',      '--bg-theme-fill',      '--border-theme',      '--text-theme'],
        ]
        const rows = meanings.map(([bg, soft, fill, border, text]) => `<tr><td><b>${bg.slice(5)}</b></td>${
            cell(bg, 'bg') + cell(soft, 'bg') + cell(fill, 'fill', fill === '--bg-theme-fill' ? 'var(--text-on-theme)' : undefined) + cell(border, 'border') + cell(text, 'text')
        }</tr>`).join('')
        const topic = `<tr class="topic topic-2"><td><b>topic</b></td>${cell('--bg-topic', 'bg')}<td></td>${cell('--bg-topic-fill', 'fill', 'var(--text-on-topic)')}${cell('--border-topic', 'border')}${cell('--text-topic', 'text')}</tr>`
        // The accent's text is for the theme blue (the hero), so its swatch sits on it
        const accent = `<tr><td><b>accent</b></td>${cell('--bg-accent', 'bg')}${cell('--bg-accent-soft', 'bg')}${cell('--bg-accent-fill', 'fill', 'var(--text-on-accent)')}${cell('--border-accent', 'border')}<td title="--text-accent"><div class="ct-swatch" style="background: var(--bg-theme-fill); color: var(--text-accent)" data-cr="text">Aa</div><span class="ct-name">--text-accent (on the blue)</span></td></tr>`
        const accent2 = `<tr><td><b>accent-2</b></td>${cell('--bg-accent-2', 'bg')}${cell('--bg-accent-2-soft', 'bg')}${cell('--bg-accent-2-fill', 'fill', 'var(--text-on-accent)')}${cell('--border-accent-2', 'border')}${cell('--text-accent-2', 'text')}</tr>`
        const highlight = `<tr><td><b>highlight</b></td>${cell('--bg-highlight', 'bg')}<td></td><td></td>${cell('--border-highlight', 'border')}${cell('--text-highlight', 'text')}</tr>`
        document.getElementById('ct-meanings').innerHTML = `<table><thead><tr><th>Meaning</th><th>bg (tint)</th><th>bg …-soft</th><th>bg …-fill</th><th>border (edge)</th><th>text (ink)</th></tr></thead><tbody>${rows}${accent}${accent2}${topic}${highlight}</tbody></table>`
    }

    document.querySelector('.ct-hl-target')?.closest('td').classList.add('ct-hl')

    // Any CSS colour to sRGB through a canvas pixel (handles oklch and color-mix)
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
    function rgb(colour) {
        ctx.clearRect(0, 0, 1, 1)
        ctx.fillStyle = colour
        ctx.fillRect(0, 0, 1, 1)
        return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
    }
    const luminance = c => {
        const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

    // The nearest background that isn't transparent
    function backgroundOf(el) {
        for (let node = el; node; node = node.parentElement) {
            const bg = getComputedStyle(node).backgroundColor
            if (bg && !/rgba\(.*,\s*0\)$|transparent/.test(bg)) return bg
        }
        return getComputedStyle(document.body).backgroundColor
    }

    function showContrast() {
        for (const el of document.querySelectorAll('.ct [data-cr]')) {
            el.parentElement.querySelector(':scope > small.ct-cr')?.remove()
            const style = getComputedStyle(el)
            const isEdge = el.dataset.cr === 'edge'
            const fg = isEdge ? style.borderTopColor : style.color
            const bg = isEdge ? backgroundOf(el.parentElement) : backgroundOf(el)
            const value = ratio(fg, bg)
            const note = document.createElement('small')
            note.className = `ct-cr${value < (isEdge ? 3 : 4.5) ? ' fail' : ''}`
            note.textContent = value.toFixed(1)
            el.parentElement.append(note)
        }
    }

    function refresh() {
        renderTier1()
        renderTier2()
        showContrast()
    }

    refresh()
    // Again when the theme toggles (data-theme on <html>), until the page is left
    const observer = new MutationObserver(() => {
        if (!document.getElementById('ct-hues')) return observer.disconnect()
        requestAnimationFrame(refresh)
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})()
</script>
