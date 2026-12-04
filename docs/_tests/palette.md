# Palette

Trial of a role-based colour system: the **topic** colours stay for navigation (the rail, panel, heroes), and content gets its own **palette**, **highlight**, **status** and **neutral** roles. Everything proposed here is defined on this page only (`--pt-*` in the style block below) - tweak the numbers in devtools, and toggle the theme to compare. Contrast ratios are worked out live: **AA** text needs 4.5, borders and large text 3.

<style>
    /* Proposed tokens. Hues are OKLCH angles; every role is the same lightness and chroma across hues,
       so each hue is one number and the roles come from the per-theme settings below.
       One hue set for the whole site: the topic hues (theme.css --topic-2...9) plus the brand blue
       and a magenta in the two widest gaps. Palette slots order them warm / cool alternately. */
    :root {
        --pt-h-orange: 34;   --pt-h-amber: 78;    --pt-h-lime: 120;   --pt-h-green: 160;   --pt-h-aqua: 200;
        --pt-h-sky: 242;     --pt-h-blue: 264;    --pt-h-violet: 298; --pt-h-magenta: 324; --pt-h-pink: 350;
        --pt-h-theme: var(--pt-h-blue);

        /* Busiest first: hues with little status meaning, ~100° apart; sky kept late (near the link
           blue); lime late (olive fills in light, and the brand accent); the brand blue last */
        --pt-h-1: var(--pt-h-aqua);     --pt-h-2: var(--pt-h-violet);   --pt-h-3: var(--pt-h-orange);
        --pt-h-4: var(--pt-h-green);    --pt-h-5: var(--pt-h-magenta);  --pt-h-6: var(--pt-h-amber);
        --pt-h-7: var(--pt-h-sky);      --pt-h-8: var(--pt-h-pink);     --pt-h-9: var(--pt-h-lime);
        --pt-h-10: var(--pt-h-blue);
        --pt-dl-1: var(--pt-dl-aqua);   --pt-dl-4: var(--pt-dl-green);   /* fill lightness nudges travel with the hue (set in light) */

        /* Status (callouts, buttons): hues from the same set */
        --pt-h-note: var(--pt-h-blue);       --pt-h-tip: var(--pt-h-green);       --pt-h-important: var(--pt-h-violet);
        --pt-h-warning: var(--pt-h-amber);   --pt-h-attention: var(--pt-h-pink);  --pt-h-danger: var(--pt-h-orange);
        --pt-h-question: var(--pt-h-aqua);   --pt-h-example: var(--pt-h-lime);

        /* Dark theme (the site's default block) */
        --pt-fill-l: 0.72;  --pt-fill-c: 0.15;  --pt-fill-ink: oklch(0.2 0.02 260);
        --pt-edge-l: 0.68;  --pt-edge-c: 0.14;
        --pt-ink-l:  0.84;  --pt-ink-c:  0.11;
        --pt-tint: 20%;     --pt-soft: 34%;

        --pt-hl-fill: oklch(0.88 0.17 100 / 0.16);
        --pt-hl-edge: oklch(0.88 0.17 100);

        --pt-n-ground:  oklch(0.15 0.006 260);
        --pt-n-page:    oklch(0.21 0.008 260);
        --pt-n-widget:  oklch(0.25 0.010 260);
        --pt-n-sunken:  oklch(0.18 0.008 260);
        --pt-n-line:    oklch(0.32 0.012 260);
        --pt-n-border:  oklch(0.42 0.014 260);
        --pt-n-muted:   oklch(0.72 0.012 260);
        --pt-n-text:    oklch(0.95 0.005 260);
    }

    :root[data-theme="light"] {
        --pt-fill-l: 0.55;  --pt-fill-c: 0.17;  --pt-fill-ink: #fff;
        /* Cool hues look lighter at the same OKLCH lightness: these two fills go a little darker so white text passes 4.5 */
        --pt-dl-aqua: 0.04;  --pt-dl-green: 0.03;
        --pt-edge-l: 0.60;  --pt-edge-c: 0.16;
        --pt-ink-l:  0.46;  --pt-ink-c:  0.14;
        --pt-tint: 12%;     --pt-soft: 24%;

        --pt-hl-fill: oklch(0.95 0.11 98);
        --pt-hl-edge: oklch(0.74 0.16 80);

        --pt-n-ground:  oklch(0.965 0.005 260);
        --pt-n-page:    oklch(1 0 0);
        --pt-n-widget:  oklch(0.975 0.006 260);
        --pt-n-sunken:  oklch(0.945 0.008 260);
        --pt-n-line:    oklch(0.91 0.010 260);
        --pt-n-border:  oklch(0.84 0.012 260);
        --pt-n-muted:   oklch(0.50 0.015 260);
        --pt-n-text:    oklch(0.20 0.010 260);
    }

    /* Proposed callouts: the type's hue from the status set, at the fill role; the tile's icon in the
       fill ink (white in light, dark in dark); the title in the ink role; the box in the tint */
    .pt .pt-callouts .callout {
        &.note      { --h: var(--pt-h-note); }
        &.tip       { --h: var(--pt-h-tip);      --dl: var(--pt-dl-green); }
        &.question  { --h: var(--pt-h-question); --dl: var(--pt-dl-aqua); }
        &.example   { --h: var(--pt-h-example); }
        &.important { --h: var(--pt-h-important); }
        &.warning   { --h: var(--pt-h-warning); }
        &.attention { --h: var(--pt-h-attention); }
        &.danger    { --h: var(--pt-h-danger); }
        &.caution   { --h: var(--pt-h-danger); }

        --callout-color: oklch(calc(var(--pt-fill-l) - var(--dl, 0)) var(--pt-fill-c) var(--h));
        background-color: color-mix(in oklch, var(--callout-color) var(--pt-tint), var(--color-bg));

        > p.callout-title {
            color: oklch(var(--pt-ink-l) var(--pt-ink-c) var(--h));

            .icon { color: var(--pt-fill-ink); }
        }
    }

    /* A hue's roles: set --h on an element and these follow */
    .pt [style*="--h"] {
        --pt-fill: oklch(calc(var(--pt-fill-l) - var(--dl, 0)) var(--pt-fill-c) var(--h));
        --pt-edge: oklch(var(--pt-edge-l) var(--pt-edge-c) var(--h));
        --pt-ink:  oklch(var(--pt-ink-l)  var(--pt-ink-c)  var(--h));
        --pt-tint-bg: color-mix(in oklch, var(--pt-fill) var(--pt-tint), var(--color-bg));
        --pt-soft-bg: color-mix(in oklch, var(--pt-fill) var(--pt-soft), var(--color-bg));
    }

    .pt {
        table { width: 100%; }
        td, th { vertical-align: middle; }
        small.pt-cr { display: block; font-size: var(--font-size-xxs); opacity: 0.8; }
        small.pt-cr.fail { color: var(--color-attention); opacity: 1; font-weight: 700; }

        .pt-fill  { background: var(--pt-fill); color: var(--pt-fill-ink); padding: var(--space-xxs) var(--space-s); border-radius: var(--border-radius-xs); font-weight: 600; }
        .pt-tint  { background: var(--pt-tint-bg); color: var(--pt-ink); border: 2px solid var(--pt-edge); padding: var(--space-xxs) var(--space-s); border-radius: var(--border-radius-s); }
        .pt-soft  { background: var(--pt-soft-bg); color: var(--color-text); padding: var(--space-xxs) var(--space-s); border-radius: var(--border-radius-s); }
        .pt-edge  { display: inline-block; width: 4rem; height: 0; border-top: 3px solid var(--pt-edge); vertical-align: middle; }
        .pt-ink   { color: var(--pt-ink); font-weight: 600; }

        /* A structure-style box (structures.js) built from the roles */
        .pt-cols { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-l); }
        .pt-boxes { display: flex; gap: var(--space-m); flex-wrap: wrap; }
        .pt-box {
            flex: 1 1 12rem;
            border: 1px solid var(--pt-edge);
            border-radius: var(--border-radius-s);
            background: var(--pt-tint-bg);
            overflow: hidden;

            > b { display: block; padding: var(--space-xs) var(--space-s); background: var(--pt-soft-bg); color: var(--pt-ink); }
            > p { margin: 0; padding: var(--space-s); font-size: var(--font-size-s); }
        }

        /* Topic tiles, as the rail draws them, for comparison */
        .pt-tiles { display: flex; gap: var(--space-xs); flex-wrap: wrap; }
        .pt-tiles span { width: 2.5rem; height: 2.5rem; border-radius: var(--border-radius-s); }

        /* Highlight: today's (outline in --highlight-color) against the proposal (fill and edge) */
        .pt-hl-now { outline: 3px solid var(--highlight-color); outline-offset: -3px; }
        .pt-hl-new { background: var(--pt-hl-fill) !important; box-shadow: inset 0 0 0 2px var(--pt-hl-edge); }   /* !important: beats the table's striped rows */

        /* Neutrals */
        .pt-neutrals { display: grid; grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr)); gap: var(--space-s); }
        .pt-neutrals div { padding: var(--space-s); border: 1px solid var(--pt-n-line); border-radius: var(--border-radius-s); font-size: var(--font-size-xs); }
        .pt-ground-demo {
            display: flex; gap: var(--space-m); padding: var(--space-m); background: var(--pt-n-ground); border-radius: var(--border-radius);
            > div { flex: 1; padding: var(--space-m); background: var(--pt-n-page); border-radius: var(--border-radius-s); box-shadow: 0 0 0 1px color-mix(in srgb, var(--shadow-color) 10%, transparent); }
            .pt-widget { margin-top: var(--space-s); padding: var(--space-s); background: var(--pt-n-widget); border: 1px solid var(--pt-n-line); border-radius: var(--border-radius-s); color: var(--pt-n-text); }
            .pt-muted { color: var(--pt-n-muted); font-size: var(--font-size-s); }
        }
    }
</style>

<div class="pt">

## Topics (navigation)

Solid, the loudest colours on the site, only in the frame. For comparison with the palette below.

<div class="pt-tiles">
    <span style="background: var(--topic-1)"></span><span style="background: var(--topic-2)"></span><span style="background: var(--topic-3)"></span>
    <span style="background: var(--topic-4)"></span><span style="background: var(--topic-5)"></span><span style="background: var(--topic-6)"></span>
    <span style="background: var(--topic-7)"></span><span style="background: var(--topic-8)"></span><span style="background: var(--topic-9)"></span>
</div>

## Palette (content)

Ten hues: the topics' eight, plus the brand blue and a magenta in the two widest gaps - one hue set for the whole site, used here as tints and edges rather than the topics' solid tiles. Plugins take slots in order, so the busiest come first: hues with little status meaning, about 100° apart (aqua, violet, orange), with neighbouring slots always at least 96° apart; sky sits late (it's near the link blue) and the brand blue last. Each hue has the same roles: **fill** (small chips, badges), **tint** (a part's background, with its **edge**), **soft** (headers, hover), **edge** (borders, lines, arrows) and **ink** (text and icons on the page).

<div id="pt-hues"></div>

### In use

Parts of a structure, as structures.js and hierarchies.js would draw them: tinted, edged, never a solid tile.

<div class="pt-boxes">
    <div class="pt-box" style="--h: var(--pt-h-1); --dl: var(--pt-dl-1)"><b>Server Application</b><p>Listens for HTTP requests and sends back responses.</p></div>
    <div class="pt-box" style="--h: var(--pt-h-2)"><b>Programming Language</b><p>Runs code on the back-end for each request.</p></div>
    <div class="pt-box" style="--h: var(--pt-h-3)"><b>Web Framework</b><p>A library for routes, sessions and templates.</p></div>
    <div class="pt-box" style="--h: var(--pt-h-4); --dl: var(--pt-dl-4)"><b>Database</b><p>Stores the data the app needs.</p></div>
</div>

## Theme Blue

The brand blue, with the same roles as a palette hue (hue <code>--pt-h-theme</code>).

<div id="pt-theme"></div>

## Highlight

A highlighter pen in light (a yellow fill, an amber edge), a bright edge in dark. Left: today's outline. Right: the proposal.

<div class="pt-boxes">
<div>

| Name | Age | City |
|---|---|---|
| Alice | 28 | London |
| <span class="pt-hl-target-now">Bob</span> | 34 | Paris |
| Carol | 42 | Berlin |

</div>
<div>

| Name | Age | City |
|---|---|---|
| Alice | 28 | London |
| <span class="pt-hl-target-new">Bob</span> | 34 | Paris |
| Carol | 42 | Berlin |

</div>
</div>

Inline: <mark>today's mark</mark> and <span style="background: var(--pt-hl-fill); box-shadow: inset 0 -2px 0 var(--pt-hl-edge); padding: 0 var(--space-xxxs)">the proposed mark</span>.

## Status (callouts)

The same hues, picked from the palette by meaning: note blue (brand), tip green, important violet, warning amber, attention pink, danger orange, question aqua, example lime. The tile takes the fill role with its ink (white icons in light, dark in dark), the title the ink role, the box the tint. Their form (a tinted box, an icon tile) is theirs alone, so a shared hue doesn't read as a topic or a part. Caution (GitHub's) shares danger's orange.

<div class="pt-cols">
<div>

**Today**

> [!NOTE]
> Note: useful to know.

> [!TIP]
> Tip: a better way.

> [!QUESTION]
> Question: something to think about.

> [!EXAMPLE]
> Example: one worked through.

> [!IMPORTANT]
> Important: needed to succeed.

> [!WARNING]
> Warning: needs care.

> [!ATTENTION]
> Attention: look at this now.

> [!DANGER]
> Danger: could break things.

> [!CAUTION]
> Caution: risky.

</div>
<div class="pt-callouts">

**Proposed**

> [!NOTE]
> Note: useful to know.

> [!TIP]
> Tip: a better way.

> [!QUESTION]
> Question: something to think about.

> [!EXAMPLE]
> Example: one worked through.

> [!IMPORTANT]
> Important: needed to succeed.

> [!WARNING]
> Warning: needs care.

> [!ATTENTION]
> Attention: look at this now.

> [!DANGER]
> Danger: could break things.

> [!CAUTION]
> Caution: risky.

</div>
</div>

## Neutrals

Named by job, with a trace of the brand blue (chroma ~0.01) so the greys sit with the blue code panels. Today's widget grey is pure grey.

<div class="pt-neutrals">
    <div style="background: var(--pt-n-ground)">ground</div>
    <div style="background: var(--pt-n-page)">page</div>
    <div style="background: var(--pt-n-widget)">widget</div>
    <div style="background: var(--pt-n-sunken)">sunken</div>
    <div style="background: var(--pt-n-line)">line</div>
    <div style="background: var(--pt-n-border)">border</div>
    <div style="background: var(--pt-n-muted); color: var(--pt-n-page)">muted text</div>
    <div style="background: var(--pt-n-text); color: var(--pt-n-page)">text</div>
    <div style="background: var(--plugin-wrapper-bg)">today: widget</div>
</div>

### In use

<div class="pt-ground-demo">
    <div>
        <b style="color: var(--pt-n-text)">A page panel</b>
        <div class="pt-muted">Muted text on the page.</div>
        <div class="pt-widget">A widget on the page, in the proposed widget grey. <span class="pt-muted">Muted text in it.</span></div>
    </div>
    <div>
        <b>Today</b>
        <div class="pt-muted">Muted text on the page.</div>
        <div class="pt-widget" style="background: var(--plugin-wrapper-bg); border-color: var(--plugin-wrapper-border); color: var(--color-text)">A widget on the page, in today's widget grey.</div>
    </div>
</div>

</div>

<script>
(function () {
    const hues = [
        [1, 'aqua'], [2, 'violet'], [3, 'orange'], [4, 'green'], [5, 'magenta'],
        [6, 'amber'], [7, 'sky'], [8, 'pink'], [9, 'lime'], [10, 'blue']
    ]

    // One row of a hue's roles; the contrast notes are filled in by showContrast
    const row = (label, hue, nudge = '0') => `
        <tr style="--h: ${hue}; --dl: ${nudge}">
            <td>${label}</td>
            <td><span class="pt-fill" data-cr="text">Aa</span></td>
            <td><span class="pt-tint" data-cr="text">Part</span></td>
            <td><span class="pt-soft" data-cr="text">Header</span></td>
            <td><span class="pt-edge" data-cr="edge"></span></td>
            <td><span class="pt-ink" data-cr="text">Ink text</span></td>
        </tr>`
    const table = rows => `<table><thead><tr><th></th><th>Fill</th><th>Tint + edge</th><th>Soft</th><th>Edge</th><th>Ink</th></tr></thead><tbody>${rows}</tbody></table>`

    document.getElementById('pt-hues').innerHTML = table(hues.map(([n, name]) => row(`${n} ${name}`, `var(--pt-h-${n})`, `var(--pt-dl-${n}, 0)`)).join(''))
    document.getElementById('pt-theme').innerHTML = table(row('theme', 'var(--pt-h-theme)'))

    // The highlighted cells: the class goes on the cell, not the span in it
    for (const kind of ['now', 'new']) {
        document.querySelector(`.pt-hl-target-${kind}`)?.closest('td').classList.add(`pt-hl-${kind}`)
    }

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
        for (const icon of document.querySelectorAll('.pt .callout-title .icon')) icon.dataset.cr = 'icon'
        for (const el of document.querySelectorAll('.pt [data-cr]')) {
            el.parentElement.querySelector('small.pt-cr')?.remove()
            const style = getComputedStyle(el)
            const isEdge = el.dataset.cr === 'edge'
            const fg = isEdge ? style.borderTopColor : style.color
            const bg = isEdge ? backgroundOf(el.parentElement) : backgroundOf(el)
            const value = ratio(fg, bg)
            const needed = el.dataset.cr === 'text' ? 4.5 : 3
            const note = document.createElement('small')
            note.className = `pt-cr${value < needed ? ' fail' : ''}`
            note.textContent = value.toFixed(1)
            el.after(note)
        }
    }

    showContrast()
    setTimeout(showContrast, 500)   // the callouts' icons are drawn after this script runs
    // Again when the theme toggles (data-theme on <html>), until the page is left
    const observer = new MutationObserver(() => {
        if (!document.getElementById('pt-hues')) return observer.disconnect()
        requestAnimationFrame(showContrast)
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})()
</script>
