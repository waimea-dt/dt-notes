# Colour Tokens

How the approved palette ([Palette](/_tests/palette.md)) would be implemented: the naming, and the cascade from colours to what's on screen, in three tiers. **Colours** are defined first, **uses** are set from them, and **components** read the uses. Everything here is defined on this page only (in the style block below, scoped to `.ct`). Toggle the theme to compare. Contrast ratios are worked out live: **AA** text needs 4.5, borders 3.

<style>
    /* ── Tier 1: colours ─────────────────────────────────────────────────────────
       The approved palette (palette.md), values unchanged. Only theme.css reads these.
       - Frame colours: the topic hues at full strength, the theme blue and its accent - as now, both themes.
       - Palette roles, per hue: -fill (chips, tiles), -tint / -soft (backgrounds), -edge (lines, 3:1),
         -ink (text, 4.5:1). Every role is one lightness and chroma for all hues, so a hue is its angle.
       - Greys 0-7, from furthest from the text to the text. */

    /* Dark theme (the site's default block) */
    .ct {
        --fill-l: 0.72;  --fill-c: 0.15;
        --edge-l: 0.68;  --edge-c: 0.14;
        --ink-l:  0.84;  --ink-c:  0.11;
        --tint: 20%;     --soft: 34%;
        --tint-base: var(--grey-2);   /* the page grey: tints are mixed into it */

        --grey-0: oklch(0.15 0.006 260);
        --grey-1: oklch(0.18 0.008 260);
        --grey-2: oklch(0.21 0.008 260);
        --grey-3: oklch(0.25 0.010 260);
        --grey-4: oklch(0.32 0.012 260);
        --grey-5: oklch(0.42 0.014 260);
        --grey-6: oklch(0.72 0.012 260);
        --grey-7: oklch(0.95 0.005 260);

        --yellow-fill: oklch(0.88 0.17 100 / 0.16);
        --yellow-edge: oklch(0.88 0.17 100);
    }

    :root[data-theme="light"] .ct {
        --fill-l: 0.55;  --fill-c: 0.17;
        --nudge-aqua: 0.04;  --nudge-green: 0.03;   /* cool hues look lighter: these fills go a little darker so white text passes 4.5 */
        --edge-l: 0.60;  --edge-c: 0.16;
        --ink-l:  0.46;  --ink-c:  0.14;
        --tint: 12%;     --soft: 24%;
        --tint-base: var(--grey-0);

        --grey-0: oklch(1 0 0);
        --grey-1: oklch(0.975 0.006 260);
        --grey-2: oklch(0.965 0.005 260);
        --grey-3: oklch(0.945 0.008 260);
        --grey-4: oklch(0.91 0.010 260);
        --grey-5: oklch(0.84 0.012 260);
        --grey-6: oklch(0.50 0.015 260);
        --grey-7: oklch(0.20 0.010 260);

        --yellow-fill: oklch(0.95 0.11 98);
        --yellow-edge: oklch(0.74 0.16 80);
    }

    /* Frame colours: as now, the same in both themes */
    .ct {
        --orange: oklch(0.695 0.196  34);
        --amber:  oklch(0.81  0.165  78);
        --lime:   oklch(0.84  0.20  120);
        --green:  oklch(0.79  0.17  160);
        --aqua:   oklch(0.80  0.135 200);
        --sky:    oklch(0.74  0.145 242);
        --blue:   #2d5ddc;                 /* the theme blue: hero, h1 */
        --violet: oklch(0.71  0.174 298);
        --pink:   oklch(0.71  0.21  350);
        --lime-bright: #c4f03b;            /* the hero's accent */
        --black: #151313;                  /* text on the frame colours */
        --white: #fff;                     /* text on the theme blue */
    }

    /* Palette roles: the same five lines per hue. Tints mix in OKLab (OKLCh would drag the hue towards the grey's) */
    .ct {
        --orange-fill: oklch(var(--fill-l) var(--fill-c) 34);
        --orange-tint: color-mix(in oklab, var(--orange-fill) var(--tint), var(--tint-base));
        --orange-soft: color-mix(in oklab, var(--orange-fill) var(--soft), var(--tint-base));
        --orange-edge: oklch(var(--edge-l) var(--edge-c) 34);
        --orange-ink:  oklch(var(--ink-l) var(--ink-c) 34);

        --amber-fill: oklch(var(--fill-l) var(--fill-c) 78);
        --amber-tint: color-mix(in oklab, var(--amber-fill) var(--tint), var(--tint-base));
        --amber-soft: color-mix(in oklab, var(--amber-fill) var(--soft), var(--tint-base));
        --amber-edge: oklch(var(--edge-l) var(--edge-c) 78);
        --amber-ink:  oklch(var(--ink-l) var(--ink-c) 78);

        --lime-fill: oklch(var(--fill-l) var(--fill-c) 120);
        --lime-tint: color-mix(in oklab, var(--lime-fill) var(--tint), var(--tint-base));
        --lime-soft: color-mix(in oklab, var(--lime-fill) var(--soft), var(--tint-base));
        --lime-edge: oklch(var(--edge-l) var(--edge-c) 120);
        --lime-ink:  oklch(var(--ink-l) var(--ink-c) 120);

        --green-fill: oklch(calc(var(--fill-l) - var(--nudge-green, 0)) var(--fill-c) 160);
        --green-tint: color-mix(in oklab, var(--green-fill) var(--tint), var(--tint-base));
        --green-soft: color-mix(in oklab, var(--green-fill) var(--soft), var(--tint-base));
        --green-edge: oklch(var(--edge-l) var(--edge-c) 160);
        --green-ink:  oklch(var(--ink-l) var(--ink-c) 160);

        --aqua-fill: oklch(calc(var(--fill-l) - var(--nudge-aqua, 0)) var(--fill-c) 200);
        --aqua-tint: color-mix(in oklab, var(--aqua-fill) var(--tint), var(--tint-base));
        --aqua-soft: color-mix(in oklab, var(--aqua-fill) var(--soft), var(--tint-base));
        --aqua-edge: oklch(var(--edge-l) var(--edge-c) 200);
        --aqua-ink:  oklch(var(--ink-l) var(--ink-c) 200);

        --sky-fill: oklch(var(--fill-l) var(--fill-c) 242);
        --sky-tint: color-mix(in oklab, var(--sky-fill) var(--tint), var(--tint-base));
        --sky-soft: color-mix(in oklab, var(--sky-fill) var(--soft), var(--tint-base));
        --sky-edge: oklch(var(--edge-l) var(--edge-c) 242);
        --sky-ink:  oklch(var(--ink-l) var(--ink-c) 242);

        --blue-fill: oklch(var(--fill-l) var(--fill-c) 264);
        --blue-tint: color-mix(in oklab, var(--blue-fill) var(--tint), var(--tint-base));
        --blue-soft: color-mix(in oklab, var(--blue-fill) var(--soft), var(--tint-base));
        --blue-edge: oklch(var(--edge-l) var(--edge-c) 264);
        --blue-ink:  oklch(var(--ink-l) var(--ink-c) 264);

        --violet-fill: oklch(var(--fill-l) var(--fill-c) 298);
        --violet-tint: color-mix(in oklab, var(--violet-fill) var(--tint), var(--tint-base));
        --violet-soft: color-mix(in oklab, var(--violet-fill) var(--soft), var(--tint-base));
        --violet-edge: oklch(var(--edge-l) var(--edge-c) 298);
        --violet-ink:  oklch(var(--ink-l) var(--ink-c) 298);

        --magenta-fill: oklch(var(--fill-l) var(--fill-c) 324);
        --magenta-tint: color-mix(in oklab, var(--magenta-fill) var(--tint), var(--tint-base));
        --magenta-soft: color-mix(in oklab, var(--magenta-fill) var(--soft), var(--tint-base));
        --magenta-edge: oklch(var(--edge-l) var(--edge-c) 324);
        --magenta-ink:  oklch(var(--ink-l) var(--ink-c) 324);

        --pink-fill: oklch(var(--fill-l) var(--fill-c) 350);
        --pink-tint: color-mix(in oklab, var(--pink-fill) var(--tint), var(--tint-base));
        --pink-soft: color-mix(in oklab, var(--pink-fill) var(--soft), var(--tint-base));
        --pink-edge: oklch(var(--edge-l) var(--edge-c) 350);
        --pink-ink:  oklch(var(--ink-l) var(--ink-c) 350);
    }

    /* ── Tier 2: uses ────────────────────────────────────────────────────────────
       --<bg|text|border>-<meaning>[-soft|-fill], with the role words from tier 1:
       --bg-x = tint, --bg-x-soft = soft, --bg-x-fill = fill, --border-x = edge, --text-x = ink.
       Plugins read only these. */

    /* Dark theme */
    .ct {
        --bg-ground: var(--grey-0);
        --bg-sunken: var(--grey-1);
        --bg-page:   var(--grey-2);
        --bg-widget: var(--grey-3);
        --text-on-fill: var(--grey-2);   /* the fill ink: dark in dark, white in light */
    }

    :root[data-theme="light"] .ct {
        --bg-ground: var(--grey-2);
        --bg-sunken: var(--grey-3);
        --bg-page:   var(--grey-0);
        --bg-widget: var(--grey-1);
        --text-on-fill: var(--grey-0);
    }

    .ct {
        /* Neutral jobs (and the surfaces above) */
        --border-line: var(--grey-4);   /* dividers, a widget's hairline */
        --border:      var(--grey-5);   /* inputs */
        --text:        var(--grey-7);
        --text-muted:  var(--grey-6);

        /* Status */
        --bg-note:      var(--blue-tint);    --bg-note-soft:      var(--blue-soft);    --bg-note-fill:      var(--blue-fill);    --border-note:      var(--blue-edge);    --text-note:      var(--blue-ink);
        --bg-tip:       var(--green-tint);   --bg-tip-soft:       var(--green-soft);   --bg-tip-fill:       var(--green-fill);   --border-tip:       var(--green-edge);   --text-tip:       var(--green-ink);
        --bg-important: var(--violet-tint);  --bg-important-soft: var(--violet-soft);  --bg-important-fill: var(--violet-fill);  --border-important: var(--violet-edge);  --text-important: var(--violet-ink);
        --bg-warning:   var(--amber-tint);   --bg-warning-soft:   var(--amber-soft);   --bg-warning-fill:   var(--amber-fill);   --border-warning:   var(--amber-edge);   --text-warning:   var(--amber-ink);
        --bg-attention: var(--pink-tint);    --bg-attention-soft: var(--pink-soft);    --bg-attention-fill: var(--pink-fill);    --border-attention: var(--pink-edge);    --text-attention: var(--pink-ink);
        --bg-danger:    var(--orange-tint);  --bg-danger-soft:    var(--orange-soft);  --bg-danger-fill:    var(--orange-fill);  --border-danger:    var(--orange-edge);  --text-danger:    var(--orange-ink);
        --bg-question:  var(--aqua-tint);    --bg-question-soft:  var(--aqua-soft);    --bg-question-fill:  var(--aqua-fill);    --border-question:  var(--aqua-edge);    --text-question:  var(--aqua-ink);
        --bg-example:   var(--lime-tint);    --bg-example-soft:   var(--lime-soft);    --bg-example-fill:   var(--lime-fill);    --border-example:   var(--lime-edge);    --text-example:   var(--lime-ink);
        --bg-good:      var(--green-tint);   --bg-good-soft:      var(--green-soft);   --bg-good-fill:      var(--green-fill);   --border-good:      var(--green-edge);   --text-good:      var(--green-ink);
        --bg-error:     var(--orange-tint);  --bg-error-soft:     var(--orange-soft);  --bg-error-fill:     var(--orange-fill);  --border-error:     var(--orange-edge);  --text-error:     var(--orange-ink);

        /* Palette slots: content parts take them in order */
        --bg-palette-1:  var(--aqua-tint);     --bg-palette-1-soft:  var(--aqua-soft);     --bg-palette-1-fill:  var(--aqua-fill);     --border-palette-1:  var(--aqua-edge);     --text-palette-1:  var(--aqua-ink);
        --bg-palette-2:  var(--violet-tint);   --bg-palette-2-soft:  var(--violet-soft);   --bg-palette-2-fill:  var(--violet-fill);   --border-palette-2:  var(--violet-edge);   --text-palette-2:  var(--violet-ink);
        --bg-palette-3:  var(--orange-tint);   --bg-palette-3-soft:  var(--orange-soft);   --bg-palette-3-fill:  var(--orange-fill);   --border-palette-3:  var(--orange-edge);   --text-palette-3:  var(--orange-ink);
        --bg-palette-4:  var(--green-tint);    --bg-palette-4-soft:  var(--green-soft);    --bg-palette-4-fill:  var(--green-fill);    --border-palette-4:  var(--green-edge);    --text-palette-4:  var(--green-ink);
        --bg-palette-5:  var(--magenta-tint);  --bg-palette-5-soft:  var(--magenta-soft);  --bg-palette-5-fill:  var(--magenta-fill);  --border-palette-5:  var(--magenta-edge);  --text-palette-5:  var(--magenta-ink);
        --bg-palette-6:  var(--amber-tint);    --bg-palette-6-soft:  var(--amber-soft);    --bg-palette-6-fill:  var(--amber-fill);    --border-palette-6:  var(--amber-edge);    --text-palette-6:  var(--amber-ink);
        --bg-palette-7:  var(--sky-tint);      --bg-palette-7-soft:  var(--sky-soft);      --bg-palette-7-fill:  var(--sky-fill);      --border-palette-7:  var(--sky-edge);      --text-palette-7:  var(--sky-ink);
        --bg-palette-8:  var(--pink-tint);     --bg-palette-8-soft:  var(--pink-soft);     --bg-palette-8-fill:  var(--pink-fill);     --border-palette-8:  var(--pink-edge);     --text-palette-8:  var(--pink-ink);
        --bg-palette-9:  var(--lime-tint);     --bg-palette-9-soft:  var(--lime-soft);     --bg-palette-9-fill:  var(--lime-fill);     --border-palette-9:  var(--lime-edge);     --text-palette-9:  var(--lime-ink);
        --bg-palette-10: var(--blue-tint);     --bg-palette-10-soft: var(--blue-soft);     --bg-palette-10-fill: var(--blue-fill);     --border-palette-10: var(--blue-edge);     --text-palette-10: var(--blue-ink);

        /* Theme: the frame's blue as now (hero, h1); its palette roles for links and the like */
        --bg-theme:   var(--blue-tint);  --bg-theme-soft: var(--blue-soft);  --bg-theme-fill: var(--blue);  --border-theme: var(--blue-edge);  --text-theme: var(--blue-ink);
        --text-title: var(--blue);          /* h1 */
        --text-on-theme: var(--white);      /* on --bg-theme-fill */
        --text-accent: var(--lime-bright);  /* the hero's accent */

        /* Highlight */
        --bg-highlight: var(--yellow-fill);  --border-highlight: var(--yellow-edge);

        /* Topic slots: topic.js gives them out in root menu order (--topic-1, DT Courses' grey, stays as now) */
        --topic-2: var(--orange);  --topic-3: var(--lime);   --topic-4: var(--aqua);  --topic-5: var(--violet);
        --topic-6: var(--amber);   --topic-7: var(--sky);    --topic-8: var(--pink);  --topic-9: var(--green);
        --text-on-topic: var(--black);
    }

    /* The page's topic: from --topic-shade (topic.js sets it on <body>; here, per demo). Today's formulas, renamed;
       declared where the shade is, so they follow it */
    .ct, .ct [style*="--topic-shade"] {
        --bg-topic:      color-mix(in srgb, var(--topic-shade) var(--topic-tint-strength), var(--bg-page));   /* heroes */
        --bg-topic-fill: var(--topic-shade);                                                                   /* rail tiles, cards */
        --border-topic:  color-mix(in srgb, var(--topic-shade) 60%, var(--bg-page));                          /* the h2 rule */
        --text-topic:    color-mix(in oklab, var(--topic-shade), var(--topic-deepen) 45%);                    /* hero titles, group icons */
    }

    /* ── Tier 3: components ──────────────────────────────────────────────────────
       A component's own variables (Docsify's pattern: --<component>[-<part>]-<property>),
       set from tier 2 per variant. The rules below read only these. */
    .markdown-section .ct .callout {
        &.note      { --callout-bg: var(--bg-note);      --callout-icon-bg: var(--bg-note-fill);      --callout-title-color: var(--text-note); }
        &.tip       { --callout-bg: var(--bg-tip);       --callout-icon-bg: var(--bg-tip-fill);       --callout-title-color: var(--text-tip); }
        &.important { --callout-bg: var(--bg-important); --callout-icon-bg: var(--bg-important-fill); --callout-title-color: var(--text-important); }
        &.warning   { --callout-bg: var(--bg-warning);   --callout-icon-bg: var(--bg-warning-fill);   --callout-title-color: var(--text-warning); }
        &.danger    { --callout-bg: var(--bg-danger);    --callout-icon-bg: var(--bg-danger-fill);    --callout-title-color: var(--text-danger); }
        &.question  { --callout-bg: var(--bg-question);  --callout-icon-bg: var(--bg-question-fill);  --callout-title-color: var(--text-question); }

        background-color: var(--callout-bg);
        color: var(--text);

        .callout-title { color: var(--callout-title-color); }
        .callout-title .icon { background: var(--callout-icon-bg); color: var(--text-on-fill); }
    }

    .markdown-section .ct .ct-buttons {
        button:not(:disabled) { color: var(--text-on-fill); }   /* the demo only: a base rule beats buttons.css's :where() colour */

        /* Hover: one small step towards the text colour for every button (darker in light, lighter in dark) */
        button { --butt-action-color-hover: color-mix(in oklab, var(--butt-action-color), var(--text) 15%); }

        .btn-go    { --butt-action-color: var(--bg-good-fill); }
        .btn-stop  { --butt-action-color: var(--bg-error-fill); }
        .btn-reset { --butt-action-color: var(--bg-theme-fill); }
        .btn-reset:not(:disabled) { color: var(--text-on-theme); }
    }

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

Frame uses that don't follow the five roles: `--text-title` (h1, the theme blue), `--text-on-theme` (white, on `--bg-theme-fill`), `--text-accent` (the hero's lime), `--text-on-topic` (black, on the topic colours). The **topic** row follows the page's topic (orange here) with today's formulas, renamed; topic.js still gives out `--topic-2…9`, now set from the frame colours (`--topic-2: var(--orange)`).

## Tier 3: Components

A component's own variables, in its own CSS file, set from tier 2 for each variant - Docsify's existing pattern (`--callout-bg`, `--sidebar-bg`). The component's rules then read only its own variables:

```css
.callout {
    &.note    { --callout-bg: var(--bg-note);    --callout-icon-bg: var(--bg-note-fill);    --callout-title-color: var(--text-note); }
    &.warning { --callout-bg: var(--bg-warning); --callout-icon-bg: var(--bg-warning-fill); --callout-title-color: var(--text-warning); }

    background-color: var(--callout-bg);
    .callout-title { color: var(--callout-title-color); }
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
    <div class="ct-card" style="--topic-shade: var(--topic-2)"><b>Computer Science</b>Learn about the technology</div>
    <div class="ct-card" style="--topic-shade: var(--topic-3)"><b>Programming</b>Learn how to code</div>
    <div class="ct-card" style="--topic-shade: var(--topic-4)"><b>Game Development</b>Design, build and playtest</div>
    <div class="ct-card" style="--topic-shade: var(--topic-5)"><b>Web Development</b>Create and design websites</div>
</div>
<small class="ct-reads">--bg-topic-fill, --text-on-topic</small>
</div>

<div class="ct-demo">
<div class="ct-hero topic" style="--topic-shade: var(--topic-2)"><b>Computer Science</b>A topic landing page's hero, tinted in its shade.</div>
<small class="ct-reads">--bg-topic, --text-topic, --text</small>
</div>

<div class="ct-demo" style="--topic-shade: var(--topic-5)">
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
<small class="ct-reads">--bg-ground, --bg-page, --bg-widget, --bg-sunken, --border-line, --border, --text, --text-muted</small>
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

<small class="ct-reads">--callout-bg / --callout-icon-bg / --callout-title-color, set from --bg-&lt;type&gt;, --bg-&lt;type&gt;-fill, --text-&lt;type&gt;; the icon in --text-on-fill</small>
</div>

### Buttons (tier 3)

<div class="ct-demo ct-buttons">
    <button class="btn-go">Run</button>
    <button class="btn-reset">Reset</button>
    <button class="btn-stop">Stop</button>
    <button class="btn-go" disabled>Disabled</button>
<small class="ct-reads">--butt-action-color from --bg-good-fill / --bg-theme-fill / --bg-error-fill; hover: the fill 15% towards --text (buttons.css); text --text-on-fill / --text-on-theme</small>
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

Inline: <span class="ct-mark">a highlighted phrase</span> in a sentence.

<small class="ct-reads">--bg-highlight, --border-highlight</small>
</div>

</div>

<script>
(function () {
    const hues = ['orange', 'amber', 'lime', 'green', 'aqua', 'sky', 'blue', 'violet', 'magenta', 'pink']
    const tier2Rules = ['.ct', '.ct, .ct [style*="--topic-shade"]']

    // What a token is set from, read from this page's own rules (the light override wins in light)
    function sourceOf(token) {
        const selectors = [...tier2Rules, ...(document.documentElement.dataset.theme === 'light' ? [':root[data-theme="light"] .ct'] : [])]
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
        document.getElementById('ct-frame').innerHTML = `<table><tbody><tr>${frame.map(([t, on]) => cell(t, 'fill', on || 'var(--black)')).join('')}${cell('--lime-bright', 'plain')}</tr></tbody></table>`

        const rows = hues.map(h => `<tr><td>${h}</td>${cell(`--${h}-fill`, 'fill') + cell(`--${h}-tint`, 'bg') + cell(`--${h}-soft`, 'bg') + cell(`--${h}-edge`, 'border') + cell(`--${h}-ink`, 'text')}</tr>`).join('')
        document.getElementById('ct-hues').innerHTML = `<table><thead><tr><th>Hue</th><th>-fill</th><th>-tint</th><th>-soft</th><th>-edge</th><th>-ink</th></tr></thead><tbody>${rows}</tbody></table>`

        const greys = [0, 1, 2, 3, 4, 5, 6, 7].map(n => cell(`--grey-${n}`, 'plain')).join('')
        const others = ['--black', '--white', '--yellow-fill', '--yellow-edge'].map(t => cell(t, 'plain')).join('')
        document.getElementById('ct-greys').innerHTML = `<table><tbody><tr>${greys}</tr><tr>${others}</tr></tbody></table>`
    }

    function renderTier2() {
        const neutrals = [['--bg-ground', 'bg'], ['--bg-page', 'bg'], ['--bg-widget', 'bg'], ['--bg-sunken', 'bg'], ['--border-line', 'border'], ['--border', 'border'], ['--text-muted', 'text'], ['--text', 'text'], ['--text-on-fill', 'plain']]
        document.getElementById('ct-neutrals').innerHTML = `<table><thead><tr><th>Token</th><th>Colour</th></tr></thead><tbody>${neutrals.map(([t, k]) => `<tr><td><code>${t}</code></td>${cell(t, k)}</tr>`).join('')}</tbody></table>`

        const meanings = ['note', 'tip', 'important', 'warning', 'attention', 'danger', 'question', 'example', 'good', 'error',
            ...Array.from({ length: 10 }, (_, i) => `palette-${i + 1}`), 'theme']
        const rows = meanings.map(m => `<tr><td><b>${m}</b></td>${
            cell(`--bg-${m}`, 'bg') + cell(`--bg-${m}-soft`, 'bg') + cell(`--bg-${m}-fill`, 'fill', m === 'theme' ? 'var(--text-on-theme)' : undefined) + cell(`--border-${m}`, 'border') + cell(`--text-${m}`, 'text')
        }</tr>`).join('')
        const topic = `<tr style="--topic-shade: var(--topic-2)"><td><b>topic</b></td>${cell('--bg-topic', 'bg')}<td></td>${cell('--bg-topic-fill', 'fill', 'var(--text-on-topic)')}${cell('--border-topic', 'border')}${cell('--text-topic', 'text')}</tr>`
        const highlight = `<tr><td><b>highlight</b></td>${cell('--bg-highlight', 'bg')}<td></td><td></td>${cell('--border-highlight', 'border')}<td></td></tr>`
        document.getElementById('ct-meanings').innerHTML = `<table><thead><tr><th>Meaning</th><th>bg (tint)</th><th>bg …-soft</th><th>bg …-fill</th><th>border (edge)</th><th>text (ink)</th></tr></thead><tbody>${rows}${topic}${highlight}</tbody></table>`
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
