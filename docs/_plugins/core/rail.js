/**
 * rail.js - The topic rail down the left of every page, and the header of the topic panel.
 *
 * The rail, top to bottom: the mascot (home), search, a tile per topic (the root _sidebar.md's
 * menu before its first ---, coloured by position as in core/topic.js), plain icons for the
 * root menu's other links, then the theme toggle (core/theme-toggle.js adds it to .rail-end).
 * The current topic's tile or link has a pip beside it.
 *
 * The topic panel is Docsify's sidebar: a topic's menu lists its sub-topics, a sub-topic's its
 * own pages. The panel's header names the menu beside its icon on a tile (as on the menu's row in
 * its topic's menu) - a link to the menu's landing page - with a link back to the topic for a
 * sub-topic's menu. The group holding the current page gets data-current-group (its tint, sidebar.css).
 *
 * Every tile goes to its topic's home page and opens the panel; the header's hide button (or
 * Docsify's \ shortcut) hides it, through Docsify's own toggle; while it's hidden, a show button
 * under search brings it back. Search, and Docsify's search shortcuts (/, Ctrl+K), open the panel
 * and focus its search box. On phones the rail and panel are Docsify's drawer: picking a page
 * closes it, moving to another menu keeps it open. On wide screens the panel closes when you
 * arrive on the home page, or a root page the root menu doesn't list (mac.md), and opens again
 * when you leave.
 *
 * Usage in markdown:
 *   No markdown syntax. The rail is built from the root _sidebar.md.
 */
;(function () {
    const { fetchSidebarLinks, currentSidebarItem, createLucideIcons, escapeHtml } = window.DocsifyUtils

    const wideScreen = window.matchMedia('(min-width: 641px)')
    const topicFolder = path => path.replace(/\.md$/, '').split('/').filter(Boolean)[0] ?? ''   // the menu links /_glossary.md, the route is /_glossary
    const isPanelOpen = () => document.querySelector('.sidebar')?.classList.contains('show')

    // Docsify's toggle keeps its state and aria-expanded in step, so open and close through it
    function setPanel(open) {
        if (isPanelOpen() !== open) document.querySelector('.sidebar-toggle-button')?.click()
    }

    // A panel that's just opening can't take focus yet (Docsify transitions it out of
    // visibility: hidden), so try now, and again once it has slid in
    function focusSearch() {
        const input = document.querySelector('.sidebar .search input')
        if (!input) return
        input.focus()
        if (document.activeElement !== input) {
            document.querySelector('.sidebar').addEventListener('transitionend', () => input.focus(), { once: true })
        }
    }

    // Docsify's search shortcuts (/, Ctrl+K, Cmd+K) can't reach the box while the panel is shut:
    // open it first. Not while typing, where / and Ctrl+K belong to the field or editor.
    function openSearchOnShortcut(event) {
        const key = event.key.toLowerCase()
        const isShortcut = (key === '/' && !event.ctrlKey && !event.metaKey) || (key === 'k' && (event.ctrlKey || event.metaKey))
        const isTyping = event.target.closest?.('input, textarea, select, [contenteditable]')
        if (!isShortcut || isTyping || isPanelOpen()) return
        setPanel(true)
        focusSearch()
    }

    // A rail link: the menu item's icon, its name as the label and tooltip
    function railLink(link, className) {
        const name = escapeHtml(link.text)
        return `<a class="${className}" href="#${link.path}" aria-label="${name}" title="${name}">${link.icon}</a>`
    }

    // Topics take the palette slots in menu order, as in core/topic.js (theme.css colours the classes)
    const topicTile = (link, index) => railLink(link, `rail-tile topic topic-${index + 1}`)

    function markCurrent(routePath) {
        const current = topicFolder(routePath)
        for (const link of document.querySelectorAll('.rail :is(.rail-tile, .rail-link)')) {
            const isCurrent = Boolean(current) && topicFolder(link.getAttribute('href').slice(1)) === current
            link.classList.toggle('current', isCurrent)
            if (isCurrent) link.setAttribute('aria-current', 'true')
            else link.removeAttribute('aria-current')
        }
    }

    async function fillRail(rail, routePath) {
        const [topics = [], ...others] = await fetchSidebarLinks()
        rail.querySelector('.rail-topics').innerHTML = topics.map(topicTile).join('')
        rail.querySelector('.rail-links').innerHTML = others.flat().map(link => railLink(link, 'rail-link')).join('')
        for (const group of rail.querySelectorAll('.rail-topics, .rail-links')) group.style.setProperty('--rail-rows', group.children.length)   // rail.css: how far it can shrink
        createLucideIcons()
        markCurrent(routePath)
    }

    function buildRail() {
        const rail = document.createElement('nav')
        rail.className = 'rail'
        rail.setAttribute('aria-label', 'Topics')
        rail.innerHTML = `
            <a class="rail-home" href="#/" aria-label="Home" title="Home"><img src="_assets/macs/macintosh.svg" alt=""></a>
            <button type="button" class="rail-button rail-search" aria-label="Search" title="Search (/)"><i data-lucide="search"></i></button>
            <button type="button" class="rail-button rail-show" aria-label="Show menu" title="Show menu (\\)"><i data-lucide="chevrons-right"></i></button>
            <div class="rail-topics"></div>
            <div class="rail-links"></div>
            <div class="rail-end"></div>`

        rail.addEventListener('click', event => {
            if (event.target.closest('.rail-tile')) {
                setPanel(true)   // the link itself goes to the topic's home page
            } else if (event.target.closest('.rail-search')) {
                setPanel(true)
                focusSearch()
            } else if (event.target.closest('.rail-show')) {
                setPanel(true)
            }
        })

        document.querySelector('.sidebar').before(rail)   // before the panel: tab order follows the screen (WCAG 2.4.3)
        return rail
    }

    // The panel's header: the menu's name (--topic-name, core/topic.js) on its icon tile, a link
    // back to its topic when it's a sub-topic's menu, and the hide button
    function buildPanelHeader() {
        const header = document.createElement('div')
        header.className = 'panel-header'
        header.innerHTML = `
            <div class="panel-heading">
                <a class="panel-back" hidden><i data-lucide="chevron-left"></i><span></span></a>
                <a class="panel-name">
                    <span class="panel-icon" aria-hidden="true" hidden></span>
                    <span class="panel-title"></span>
                </a>
            </div>
            <button type="button" class="rail-button panel-hide" aria-label="Hide menu" title="Hide menu (\\)"><i data-lucide="chevrons-left"></i></button>`
        header.querySelector('.panel-hide').addEventListener('click', () => setPanel(false))
        document.querySelector('.sidebar').prepend(header)
    }

    // Back to the topic's landing page, whose menu lists its sub-topics (core/topic.js sets these)
    function updateBackLink() {
        const back = document.querySelector('.panel-back')
        const { menuParent, menuParentName } = document.body.dataset
        if (!back) return
        back.hidden = !menuParent
        if (!menuParent) return
        back.setAttribute('href', `#${menuParent}`)
        back.querySelector('span').textContent = menuParentName
    }

    // The menu's icon, as on its row in the topic's menu (core/topic.js sets data-menu-icon from the
    // menu label). Only redrawn when it changes, so the header doesn't flicker page to page.
    function updatePanelIcon() {
        const tile = document.querySelector('.panel-icon')
        const icon = document.body.dataset.menuIcon ?? ''
        if (!tile || tile.dataset.icon === icon) return
        tile.dataset.icon = icon
        tile.innerHTML = icon
        tile.hidden = !icon
        createLucideIcons()
    }

    // The menu's name and icon link to its landing page (core/topic.js sets data-menu-home): back to
    // the top of Python from any Python page. No page to go to, no link.
    function updatePanelLink() {
        const link = document.querySelector('.panel-name')
        const home = document.body.dataset.menuHome
        if (!link) return
        if (home) link.setAttribute('href', `#${home}`)
        else link.removeAttribute('href')
    }

    // A menu row is a flex row (sidebar.css), where loose text and bold / italic each become their
    // own column ("Week 2: **State**"): keep everything after the icon together in one span
    function wrapMenuLabels() {
        for (const item of document.querySelectorAll('.sidebar-nav li > a[href], .sidebar-nav li.group > p')) {
            if (item.closest('.app-sub-sidebar') || item.querySelector(':scope > .menu-label')) continue
            const [first, ...rest] = item.childNodes
            const startsWithIcon = first?.nodeType === Node.ELEMENT_NODE && first.matches('i, svg')
            const label = document.createElement('span')
            label.className = 'menu-label'
            label.append(...(startsWithIcon ? rest : item.childNodes))
            item.append(label)
        }
    }

    // The group holding the current page, for its tint (sidebar.css). Docsify keeps the menu
    // from page to page within a folder, so unmark the others.
    function markCurrentGroup() {
        const { group: current } = currentSidebarItem()
        for (const group of document.querySelectorAll('.sidebar-nav li.group')) {
            group.toggleAttribute('data-current-group', group === current)
        }
    }

    // Phones: choosing a page (or a heading) closes the drawer; moving to another menu - a tile, a
    // sub-topic, the back link, all links to a folder - keeps it open on the new menu
    let keepDrawerOpen = false

    function closeDrawerOnPage(event) {
        if (wideScreen.matches) return
        const link = event.target.closest(':is(.sidebar, .rail) a[href]')
        if (!link) return
        keepDrawerOpen = link.getAttribute('href').endsWith('/')
        if (!keepDrawerOpen) setPanel(false)
    }

    // No menu for the panel to show: the home page, or a page in the docs root that the root menu
    // doesn't list (mac.md, the 404 page) - Docsify gives it no current item, so no headings either
    function hasNoMenu(path) {
        if (path === '/') return true
        return document.body.hasAttribute('data-root-page') && !currentSidebarItem().item
    }

    window.DocsifyUtils.registerPlugin(function (hook, vm) {
        let hadNoMenu = null

        hook.mounted(function () {
            buildPanelHeader()
            fillRail(buildRail(), vm.route.path)
            document.addEventListener('keydown', openSearchOnShortcut)
            document.addEventListener('click', closeDrawerOnPage)

            // Opening on the home page: shut the panel before the first page shows (Docsify opens it
            // on wide screens), so it doesn't appear and then slide away (sidebar.css: no
            // transitions until body.ready)
            const startPath = location.hash.slice(1).split('?')[0] || '/'
            if (wideScreen.matches && startPath === '/') {
                setPanel(false)
                hadNoMenu = true
            }
        })

        hook.doneEach(function () {
            const noMenu = hasNoMenu(vm.route.path)
            // Only on the way into or out of a page with no menu, so a panel hidden by hand stays hidden
            if (wideScreen.matches && noMenu !== hadNoMenu) setPanel(!noMenu)
            hadNoMenu = noMenu
            document.querySelector('.rail')?.toggleAttribute('data-no-menu', noMenu)   // no menu to show: no show button (rail.css)
            wrapMenuLabels()
            markCurrentGroup()
            markCurrent(vm.route.path)
            updateBackLink()
            updatePanelIcon()
            updatePanelLink()
            if (keepDrawerOpen) setPanel(true)   // Docsify may have closed it on the way
            keepDrawerOpen = false
        })
    })
})()
