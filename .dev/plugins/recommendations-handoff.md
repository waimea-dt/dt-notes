# Handoff: recommendations filter (2026-12-16)

The lists are done: rows instead of cards (`docs/_plugins/content/recommendations.js`, its CSS and test page; the markdown format is in the JS header). What's left is the filter.

Design ideas (option B - List): https://claude.ai/artifact/4sG8aShiMVTzEgM2DPuc3Q#artboard-b73f48bb4aa1

## Now

A `<details>` under the h1 with one radio per tag (`addMetadataFilter`, `applyFilter`). Items that don't match get `data-filtered-out` (`display: none`). A section with no matches keeps its heading.

## The design

Pill toggles with counts (`All 5 · Recommended 2 · Web 2 …`), not the `<details>` / `<summary>`.

## Questions for Steve

1. **Position**: one page-wide row under the h1 (recommended: movies has 9 sections and ~25 genres), or per section as in the design?
2. **Style**: the site's `.btn-segments` group (CLAUDE.md convention for a choice between options), or separate pills as in the design (a new shared pill variant in `buttons.css`)?
