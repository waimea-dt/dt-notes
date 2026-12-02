/**
 * sidebar-scroll.js - The sidebar menu's scrolling: fades instead of a scrollbar, and the
 * current page kept in view.
 *
 * Marks .sidebar-nav with data-more-above / data-more-below while there's more menu to scroll to
 * that way; sidebar.css fades the menu out at those ends. Kept up to date as the menu scrolls,
 * resizes or changes (a new page's menu). A menu that fits gets no fades.
 * After each page loads, scrolls the menu so the current page is in sight, if it isn't.
 *
 * Usage in markdown:
 *   No markdown syntax.
 */
;(function () {
    function updateFades(nav) {
        nav.toggleAttribute('data-more-above', nav.scrollTop > 1)
        nav.toggleAttribute('data-more-below', nav.scrollTop + nav.clientHeight < nav.scrollHeight - 1)
    }

    // A third of the way down, so the pages around it show too
    function scrollToCurrent() {
        const nav = document.querySelector('.sidebar-nav')
        const link = nav?.querySelector('li[aria-current] > a')
        if (!link) return
        const navBox = nav.getBoundingClientRect()
        const linkBox = link.getBoundingClientRect()
        if (linkBox.top < navBox.top || linkBox.bottom > navBox.bottom) {
            nav.scrollTop += linkBox.top - navBox.top - navBox.height / 3
        }
    }

    window.DocsifyUtils.registerPlugin(function (hook) {
        hook.ready(function () {
            const nav = document.querySelector('.sidebar-nav')
            if (!nav) return
            const refresh = () => updateFades(nav)
            nav.addEventListener('scroll', refresh, { passive: true })
            new ResizeObserver(refresh).observe(nav)
            // Docsify re-renders the menu in place
            new MutationObserver(refresh).observe(nav, { childList: true, subtree: true })
            refresh()
        })

        hook.doneEach(scrollToCurrent)
    })
})()
