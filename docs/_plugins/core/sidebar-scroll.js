/**
 * sidebar-scroll.js - Scrolling in the sidebar menu and the rail: fades instead of a scrollbar,
 * and the current page kept in view.
 *
 * Marks .sidebar-nav and .rail with data-more-above / data-more-below while there's more to
 * scroll to that way; sidebar.css fades them out at those ends. Kept up to date as they scroll,
 * resize or change (a new page's menu, the rail's tiles arriving). One that fits gets no fades.
 * After each page loads, scrolls the menu so the current page is in sight, if it isn't.
 *
 * Usage in markdown:
 *   No markdown syntax.
 */
;(function () {
    function updateFades(el) {
        el.toggleAttribute('data-more-above', el.scrollTop > 1)
        el.toggleAttribute('data-more-below', el.scrollTop + el.clientHeight < el.scrollHeight - 1)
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
        // The rail is built on mounted (core/rail.js), so both are there by ready
        hook.ready(function () {
            for (const el of document.querySelectorAll('.sidebar-nav, .rail')) {
                const refresh = () => updateFades(el)
                el.addEventListener('scroll', refresh, { passive: true })
                new ResizeObserver(refresh).observe(el)
                // Docsify re-renders the menu in place; the rail's tiles arrive after a fetch
                new MutationObserver(refresh).observe(el, { childList: true, subtree: true })
                refresh()
            }
        })

        hook.doneEach(scrollToCurrent)
    })
})()
