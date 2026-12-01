/**
 * topic.js - Colours each page by its topic, worked out from the order of the sidebar menus.
 *
 * The topic is the route's first folder (/cs/...), the sub-topic its second (/cs/complexity/...).
 *   - Topics take the palette slots --topic-1, --topic-2... (theme.css) in the order of the root
 *     _sidebar.md Menu list. Anything else (after the menu's ---, _tests, home) is neutral.
 *   - Sub-topics shift the topic hue across ±12°, in the order of the topic's own _sidebar.md
 *     Menu list. Reordering a sidebar reassigns the colours: there is no list to keep up to date.
 *
 * Sets on <body>:  --topic-color (the topic's colour) and --topic-shade (the sub-topic's shade).
 * Sets on links:   --topic-color on each sidebar / content link to a topic's root folder (#/cs/),
 *                  so lists of topics can show each one in its own colour.
 *
 * Usage in markdown:
 *   No markdown syntax. Style with var(--topic-color) / var(--topic-shade).
 */
;(function () {
    const { fetchSidebarMenu } = window.DocsifyUtils

    const SHADE_SPREAD = 12   // degrees either side of the topic hue

    const folders = path => path.split('/').filter(Boolean)

    // { cs: 2, programming: 3, ... }: each topic folder's palette slot, from the root menu order
    async function topicSlots() {
        const menu = await fetchSidebarMenu()
        return new Map(menu.map((item, i) => [folders(item.path)[0], i + 1]))
    }

    // Hue shift for a sub-topic: n sub-topics spread evenly across ±SHADE_SPREAD
    async function shadeShift(topic, subtopic) {
        if (!subtopic) return 0
        const menu = await fetchSidebarMenu(topic)
        const index = menu.findIndex(item => folders(item.path)[1]?.replace(/\.md$/, '') === subtopic)
        if (index < 0 || menu.length < 2) return 0
        return -SHADE_SPREAD + (2 * SHADE_SPREAD * index) / (menu.length - 1)
    }

    const slotColour = slot => slot ? `var(--topic-${slot})` : 'var(--topic-neutral)'

    function colourPage(slot, shift) {
        const colour = slotColour(slot)
        document.body.style.setProperty('--topic-color', colour)
        document.body.style.setProperty('--topic-shade', `oklch(from ${colour} l c calc(h + ${shift}))`)
    }

    // Links to a topic's root folder (#/cs/) show that topic's colour, wherever they appear
    function colourTopicLinks(slots) {
        for (const link of document.querySelectorAll('.sidebar-nav a[href^="#/"], .markdown-section a[href^="#/"]')) {
            const parts = folders(link.getAttribute('href').slice(1).split('?')[0])
            if (parts.length === 1) link.style.setProperty('--topic-color', slotColour(slots.get(parts[0])))
        }
    }

    const docsifyTopic = function (hook, vm) {
        let slots = new Map()

        // Waits for the sidebars (fetched once, then cached) so the page renders in its colour
        hook.beforeEach(function (content, next) {
            const [topic, subtopic] = folders(vm.route.path)
            Promise.all([topicSlots(), shadeShift(topic, subtopic)]).then(([topicSlotMap, shift]) => {
                slots = topicSlotMap
                colourPage(slots.get(topic), shift)
                next(content)
            })
        })

        hook.doneEach(function () {
            colourTopicLinks(slots)
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyTopic)
})()
