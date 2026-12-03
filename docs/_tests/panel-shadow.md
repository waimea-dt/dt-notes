# Panel Shadow

Trial: a faint drop shadow on the shell's panels (rail, sidebar, page, headings). Tweak `--test-panel-shadow` on `:root` in devtools. The style goes when you leave this page.

<style>
    :root {
        --test-panel-shadow: 0 1px 2px color-mix(in srgb, var(--shadow-color) 5%, transparent),
                             0 2px 8px color-mix(in srgb, var(--shadow-color) 5%, transparent);
    }

    .rail, .sidebar, .markdown-section, .app-sub-sidebar {
        box-shadow: var(--test-panel-shadow);
    }
</style>

[Code Blocks](../programming/python/basics/blocks.md ':include')
