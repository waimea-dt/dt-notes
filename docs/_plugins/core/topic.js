/**
 * topic.js - Colours each page by its topic, worked out from the order of the sidebar menus.
 *
 * The topic is the route's first folder (/cs/...), the sub-topic its second (/cs/complexity/...).
 *   - Topics take the palette slots --topic-1, --topic-2... (theme.css) in the order of the root
 *     _sidebar.md Menu list. Anything else (after the menu's ---, _tests, home) is neutral.
 *   - Sub-topics shift the topic hue from 0° (the first: the topic colour itself) up to +24°, in the
 *     order of the topic's own _sidebar.md Menu list; a grey topic's (DT Courses) get lighter
 *     instead. Reordering a sidebar reassigns the colours: there is no list to keep up to date.
 *
 * Sets on <body>:  --topic-color (the topic's colour), --topic-shade (the sub-topic's shade),
 *                  --topic-ink (text / icons on either), --topic-name: the name of the menu the
 *                  panel shows (a sub-topic with its own _sidebar.md, else its topic's root menu
 *                  label: Computer Science, Useful Tools...) as a CSS string for content,
 *                  --topic-panel-color / data-menu-icon / data-menu-home (that menu's colour, the
 *                  icon from its menu label and its landing page: core/rail.js's header),
 *                  data-menu-parent / data-menu-parent-name (the topic, when the panel shows a
 *                  sub-topic's menu: core/rail.js's back link), data-root-page on a page in
 *                  the docs root (/_glossary), and data-grey-topic when the page's colour is a
 *                  grey (DT Courses, or neutral).
 * Sets on links:   --topic-color and --topic-ink on each sidebar / content link to a topic's folder
 *                  (#/cs/) or a sub-topic's (#/cs/complexity/, in its shade), so lists of topics
 *                  show each one in its own colour; these links also get the class topic-link.
 *
 * Usage in markdown:
 *   No markdown syntax. Style with var(--topic-color) / var(--topic-shade).
 */
;(function () {
    const { fetchSidebarLinks, fetchSidebarMenu } = window.DocsifyUtils

    const HUE_RANGE = 24           // degrees from the topic hue to the last sub-topic's
    const LIGHTNESS_RANGE = 0.2    // greys: OKLCH lightness from the topic's to the last sub-topic's

    // /cs/complexity/big-o → ['cs', 'complexity', 'big-o']. Without .md: sidebar links name pages
    // with it (/_glossary.md), routes typed or followed from the page don't (/_glossary).
    const folders = path => path.replace(/\.md$/, '').split('/').filter(Boolean)
    const greys = new Map()

    // A grey topic (DT Courses) has no hue to shift. Checked on the colour the theme gives the
    // slot: its red, green and blue are within a few steps of each other.
    function isGrey(slot) {
        if (!slot) return false
        if (!greys.has(slot)) {
            const probe = document.createElement('span')
            probe.style.color = `var(--topic-${slot})`
            document.body.append(probe)
            const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number)
            probe.remove()
            greys.set(slot, Math.max(r, g, b) - Math.min(r, g, b) < 24)
        }
        return greys.get(slot)
    }

    // A sub-topic's shade of its topic's colour: step 0 is the topic colour, step 1 the last
    // sub-topic's - further round the hue, or lighter for a grey. Greys use OKLab, which has no
    // hue: OKLCH treats a grey's hue as missing (0°, red), so lightening there tints it brown.
    function shade(colour, step, grey) {
        if (!step) return colour
        return grey
            ? `oklab(from ${colour} calc(l + ${LIGHTNESS_RANGE * step}) a b)`
            : `oklch(from ${colour} l c calc(h + ${HUE_RANGE * step}))`
    }

    // { cs: { slot: 2, name: 'Computer Science' }, ..., tools: { name: 'Useful Tools' }, _glossary: ... }:
    // each folder or root page the root menu links to. Only the topics (before its first ---) take slots.
    async function topicsByFolder() {
        const [topics = [], ...others] = await fetchSidebarLinks()
        const key = item => folders(item.path)[0].replace(/\.md$/, '')
        return new Map([
            ...topics.map((item, i) => [key(item), { slot: i + 1, name: item.text, icon: iconOf(item.label), path: item.path }]),
            ...others.flat().map(item => [key(item), { name: item.text, icon: iconOf(item.label), path: item.path }]),
        ])
    }

    // A menu label's icon tag: <i data-lucide="binary"></i> or <i class="ti ti-brand-python"></i>
    const iconOf = label => label.match(/<i\b[^>]*><\/i>/)?.[0] ?? ''

    // A page in the docs root (/_glossary), not the home page or a folder's README (/cs/)
    const isRootPage = path => folders(path).length === 1 && !path.endsWith('/')

    // A sub-topic's name and step: n sub-topics spread evenly from 0 to 1 in menu order (only the
    // menu's sub-topic folders count, not its loose pages)
    async function findSubtopic(topic, subtopic) {
        const isSubtopic = item => item.path.endsWith('/') && folders(item.path).length === 2
        const menu = subtopic ? (await fetchSidebarMenu(topic)).filter(isSubtopic) : []
        const index = menu.findIndex(item => folders(item.path)[1]?.replace(/\.md$/, '') === subtopic)
        if (index < 0) return { step: 0 }
        const step = menu.length < 2 ? 0 : index / (menu.length - 1)
        return { step, name: menu[index].text, icon: iconOf(menu[index].label), path: menu[index].path }
    }

    // The slot's colour (shaded for a sub-topic), and the text colour that reads on it
    // (most slots share --topic-fill-ink)
    function paint(el, slot, step = 0) {
        const colour = slot ? `var(--topic-${slot})` : 'var(--topic-neutral)'
        el.style.setProperty('--topic-color', shade(colour, step, isGrey(slot)))
        el.style.setProperty('--topic-ink', slot ? `var(--topic-${slot}-ink, var(--topic-fill-ink))` : 'var(--color-text)')
    }

    // A CSS string custom property (for content: var(...)), or none when there's no text
    function setText(prop, text) {
        if (text) document.body.style.setProperty(prop, JSON.stringify(text))
        else document.body.style.removeProperty(prop)
    }

    function colourPage(topic, subtopic) {
        paint(document.body, topic?.slot)
        document.body.style.setProperty('--topic-shade', shade('var(--topic-color)', subtopic.step, isGrey(topic?.slot)))
        document.body.toggleAttribute('data-grey-topic', !topic?.slot || isGrey(topic.slot))   // neutral is grey too
    }

    // The panel shows the sub-topic's own menu when its folder has a _sidebar.md (Docsify falls
    // back to the topic's otherwise): name the panel after it, with the topic as the way back
    async function nameMenu(topicFolder, topic, subtopicFolder, subtopic) {
        const hasOwnMenu = Boolean(subtopic.name) && (await fetchSidebarLinks(`${topicFolder}/${subtopicFolder}`)).length > 0
        const menu = hasOwnMenu ? subtopic : topic
        setText('--topic-name', menu?.name)
        document.body.style.setProperty('--topic-panel-color', hasOwnMenu ? 'var(--topic-shade)' : 'var(--topic-color)')
        if (menu?.icon) document.body.dataset.menuIcon = menu.icon
        else delete document.body.dataset.menuIcon
        if (menu?.path) document.body.dataset.menuHome = menu.path
        else delete document.body.dataset.menuHome
        if (hasOwnMenu) {
            document.body.dataset.menuParent = `/${topicFolder}/`
            document.body.dataset.menuParentName = topic.name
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

            if (!subtopic) {
                paint(link, slot)
                link.classList.toggle('topic-link', Boolean(slot))
                continue
            }

            if (!slot || deeper.length || !path.endsWith('/')) continue
            const { name, step } = await findSubtopic(topic, subtopic)
            if (!name) continue
            paint(link, slot, step)
            link.classList.add('topic-link')
        }
    }

    const docsifyTopic = function (hook, vm) {
        let topics = new Map()

        // Waits for the sidebars (fetched once, then cached) so the page renders in its colour
        hook.beforeEach(function (content, next) {
            const [topic, subtopic] = folders(vm.route.path)
            Promise.all([topicsByFolder(), findSubtopic(topic, subtopic)]).then(async ([topicMap, sub]) => {
                topics = topicMap
                colourPage(topics.get(topic), sub)
                await nameMenu(topic, topics.get(topic), subtopic, sub)
                document.body.toggleAttribute('data-root-page', isRootPage(vm.route.path))
                next(content)
            })
        })

        hook.doneEach(function () {
            colourTopicLinks(topics)
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyTopic)
})()
