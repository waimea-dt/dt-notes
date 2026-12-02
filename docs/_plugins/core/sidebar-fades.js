/**
 * sidebar-fades.js - Scroll hints for the sidebar menu, in place of its scrollbar.
 *
 * Marks .sidebar-nav with data-more-above / data-more-below while there's more menu to scroll to
 * that way; sidebar.css fades the menu out at those ends. Kept up to date as the menu scrolls,
 * resizes, or changes (a new page's menu, a section opening). A menu that fits gets no fades.
 *
 * Usage in markdown:
 *   No markdown syntax.
 */
;(function () {
    function update(nav) {
        nav.toggleAttribute('data-more-above', nav.scrollTop > 1)
        nav.toggleAttribute('data-more-below', nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1)
    }

    window.DocsifyUtils.registerPlugin(function (hook) {
        hook.ready(function () {
            const nav = document.querySelector('.sidebar-nav')
            if (!nav) return
            const refresh = () => update(nav)
            nav.addEventListener('scroll', refresh, { passive: true })
            new ResizeObserver(refresh).observe(nav)
            // Docsify re-renders the menu in place; sections open and close by class (sidebar-sections.js)
            new MutationObserver(refresh).observe(nav, { childList: true, subtree: true, attributeFilter: ['class'] })
            refresh()
        })
    })
})()
