/**
 * topic.js - Colours each page by its topic, worked out from the order of the sidebar menus.
 *
 * The topic is the route's first folder (/cs/...), the sub-topic its second (/cs/complexity/...).
 *   - Topics take the palette slots --topic-1, --topic-2... (theme.css) in the order of the root
 *     _sidebar.md Menu list. Anything else (after the menu's ---, _tests, home) is neutral.
 *   - Links to sub-topics shift the topic hue from 0° (the first: the topic colour itself) up to +24°,
 *     in the order of the topic's own _sidebar.md Menu list; a grey topic's (DT Courses) get lighter
 *     instead (theme.css: slot 1 is the grey). Pages inside a sub-topic keep their topic's colour.
 *     Reordering a sidebar reassigns the colours: there is no list to keep up to date.
 *
 * Marks <body>:    .topic and the topic's slot class (.topic-2...) or .topic-neutral: theme.css
 *                  turns those into --topic-color / --topic-ink and the topic uses.
 *                  --topic-name: the name of the menu the panel shows (the deepest folder on the
 *                  route with its own _sidebar.md, as the menu above links to it - a sub-topic,
 *                  or deeper: a course's unit - else the topic's root menu label: Computer
 *                  Science, Useful Tools...) as a CSS string for content,
 *                  data-topic-icon (the topic's icon from the root menu, as rail.js shows it),
 *                  data-menu-icon / data-menu-home (the icon from that menu's label and its
 *                  landing page: core/rail.js's header),
 *                  data-menu-parent / data-menu-parent-name (the menu above, when the panel shows
 *                  a sub-topic's or deeper menu: core/rail.js's back link), data-root-page on a page in
 *                  the docs root (/_glossary), data-landing-page on a folder's README (and home).
 * Marks .markdown-section: data-hero while the page starts with a home or topic hero
 *                  (content/home.css, core/breadcrumb.css: set here, not :has(), which restyles
 *                  the whole page on any change).
 * Marks links:     the same classes on each sidebar / content link to a topic's folder (#/cs/) or a
 *                  sub-topic's (#/cs/complexity/, in its shade), so lists of topics show each one in
 *                  its own colour; these links also get .topic-link. Other links to a top-level
 *                  folder (#/history/) are marked neutral. A link to the landing page of the menu
 *                  the panel shows (an Overview item) also gets .menu-home; in the sidebar it
 *                  gets no topic classes, so it takes the page's colours.
 *
 * Usage in markdown:
 *   No markdown syntax. Style with var(--topic-color) / var(--topic-shade) or the tier 2 topic uses.
 */
;(function () {
    const { fetchSidebarLinks, fetchSidebarMenu } = window.DocsifyUtils

    // /cs/complexity/big-o → ['cs', 'complexity', 'big-o']. Without .md: sidebar links name pages
    // with it (/_glossary.md), routes typed or followed from the page don't (/_glossary).
    const folders = path => path.replace(/\.md$/, '').split('/').filter(Boolean)

    // { cs: { slot: 2, name: 'Computer Science' }, ..., tools: { name: 'Useful Tools' }, _glossary: ... }:
    // each folder or root page the root menu links to. Only the topics (before its first ---) take slots.
    async function topicsByFolder() {
        const [topics = [], ...others] = await fetchSidebarLinks()
        const key = item => folders(item.path)[0]
        return new Map([
            ...topics.map((item, i) => [key(item), { slot: i + 1, name: item.text, icon: item.icon, path: item.path }]),
            ...others.flat().map(item => [key(item), { name: item.text, icon: item.icon, path: item.path }]),
        ])
    }

    // A page in the docs root (/_glossary), not the home page or a folder's README (/cs/)
    const isRootPage = path => folders(path).length === 1 && !path.endsWith('/')

    // A sub-topic's name and step: n sub-topics spread evenly from 0 to 1 in menu order (only the
    // menu's sub-topic folders count, not its loose pages)
    async function findSubtopic(topic, subtopic) {
        const isSubtopic = item => item.path.endsWith('/') && folders(item.path).length === 2
        const menu = subtopic ? (await fetchSidebarMenu(topic)).filter(isSubtopic) : []
        const index = menu.findIndex(item => folders(item.path)[1] === subtopic)
        if (index < 0) return { step: 0 }
        const step = menu.length < 2 ? 0 : index / (menu.length - 1)
        return { step, name: menu[index].text, icon: menu[index].icon, path: menu[index].path }
    }

    // Clear an element's topic classes and shade step
    function unmark(el) {
        el.classList.remove('topic', 'topic-link', ...[...el.classList].filter(c => /^topic-(\d+|neutral|shaded)$/.test(c)))
        el.style.removeProperty('--topic-step')
    }

    // Mark an element with its topic's classes (theme.css colours them): the slot's, or neutral,
    // and a sub-topic's shade step
    function mark(el, slot, step = 0) {
        unmark(el)
        el.classList.add('topic', slot ? `topic-${slot}` : 'topic-neutral')
        el.classList.toggle('topic-shaded', step > 0)
        if (step > 0) el.style.setProperty('--topic-step', step)
    }

    // A CSS string custom property (for content: var(...)), or none when there's no text
    function setText(prop, text) {
        if (text) document.body.style.setProperty(prop, JSON.stringify(text))
        else document.body.style.removeProperty(prop)
    }

    // The menus from the topic down to the one the panel shows: each folder on the route with its own
    // _sidebar.md (Docsify shows the nearest one up), named as the menu above it links to it.
    // /courses/200dtd/kaplay/week1 → [DT Courses, 200DTD, Game Dev with Kaplay]
    async function findMenus(path, topic) {
        const menus = topic ? [{ folder: folders(path)[0], ...topic }] : []
        const routeFolders = path.endsWith('/') ? folders(path) : folders(path).slice(0, -1)
        for (let depth = 2; depth <= routeFolders.length && menus.length; depth++) {
            const folder = routeFolders.slice(0, depth).join('/')
            if (!(await fetchSidebarLinks(folder)).length) continue
            const link = (await fetchSidebarLinks(menus.at(-1).folder)).flat().find(item => item.path === `/${folder}/`)
            if (link) menus.push({ folder, name: link.text, icon: link.icon, path: link.path })
        }
        return menus
    }

    // Name the panel after the menu it shows, with the menu above it as the way back
    async function nameMenu(path, topic) {
        const menus = await findMenus(path, topic)
        const [parent, menu] = menus.length > 1 ? menus.slice(-2) : [undefined, menus[0]]
        setText('--topic-name', menu?.name)
        if (menu?.icon) document.body.dataset.menuIcon = menu.icon
        else delete document.body.dataset.menuIcon
        if (menu?.path) document.body.dataset.menuHome = menu.path
        else delete document.body.dataset.menuHome
        if (parent) {
            document.body.dataset.menuParent = parent.path
            document.body.dataset.menuParentName = parent.name
        } else {
            delete document.body.dataset.menuParent
            delete document.body.dataset.menuParentName
        }
    }

    // Links to a topic's folder (#/cs/) or a sub-topic's (#/cs/complexity/) show its colour,
    // wherever they appear. Other links to a top-level folder (#/history/) are marked neutral.
    async function colourTopicLinks(topics) {
        for (const link of document.querySelectorAll('.sidebar-nav a[href^="#/"], .markdown-section a[href^="#/"]')) {
            const path = link.getAttribute('href').slice(1).split('?')[0]
            const [topic, subtopic, ...deeper] = folders(path)
            const slot = topics.get(topic)?.slot
            const isMenuHome = path === document.body.dataset.menuHome
            link.classList.toggle('menu-home', isMenuHome)   // the panel's own landing page (Overview)

            // The panel's Overview: a page of this menu in the page's colours, not a link to another topic
            if (isMenuHome && link.closest('.sidebar-nav')) {
                unmark(link)
                continue
            }

            if (!subtopic) {
                mark(link, slot)
                link.classList.toggle('topic-link', Boolean(slot))
                continue
            }

            if (!slot || deeper.length || !path.endsWith('/')) continue
            const { name, step } = await findSubtopic(topic, subtopic)
            if (!name) continue
            mark(link, slot, step)
            link.classList.add('topic-link')
        }
    }

    const docsifyTopic = function (hook, vm) {
        let topics = new Map()

        // Waits for the sidebars (fetched once, then cached) so the page renders in its colour
        hook.beforeEach(function (content, next) {
            const [topic] = folders(vm.route.path)
            topicsByFolder().then(async topicMap => {
                topics = topicMap
                mark(document.body, topics.get(topic)?.slot)   // not the sub-topic's shade: only its links show that
                if (topics.get(topic)?.icon) document.body.dataset.topicIcon = topics.get(topic).icon
                else delete document.body.dataset.topicIcon
                await nameMenu(vm.route.path, topics.get(topic))
                document.body.toggleAttribute('data-root-page', isRootPage(vm.route.path))
                document.body.toggleAttribute('data-landing-page', vm.route.path.endsWith('/'))
                next(content)
            })
        })

        hook.doneEach(function () {
            const section = document.querySelector('.markdown-section')
            section?.toggleAttribute('data-hero', Boolean(section.querySelector(':scope > :is(.home-hero, .topic-hero)')))
            colourTopicLinks(topics)
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyTopic)
})()
