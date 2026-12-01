/**
 * breadcrumb.js - A breadcrumb trail above each page: its topic, sub-topic... then its sidebar group.
 *
 * Built from the route and the sidebar menus, so there is no trail to write by hand: each folder
 * on the way to the page is named by its link in the parent folder's _sidebar.md Menu list (the
 * root menu names the topics). A folder that no parent menu lists is left out. The last crumb is
 * the sidebar group holding the current page, when it has one. A folder's README doesn't link
 * to itself.
 *
 * Usage in markdown:
 *   No markdown syntax.
 */
;(function () {
    const { fetchSidebarMenu, escapeHtml } = window.DocsifyUtils

    // [{ text, path }] for each folder above the page that its parent's menu names
    async function folderCrumbs(routePath) {
        const folders = routePath.split('/').filter(Boolean).slice(0, -1)
        const menus = await Promise.all(folders.map((_, i) => fetchSidebarMenu(folders.slice(0, i).join('/'))))
        return folders
            .map((_, i) => menus[i].find(item => item.path === `/${folders.slice(0, i + 1).join('/')}/`))
            .filter(Boolean)
    }

    function currentGroupName() {
        return document.querySelector('.sidebar-nav li.group:has(li[aria-current]) > p')?.textContent.trim()
    }

    function breadcrumbNav(crumbs, groupName) {
        const items = crumbs.map(crumb => `<li><a href="#${crumb.path}">${escapeHtml(crumb.text)}</a></li>`)
        if (groupName) items.push(`<li>${escapeHtml(groupName)}</li>`)
        if (!items.length) return null

        const nav = document.createElement('nav')
        nav.className = 'breadcrumb'
        nav.setAttribute('aria-label', 'Breadcrumb')
        nav.innerHTML = `<ol>${items.join('')}</ol>`
        return nav
    }

    window.DocsifyUtils.registerPlugin(function (hook, vm) {
        hook.doneEach(function () {
            const route = vm.route.path
            folderCrumbs(route).then(crumbs => {
                if (vm.route.path !== route) return   // moved to another page while fetching
                const section = document.querySelector('.markdown-section')
                if (!section) return
                section.querySelector(':scope > .breadcrumb')?.remove()
                const nav = breadcrumbNav(crumbs, currentGroupName())
                if (nav) section.prepend(nav)
            })
        })
    })
})()
