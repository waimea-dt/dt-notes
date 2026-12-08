/**
 * sidebar-scroll.js - Scrolling in the sidebar menu and the rail: fades instead of a scrollbar,
 * and the current page kept in view.
 *
 * Marks .sidebar-nav and .rail with data-more-above / data-more-below while there's more to
 * scroll to that way; sidebar.css fades them out at those ends. Kept up to date as they scroll,
 * resize or change (a new page's menu, the rail's tiles arriving). One that fits gets no fades.
 * After each page loads, scrolls the menu so the current page is in sight, if it isn't.
 * Sets --sidebar-scrollbar on :root to the page's scrollbar width, for the headings panel.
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
        const { link } = window.DocsifyUtils.currentSidebarItem()
        if (!nav || !link) return
        const navBox = nav.getBoundingClientRect()
        const linkBox = link.getBoundingClientRect()
        if (linkBox.top < navBox.top || linkBox.bottom > navBox.bottom) {
            nav.scrollTop += linkBox.top - navBox.top - navBox.height / 3
        }
    }

    // The page's scrollbar width (0 for overlay scrollbars), so the headings panel clears it (sidebar.css)
    function measureScrollbar() {
        const content = document.querySelector('main > .content')
        if (!content) return
        document.documentElement.style.setProperty('--sidebar-scrollbar', `${content.offsetWidth - content.clientWidth}px`)
    }

    window.DocsifyUtils.registerPlugin(function (hook) {
        // The rail is built on mounted (core/rail.js), so both are there by ready
        hook.ready(function () {
            const content = document.querySelector('main > .content')
            if (content) new ResizeObserver(measureScrollbar).observe(content)
            for (const el of document.querySelectorAll('.sidebar-nav, .rail')) {
                const refresh = () => updateFades(el)
                el.addEventListener('scroll', refresh, { passive: true })
                new ResizeObserver(refresh).observe(el)
                // Docsify re-renders the menu in place; the rail's tiles arrive after a fetch
                new MutationObserver(refresh).observe(el, { childList: true, subtree: true })
                refresh()
            }
        })

        // A new page may gain or lose the scrollbar without .content resizing
        hook.doneEach(function () {
            measureScrollbar()
            scrollToCurrent()
        })
    })
})()
