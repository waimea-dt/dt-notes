/**
 * topic.js - Colours each page by its topic, worked out from the order of the sidebar menus.
 *
 * The topic is the route's first folder (/cs/...), the sub-topic its second (/cs/complexity/...).
 *   - Topics take the palette slots --topic-1, --topic-2... (theme.css) in the order of the root
 *     _sidebar.md Menu list. Anything else (after the menu's ---, _tests, home) is neutral.
 *   - Sub-topics shift the topic hue from 0° (the first: the topic colour itself) up to +24°, in the
 *     order of the topic's own _sidebar.md Menu list. Reordering a sidebar reassigns the colours:
 *     there is no list to keep up to date.
 *
 * Sets on <body>:  --topic-color (the topic's colour), --topic-shade (the sub-topic's shade),
 *                  --topic-ink (text / icons on either), and --topic-section: the sub-topic's
 *                  menu label, else the topic's, as a CSS string for content.
 * Sets on links:   --topic-color and --topic-ink on each sidebar / content link to a topic's folder
 *                  (#/cs/) or a sub-topic's (#/cs/complexity/, in its shade), so lists of topics
 *                  show each one in its own colour; these links also get the class topic-link.
 *
 * Usage in markdown:
 *   No markdown syntax. Style with var(--topic-color) / var(--topic-shade).
 */
;(function () {
    const { fetchSidebarMenu } = window.DocsifyUtils

    const SHADE_RANGE = 24   // degrees from the topic hue to the last sub-topic's

    const folders = path => path.split('/').filter(Boolean)

    // { cs: { slot: 2, name: 'Computer Science' }, ... }: each topic folder, in root menu order
    async function topicsByFolder() {
        const menu = await fetchSidebarMenu()
        return new Map(menu.map((item, i) => [folders(item.path)[0], { slot: i + 1, name: item.text }]))
    }

    // A sub-topic's name and hue shift: n sub-topics spread evenly from 0 to SHADE_RANGE
    async function findSubtopic(topic, subtopic) {
        const menu = subtopic ? await fetchSidebarMenu(topic) : []
        const index = menu.findIndex(item => folders(item.path)[1]?.replace(/\.md$/, '') === subtopic)
        if (index < 0) return { shift: 0 }
        const shift = menu.length < 2 ? 0 : (SHADE_RANGE * index) / (menu.length - 1)
        return { shift, name: menu[index].text }
    }

    // The slot's colour (hue-shifted for a sub-topic), and the text colour that reads on it
    // (most slots share --topic-fill-ink)
    function paint(el, slot, shift = 0) {
        const colour = slot ? `var(--topic-${slot})` : 'var(--topic-neutral)'
        el.style.setProperty('--topic-color', shift ? `oklch(from ${colour} l c calc(h + ${shift}))` : colour)
        el.style.setProperty('--topic-ink', slot ? `var(--topic-${slot}-ink, var(--topic-fill-ink))` : 'var(--color-text)')
    }

    // A CSS string custom property (for content: var(...)), or none when there's no text
    function setText(prop, text) {
        if (text) document.body.style.setProperty(prop, JSON.stringify(text))
        else document.body.style.removeProperty(prop)
    }

    function colourPage(topic, subtopic) {
        paint(document.body, topic?.slot)
        document.body.style.setProperty('--topic-shade', `oklch(from var(--topic-color) l c calc(h + ${subtopic.shift}))`)
        setText('--topic-section', subtopic.name ?? topic?.name)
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
            const { name, shift } = await findSubtopic(topic, subtopic)
            if (!name) continue
            paint(link, slot, shift)
            link.classList.add('topic-link')
        }
    }

    const docsifyTopic = function (hook, vm) {
        let topics = new Map()

        // Waits for the sidebars (fetched once, then cached) so the page renders in its colour
        hook.beforeEach(function (content, next) {
            const [topic, subtopic] = folders(vm.route.path)
            Promise.all([topicsByFolder(), findSubtopic(topic, subtopic)]).then(([topicMap, sub]) => {
                topics = topicMap
                colourPage(topics.get(topic), sub)
                next(content)
            })
        })

        hook.doneEach(function () {
            colourTopicLinks(topics)
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyTopic)
})()
