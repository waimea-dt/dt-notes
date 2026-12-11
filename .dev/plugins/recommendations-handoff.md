# Handoff: recommendations as a list (2026-12-11)

Rework the recommendations plugin from cards into a list. Nothing built yet: this is the plan, waiting on the questions below.

Design ideas (option B - List): https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q#artboard-b73f48bb4aa1

## The design

- Logo at the left (if any), then the name: an `h3` holding the link, an external-link icon after it, and a ★ Recommended pill beside it.
- Under the name: a note (one paragraph), then a row of tag pills.
- Filter: pill toggles with counts (`All 5 · Recommended 2 · Web 2 …`), not the current `<details>` / `<summary>`.

## Where things stand

- Plugin: `docs/_plugins/content/recommendations.js` (~340 lines), `docs/_css/content/recommendations.css` (~355 lines), test page `docs/_tests/recommendations.md`.
- Card titles are already `h3.recommendations-title` (built by `makeTitleHeading`) - uncommitted at the time of writing, see below.
- Pages (marker `<!-- recommendations -->`, or `<!-- recommendations media -->`):
    - `docs/tools/*.md`: 16 pages, ~100 items. Optional logo, bold tags, then **289 plain feature bullets** (to become paragraphs).
    - `docs/nerdery/{books,movies,tv,docos}.md`: 130 items. Poster, genre tags, a year bullet, and a paragraph already.
- Tags come from the bold sub-items, matched against `METADATA` in the JS (icon + title). Unknown bold items exist: "Popular choice", "Great for learning".
- No external-link icon convention on the site yet: use Lucide `external-link`.

## Plan

1. One markdown format for both families (the media pages already use it):

    ```markdown
    - ![Graphite logo](_assets/graphite.svg)
        [Graphite](https://graphite.art/)

        - **Recommended**
        - **Online**
        - **Free**

        Vector graphics editor that runs in your browser. Great for logos and icons.
    ```

2. Plugin rework:
    - Each item a grid: logo | `h3` (link + external icon + Recommended pill) / note / tag pills.
    - Tag pills from `METADATA`, with a short label (show "Web" for **Online**; keep the keywords). Recommended only as the pill by the name.
    - Unknown bold items: fold into the note.
    - Filter: single-select toggles with counts; items hidden with `hidden`.
    - CSS rebuilt on theme tokens and `plugin-parts.css`; most of the card CSS goes.
    - Update the test page.
3. Content: draft ~100 short paragraphs from the tool bullets (British English, student-friendly, 1-2 sentences). Steve reviews (page by page, or one batch). Fix `grahite.art` → `graphite.art` (`docs/tools/image-edit.md`).
4. Checks: `lint.js`, `compare.js` / `contrast.js` on `recommendations`, screenshots of a tools page and a media page in both themes.

## Questions for Steve (answer before building)

1. **Media pages**: list too, poster as a small portrait thumbnail at the left (recommended: one look site-wide), or keep cards for media?
2. **No logo**: monogram tile ("G", as in the design) so names align (recommended), or name flush left?
3. **Filter position**: one page-wide row under the h1 (recommended: movies has 9 sections and ~25 genres), or per section as in the design?
4. **Filter style**: the site's `.btn-segments` group (CLAUDE.md convention for a choice between options), or separate pills as in the design (a new shared pill variant in `buttons.css`)?
5. **New tags**: add Open source / Windows only (as in the design) and turn matching text into tags, or keep the current set?
6. **Media year**: muted after the title ("War Games · 1983"), or a pill?

## Uncommitted work in the tree (as of this handoff)

Reviewed but not committed - commit separately:

- `docs/_plugins/easter/easter.js` + `docs/_css/easter/easter.css`:
    - Trophy amber when every secret is found; the panel count ignores hidden secrets (was 13/12).
    - 42 secret: no overlay flash between images (each image stays until the next).
    - Trophy centred in its tile (the hidden tap badge is absolute), with the extra space as a margin below.
- `docs/_plugins/content/recommendations.js` + `docs/_css/content/recommendations.css`: card titles as `h3` (this rework builds on it).
