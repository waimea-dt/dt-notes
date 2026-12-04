# Panel Border

Trial: a very light hairline round the shell's panels (rail, sidebar, page, headings). Drawn as a 1px spread shadow, so the layout doesn't move. Tweak `--test-panel-border` on `:root` in devtools. The style goes when you leave this page.

<style>
    :root {
        --test-panel-border: color-mix(in srgb, var(--shadow-color) 10%, transparent);
    }

    .rail, .sidebar, .markdown-section, .app-sub-sidebar {
        box-shadow: 0 0 0 1px var(--test-panel-border);
    }
</style>

[Code Blocks](../programming/python/basics/blocks.md ':include')
