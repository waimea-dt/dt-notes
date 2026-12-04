# Navigation on the Ground

Trial: the rail, the topic menu and "On this page" sit on the ground colour, so the page is the only white panel (as in the Dribbble inspiration). Phones keep the drawer as it is. The style goes when you leave this page.

<style>
    :root {
        --test-panel-white: var(--color-bg);   /* the panel colour, before the override below */
    }

    @media screen and (min-width: 641px) {
        .rail, .sidebar {
            --color-bg: var(--color-ground);              /* panel background and the menu's scroll fades */
            --color-mono-1: var(--test-panel-white);      /* hover and the search box: white on the ground */
            background: var(--color-ground);
            box-shadow: none;   /* the live panel shadow (theme.css) */
        }
    }
</style>

[Code Blocks](../programming/python/basics/blocks.md ':include')
