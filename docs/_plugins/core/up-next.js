/**
 * up-next.js - An Up next tile: the next page in the current page's sidebar group, with a Continue link.
 *
 * Taken from the sidebar Docsify has drawn: the next item in the current page's list that links to
 * a page. The last page in a group (or before a ---), a folder's README and pages in no menu get no
 * tile. The tile goes at the end of the page; on very wide screens up-next.css pins it under the
 * headings panel, at the panel's height (--up-next-panel-height on <body>, kept up to date here).
 *
 * Marks <body>:    data-up-next while the page has a tile.
 *
 * Usage in markdown:
 *   No markdown syntax. The next page is whatever follows in the sidebar.
 */
;(function () {
    const { escapeHtml } = window.DocsifyUtils

    // The next item in the current page's list that links to a page (not a group heading)
    function nextPageLink() {
        let item = document.querySelector('.sidebar-nav li[aria-current]')?.nextElementSibling
        while (item && !item.querySelector(':scope > a[href]')) item = item.nextElementSibling
        return item?.querySelector(':scope > a[href]')
    }

    // A topic menu card (core/topic-menu.js's markup, topic-menu.css's look), all one link
    function upNextTile(link) {
        const tile = document.createElement('nav')
        tile.className = 'menu-container up-next'
        tile.setAttribute('aria-label', 'Up next')
        tile.innerHTML = `
            <div class="menu-item">
                <a class="topic-link" href="${link.getAttribute('href')}">
                    <div><span class="up-next-label">Up next</span> ${escapeHtml(link.textContent.trim())}</div>
                </a>
            </div>`
        return tile
    }

    // The headings panel is drawn afresh for each page, so watch the new one
    const panelHeight = new ResizeObserver(([entry]) => {
        document.body.style.setProperty('--up-next-panel-height', `${entry.target.offsetHeight}px`)
    })

    window.DocsifyUtils.registerPlugin(function (hook) {
        hook.doneEach(function () {
            const section = document.querySelector('.markdown-section')
            section?.querySelector(':scope > .up-next')?.remove()
            panelHeight.disconnect()

            const link = nextPageLink()
            document.body.toggleAttribute('data-up-next', Boolean(link && section))
            if (!link || !section) return

            section.append(upNextTile(link))
            const panel = document.querySelector('.sidebar li[aria-current] > .app-sub-sidebar')
            if (panel) panelHeight.observe(panel)
        })
    })
})()
