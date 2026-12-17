/**
 * recommendations.js - Turns the lists on a marked page into recommendation lists: rows with a title,
 * a logo tile or a cover, a description and tag pills.
 *
 * A <!-- recommendations --> comment near the top of the page (before the first h2) marks it: the
 * list after every h2 becomes a recommendation list. Extra words in the marker become classes on
 * each list: <!-- recommendations media --> is for films, books, etc. (a cover and larger titles).
 *
 * Each item, in order:
 *   - an image (optional), on the left: the logo on a tile (the title's first letter if there's
 *     no image), or on a media list the cover
 *   - the title, usually a link: becomes an h3, with an icon if the link leaves the site
 *   - a list of details: bold keywords (METADATA below) become tag pills (in alphabetical order,
 *     warnings first) and classes on the item, **Recommended** becomes a pill by the title,
 *     anything else (author, year) an info line
 *   - the description, as a paragraph
 *   - a list of links (optional): the parts of a series, shown on one line
 *
 * A filter is added under the h1: a pill per tag (Recommended, then the most common first), with the
 * rest in a "More" menu if there are too many. Once the pills scroll away, a bar sticks to the top:
 * it shows the current filter and opens a menu of all the tags. An item's own tag pills filter too.
 * Every one of these buttons has data-filter-tag="<tag|all>"; items that don't match, and headings
 * and lists left with no items, get data-filtered-out.
 *
 * Usage:
 *   # Page Title
 *   <!-- recommendations media -->
 *
 *   ## Adventures
 *   - ![REAMDE cover](_assets/books/reamde.webp)
 *       [REAMDE](https://www.goodreads.com/book/show/10552338-reamde)
 *
 *       - **Recommended**
 *       - **Thriller**
 *       - Neal Stephenson
 *       - 2011
 *
 *       A ransomware outbreak becomes a globe-spanning chase.
 */

;(function () {
    'use strict'

    // Metadata keywords (lower case, spaces as hyphens), with each one's icon and label
    const METADATA = {
        'recommended': { icon: 'star', title: 'Recommended' },
        'r18':         { icon: 'triangle-alert', title: 'R18', isWarning: true },   // a label, not a filter

        'free':        { icon: 'gift',                   title: 'Free' },
        'free-plan':   { icon: 'badge-dollar-sign',      title: 'Free Plan' },
        'paid':        { icon: 'circle-dollar-sign',     title: 'Paid' },
        'online':      { icon: 'globe',                  title: 'Online' },
        'desktop':     { icon: 'monitor',                title: 'Desktop' },
        'open-source': { icon: 'code-xml',               title: 'Open-Source' },

        'hacking':     { icon: 'square-terminal',        title: 'Hacking' },
        'drama':       { icon: 'drama',                  title: 'Drama' },
        'action':      { icon: 'sport-shoe',             title: 'Action' },
        'adventure':   { icon: 'signpost-big',           title: 'Adventure' },
        'comedy':      { icon: 'face-grinning',          title: 'Comedy' },
        'thriller':    { icon: 'crosshair',              title: 'Thriller' },
        'fantasy':     { icon: 'wand',                   title: 'Fantasy' },
        'sci-fi':      { icon: 'bot',                    title: 'Sci-Fi' },
        'space':       { icon: 'rocket',                 title: 'Space' },
        'horror':      { icon: 'face-angry',             title: 'Horror' },
        'war':         { icon: 'swords',                 title: 'War' },
        'crime':       { icon: 'banknote',               title: 'Crime' },
        'spy':         { icon: 'hat-glasses',            title: 'Spy' },
        'zombie':      { icon: 'skull',                  title: 'Zombies' },
        'dystopia':    { icon: 'face-slightly-frowning', title: 'Dystopian' },
        'animated':    { icon: 'pencil-sparkles',        title: 'Animated' },
        'mystery':     { icon: 'search',                 title: 'Mystery' },
        'nature':      { icon: 'leaf',                   title: 'Nature' },
        'romance':     { icon: 'heart',                  title: 'Romance' },
        'biography':   { icon: 'user-round',             title: 'Biography' },
        'history':     { icon: 'history',                title: 'History' },
        'society':     { icon: 'user-group',             title: 'Society' },
        'philosophy':  { icon: 'lightbulb',              title: 'Philosophy' },
        'factual':     { icon: 'info',                   title: 'Factual' },
        'science':     { icon: 'atom',                   title: 'Science' },
        'gaming':      { icon: 'gamepad-2',              title: 'Gaming' },
        'computing':   { icon: 'computer',               title: 'Computing' },
        'technology':  { icon: 'cog',                    title: 'Technology' },
    }

    const ALL = 'all'
    const MAX_PILLS = 6   // more tags than this go in the "More" menu

    function addFilter(container) {
        const pageTitle = container.querySelector('h1')
        const items = [...container.querySelectorAll('.recommendations > li')]
        const tags = countTags(items)
        if (!pageTitle || !tags.length) return

        const all = { tag: ALL, label: 'All', count: items.length }

        // A menu for a single tag would take as much room as its pill
        const pillCount = tags.length > MAX_PILLS + 1 ? MAX_PILLS : tags.length

        const pills = document.createElement('div')
        pills.className = 'recommendations-filter'
        pills.setAttribute('role', 'group')
        pills.setAttribute('aria-label', 'Filter by tag')
        pills.append(...[all, ...tags.slice(0, pillCount)].map(createFilterButton))
        if (pillCount < tags.length) {
            pills.append(...createMenu('recommendations-more', 'More', tags.slice(pillCount)))
        }

        const bar = createBar([all, ...tags])
        pageTitle.after(pills, bar)

        new IntersectionObserver(([entry]) => {
            bar.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0
        }).observe(pills)

        applyFilter(container, ALL)
    }

    // The tags in use, each with its number of items: Recommended, then the most common first
    function countTags(items) {
        return Object.keys(METADATA)
            .filter(tag => !METADATA[tag].isWarning)
            .map(tag => ({
                tag,
                label: METADATA[tag].title,
                count: items.filter(item => item.classList.contains(tag)).length,
            }))
            .filter(({ count }) => count)
            .sort((a, b) => (b.tag === 'recommended') - (a.tag === 'recommended') || b.count - a.count)
    }

    function createFilterButton({ tag, label, count }) {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.filterTag = tag
        button.append(label, createSpan('recommendations-filter-count', count))
        return button
    }

    // A button and the menu it opens: a popover, so Esc and a click outside close it
    function createMenu(id, label, tags) {
        const opener = document.createElement('button')
        opener.type = 'button'
        opener.className = 'recommendations-menu-open'
        opener.setAttribute('popovertarget', id)
        opener.append(createSpan('recommendations-menu-label', label), createIcon('chevron-down'))

        const menu = document.createElement('div')
        menu.id = id
        menu.className = 'recommendations-menu'
        menu.popover = 'auto'
        menu.setAttribute('role', 'group')
        menu.setAttribute('aria-label', 'Filter by tag')
        menu.append(...tags.map(createFilterButton))

        return [opener, menu]
    }

    function createBar(tags) {
        const bar = document.createElement('div')
        bar.className = 'recommendations-bar'
        bar.hidden = true

        const clear = document.createElement('button')
        clear.type = 'button'
        clear.className = 'recommendations-bar-clear'
        clear.dataset.filterTag = ALL
        clear.setAttribute('aria-label', 'Clear filter')
        clear.append(createIcon('x'))

        const pill = document.createElement('div')
        pill.className = 'recommendations-bar-pill'
        pill.append(
            createIcon('funnel'),
            createSpan('recommendations-bar-label'),
            clear,
            createSpan('recommendations-bar-count'),
            ...createMenu('recommendations-all', 'Filter', tags)
        )
        bar.append(pill)
        return bar
    }

    function createSpan(className, text = '') {
        const span = document.createElement('span')
        span.className = className
        span.textContent = text
        return span
    }

    function applyFilter(container, tag) {
        const items = [...container.querySelectorAll('.recommendations > li')]
        const isShown = item => tag === ALL || item.classList.contains(tag)
        items.forEach(item => item.toggleAttribute('data-filtered-out', !isShown(item)))

        container.querySelectorAll('.recommendations-heading').forEach(heading => {
            const list = findList(heading)
            if (!list) return
            const isEmpty = ![...list.children].some(isShown)
            heading.toggleAttribute('data-filtered-out', isEmpty)
            list.toggleAttribute('data-filtered-out', isEmpty)
        })

        container.querySelectorAll('[data-filter-tag]:not(.recommendations-bar-clear)').forEach(button => {
            button.setAttribute('aria-pressed', button.dataset.filterTag === tag)
        })

        showFilterState(container, tag, items.length, items.filter(isShown).length)
    }

    // What the bar and the More button say
    function showFilterState(container, tag, total, shown) {
        const isFiltered = tag !== ALL
        const label = METADATA[tag]?.title

        const bar = container.querySelector('.recommendations-bar')
        bar.querySelector('.recommendations-bar-label').textContent = isFiltered ? label : 'Showing all'
        bar.querySelector('.recommendations-bar-count').textContent = isFiltered ? `${shown} of ${total}` : total
        bar.querySelector('.recommendations-bar-clear').hidden = !isFiltered
        bar.querySelector('.recommendations-menu-label').textContent = isFiltered ? 'Change' : 'Filter'

        const more = container.querySelector('.recommendations-filter .recommendations-menu-open')
        if (!more) return
        const isInMenu = Boolean(container.querySelector(`#recommendations-more [data-filter-tag="${tag}"]`))
        more.classList.toggle('active', isInMenu)
        more.querySelector('.recommendations-menu-label').textContent = isInMenu ? `More: ${label}` : 'More'
    }

    // Any filter button: a pill, a menu option, the bar's clear button or an item's own tag
    function onFilterClick(event) {
        const button = event.target instanceof Element && event.target.closest('[data-filter-tag]')
        if (!button) return

        const container = button.closest('.markdown-section')
        const item = button.closest('.recommendations > li')
        const bar = button.closest('.recommendations-bar')
        const topBefore = item?.getBoundingClientRect().top

        // Clicking the tag that's on turns it off
        const isOn = button.getAttribute('aria-pressed') === 'true'
        applyFilter(container, isOn ? ALL : button.dataset.filterTag)
        button.closest('[popover]')?.hidePopover()

        // Items above may have gone: keep the clicked one in place, or from the bar go to the first result
        if (item) container.closest('.content').scrollBy({ top: item.getBoundingClientRect().top - topBefore, behavior: 'instant' })
        if (bar) container.querySelector('.recommendations-heading:not([data-filtered-out])')?.scrollIntoView()
    }

    // The list in a heading's section (none if the next h2 comes first)
    function findList(heading) {
        let next = heading.nextElementSibling
        while (next && next.tagName !== 'UL' && next.tagName !== 'H2') {
            next = next.nextElementSibling
        }
        return next?.tagName === 'UL' ? next : null
    }

    function processRecommendations() {
        const container = document.querySelector('.markdown-section')

        if (!container) return

        // Check if page has a recommendations marker anywhere near the top
        let markerClasses = null
        const walker = document.createTreeWalker(
            container,
            NodeFilter.SHOW_COMMENT,
            null,
            false
        )

        let commentNode
        while ((commentNode = walker.nextNode())) {
            const markerParts = commentNode.nodeValue.trim().split(/\s+/)
            if (markerParts[0] === 'recommendations') {
                markerClasses = markerParts.slice(1)
                break
            }
            // Stop searching after first h2 (marker should be before content)
            if (commentNode.nextElementSibling?.tagName === 'H2') break
        }

        if (!markerClasses) return

        // Process ALL h2 headings in the page
        const headings = window.DocsifyUtils.processBlocks('recommendations', heading => {
            heading.classList.add('recommendations-heading')

            const recommendationList = findList(heading)
            if (!recommendationList) return

            // Mark this as a recommendation list and apply any marker variants.
            recommendationList.classList.add('recommendations', ...markerClasses)

            // Process each top-level LI
            const listItems = Array.from(recommendationList.children).filter(el => el.tagName === 'LI')

            listItems.forEach(buildItem)
        }, { selector: '.markdown-section h2' })

        // Nothing new (a repeat run): keep the filter already built
        if (!headings.length) return
        addFilter(container)

        window.DocsifyUtils.createLucideIcons()
    }

    // Builds an item's row: tile or cover | title, info, description, series, tags
    function buildItem(li) {
        const image = li.querySelector('img')
        image?.remove()

        makeTitleHeading(li)

        const body = document.createElement('div')
        body.className = 'recommendations-body'
        body.append(...li.childNodes)
        li.append(body)

        if (!li.parentElement.classList.contains('media')) {
            li.prepend(createTile(image, body.querySelector('.recommendations-title')))
        } else if (image) {
            image.classList.add('recommendations-cover')
            li.prepend(image)
        }

        // The first list holds the details, any other the parts of a series
        const [details, ...series] = body.querySelectorAll(':scope > ul, :scope > ol')
        series.forEach(list => list.classList.add('recommendations-series'))

        const tags = details ? extractTags(details) : []
        li.classList.add(...tags)

        if (tags.includes('recommended')) {
            body.querySelector('.recommendations-header')?.append(createPill('recommended'))
        }

        const pillTags = tags.filter(tag => tag !== 'recommended').sort(byLabel)
        if (pillTags.length) {
            const tagList = document.createElement('div')
            tagList.className = 'recommendations-tags'
            tagList.append(...pillTags.map(createPill))
            body.append(tagList)
        }
    }

    // Warnings first, then alphabetical by the label shown
    function byLabel(a, b) {
        const [first, second] = [METADATA[a], METADATA[b]]
        return Boolean(second.isWarning) - Boolean(first.isWarning) || first.title.localeCompare(second.title)
    }

    // A tool's logo on a tile, or its first letter if there's no logo
    function createTile(logo, title) {
        const tile = document.createElement('span')
        tile.className = 'recommendations-tile'
        tile.setAttribute('aria-hidden', 'true')   // decoration: the title is right beside it
        tile.append(logo ?? title?.textContent.trim().charAt(0).toUpperCase() ?? '')
        return tile
    }

    // Takes the keyword items out of a details list; what's left is the info line
    function extractTags(details) {
        const tags = []

        Array.from(details.children).forEach(detail => {
            const bold = detail.querySelector(':scope > strong:first-child, :scope > em:first-child > strong')
            const tag = bold?.textContent.trim().toLowerCase().replace(/\s+/g, '-')
            if (!METADATA[tag]) return

            tags.push(tag)
            detail.remove()
        })

        if (details.children.length) details.classList.add('recommendations-info')
        else details.remove()

        return tags
    }

    // Recommended and warnings are labels; any other tag is a button that filters by it
    function createPill(tag) {
        const { icon, title, isWarning } = METADATA[tag]
        const isLabel = tag === 'recommended' || isWarning
        const pill = document.createElement(isLabel ? 'span' : 'button')
        if (isLabel) {
            pill.className = isWarning ? 'recommendations-warning' : 'recommendations-pick'
        } else {
            pill.className = 'recommendations-tag'
            pill.type = 'button'
            pill.dataset.filterTag = tag
        }
        pill.append(createIcon(icon), title)
        return pill
    }

    function createIcon(name) {
        const icon = document.createElement('i')
        icon.setAttribute('data-lucide', name)
        icon.setAttribute('aria-hidden', 'true')
        return icon
    }

    // The item's title as an h3 (under the list's h2), in a header row: its first paragraph (a loose
    // list), or the inline content before its first block (a tight list)
    function makeTitleHeading(li) {
        const header = document.createElement('div')
        header.className = 'recommendations-header'
        const heading = document.createElement('h3')
        heading.className = 'recommendations-title'
        header.append(heading)

        const first = [...li.childNodes].find(node => node.nodeType === Node.ELEMENT_NODE || node.textContent.trim())

        if (first?.nodeName === 'P') {
            heading.append(...first.childNodes)
            first.replaceWith(header)
        } else {
            const STOP = /^(UL|OL|P|DIV|PRE|TABLE|BLOCKQUOTE)$/
            let node = first
            while (node && !STOP.test(node.nodeName)) {
                const next = node.nextSibling
                heading.append(node)
                node = next
            }
            if (heading.textContent.trim()) li.insertBefore(header, node)
        }

        const link = heading.querySelector('a')
        if (link && link.origin !== location.origin) link.append(createIcon('external-link'))
    }

    const docsifyRecommendations = function (hook) {
        document.addEventListener('click', onFilterClick)

        hook.doneEach(function () {
            processRecommendations()
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyRecommendations)
})()
