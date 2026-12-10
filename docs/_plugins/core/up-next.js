/**
 * up-next.js - Previous and Up next links: the pages either side of this one in the sidebar.
 *
 * Taken from the sidebar Docsify has drawn: the next / previous page in the current page's list;
 * past either end of a group, the nearest page of the group beside it ("Python Advanced: Error
 * Handling"). The ends of the menu (or a ---) get no link; a folder's README (listed or not) and
 * pages in no menu get none at all.
 * Both go side by side at the end of every page, with a chevron. On very wide screens the same Up
 * next link is also pinned under the headings panel, at the panel's height (--up-next-panel-height
 * on <body>, kept up to date here), the panel stopping short of it (--up-next-link-height);
 * up-next.css hides it below that width.
 *
 * Marks <body>:    data-up-next while the page has a next page.
 * Marks .markdown-section: data-page-turn while it has the links.
 *
 * Usage in markdown:
 *   No markdown syntax. The pages are whatever is either side in the sidebar.
 */
;(function () {
    const { currentSidebarItem, sidebarGroupName, escapeHtml } = window.DocsifyUtils

    // The page beside the current one, forward or back: the next / previous in its list, or the
    // nearest page of a group beside it (named with the group). Past the end of a group, carry on
    // beside the group; never past the end of a list, which is the menu's end or a ---.
    function pageBeside(forward) {
        const step = forward ? 'nextElementSibling' : 'previousElementSibling'
        let { item } = currentSidebarItem()
        while (item) {
            for (let other = item[step]; other; other = other[step]) {
                const link = other.querySelector(':scope > a[href]')
                if (link) return { link }
                const links = other.matches('.group') ? other.querySelectorAll(':scope > ul > li > a[href]') : []
                if (links.length) return { link: links[forward ? 0 : links.length - 1], group: sidebarGroupName(other) }
            }
            item = item.parentElement.closest('.sidebar-nav li.group')
        }
        return null
    }

    const pageTitle = ({ link, group }) => escapeHtml(group ? `${group}: ${link.textContent.trim()}` : link.textContent.trim())

    function navOf(className, label, html) {
        const nav = document.createElement('nav')
        nav.className = className
        nav.setAttribute('aria-label', label)
        nav.innerHTML = html
        return nav
    }

    // A link to the page, its chevron on the outside
    const text = (page, label) => `<span><span class="page-turn-label">${label}</span> ${pageTitle(page)}</span>`
    const backLink = back => `<a class="page-back" href="${back.link.getAttribute('href')}"><i data-lucide="chevron-left"></i>${text(back, 'Previous')}</a>`
    const nextLink = next => `<a class="page-next" href="${next.link.getAttribute('href')}">${text(next, 'Up next')}<i data-lucide="chevron-right"></i></a>`

    // The headings panel is drawn afresh for each page, so watch the new one; and the pinned link,
    // which the panel leaves room for (up-next.css)
    const panelHeight = new ResizeObserver(entries => entries.forEach(({ target }) => {
        const name = target.matches('.up-next') ? '--up-next-link-height' : '--up-next-panel-height'
        document.body.style.setProperty(name, `${target.offsetHeight}px`)
    }))

    window.DocsifyUtils.registerPlugin(function (hook, vm) {
        hook.doneEach(function () {
            const section = document.querySelector('.markdown-section')
            section?.querySelectorAll(':scope > :is(.page-turn, .up-next)').forEach(nav => nav.remove())
            panelHeight.disconnect()

            const isLanding = vm.route.path.endsWith('/')   // a folder's README, even when its menu lists it (Overview)
            const back = isLanding ? null : pageBeside(false)
            const next = isLanding ? null : pageBeside(true)
            document.body.toggleAttribute('data-up-next', Boolean(next && section))
            section?.toggleAttribute('data-page-turn', Boolean(back || next))   // up-next.css: the page's end spacing
            if (!section || !(back || next)) return

            section.append(navOf('page-turn', 'Previous and next pages', (back ? backLink(back) : '') + (next ? nextLink(next) : '')))
            if (next) section.append(navOf('up-next', 'Up next', nextLink(next)))
            window.DocsifyUtils.createLucideIcons()
            if (!next) return

            const panel = document.querySelector('.sidebar li[aria-current] > .app-sub-sidebar')
            if (!panel) return
            panelHeight.observe(panel)
            panelHeight.observe(section.querySelector(':scope > .up-next'))
        })
    })
})()
