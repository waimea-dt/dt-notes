/**
 * breadcrumb.js - A breadcrumb trail above each page: its topic, sub-topic... then its sidebar group.
 *
 * Built from the route and the sidebar menus, so there is no trail to write by hand: each folder
 * on the way to the page is named by its link in the parent folder's _sidebar.md Menu list (the
 * root menu names the topics, and after its --- Computing History, Useful Tools...). A folder that no parent menu lists is left out. The last crumb is
 * the sidebar group holding the current page, when it has one. A folder's README doesn't link
 * to itself.
 *
 * After the trail (both in .page-trail), the page's place in its sidebar list: "4 of 7" and a dot
 * per page, each a link to it (its name on hover), the current one ringed. None for a list of one.
 *
 * Usage in markdown:
 *   No markdown syntax.
 */
;(function () {
    const { fetchSidebarLinks, escapeHtml } = window.DocsifyUtils

    // A folder's menu links, after its --- too: the root lists Computing History, Useful Tools... there
    const menuLinks = async folder => (await fetchSidebarLinks(folder)).flat()

    // [{ text, path }] for each folder above the page that its parent's menu names
    async function folderCrumbs(routePath) {
        const folders = routePath.split('/').filter(Boolean).slice(0, -1)
        const menus = await Promise.all(folders.map((_, i) => menuLinks(folders.slice(0, i).join('/'))))
        return folders
            .map((_, i) => menus[i].find(item => item.path === `/${folders.slice(0, i + 1).join('/')}/`))
            .filter(Boolean)
    }

    function currentGroupName() {
        return document.querySelector('.sidebar-nav li.group:has(li[aria-current]) > p')?.textContent.trim()
    }

    // "4 of 7" and a dot per page in the current page's list, each a link to it. None for a list of
    // one, or a folder's README.
    function pagePosition() {
        const current = document.querySelector('.sidebar-nav li[aria-current]')
        const links = current ? [...current.parentElement.children].map(li => li.querySelector(':scope > a.page-link:not([href$="/"])')).filter(Boolean) : []
        const here = links.findIndex(link => link.parentElement === current)
        if (links.length < 2 || here < 0) return null   // not on a landing page its menu lists

        const dot = (link, i) => {
            const name = escapeHtml(link.textContent.trim())
            const state = i < here ? 'done' : i === here ? 'current' : 'todo'
            return `<a class="page-dot ${state}" href="${link.getAttribute('href')}" data-tooltip="${name}" aria-label="Page ${i + 1}: ${name}"${i === here ? ' aria-current="page"' : ''}></a>`
        }
        const position = document.createElement('div')
        position.className = 'page-position'
        position.innerHTML = `<span class="page-position-count">${here + 1} of ${links.length}</span><span class="page-position-dots">${links.map(dot).join('')}</span>`
        return position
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
        // The trail is only known once the page is drawn (doneEach), a frame after its content. Until
        // then the new page shows the last page's trail, so its content doesn't jump down a frame later.
        let lastTrail = ''

        hook.afterEach(function (html, next) {
            next(lastTrail + html)
        })

        hook.doneEach(function () {
            const route = vm.route.path
            folderCrumbs(route).then(crumbs => {
                if (vm.route.path !== route) return   // moved to another page while fetching
                const section = document.querySelector('.markdown-section')
                if (!section) return
                section.querySelector(':scope > .page-trail')?.remove()
                lastTrail = ''
                const groupName = currentGroupName()
                const nav = breadcrumbNav(crumbs, groupName)
                if (!nav) return
                const trail = document.createElement('div')
                trail.className = 'page-trail'
                trail.append(nav, pagePosition() ?? '')
                section.prepend(trail)
                lastTrail = trail.outerHTML
            })
        })
    })
})()
