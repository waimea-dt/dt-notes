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
 *   - a list of details: bold keywords (METADATA below) become tag pills and classes on the item,
 *     **Recommended** becomes a pill by the title, anything else (author, year) an info line
 *   - the description, as a paragraph
 *   - a list of links (optional): the parts of a series, shown on one line
 *
 * A genre filter is added under the h1. It sets data-filter="<genre|all>" on itself and
 * data-filtered-out on items that don't match.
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

        'free':        { icon: 'gift',                   title: 'Free' },
        'paid':        { icon: 'circle-dollar-sign',     title: 'Paid' },
        'online':      { icon: 'globe',                  title: 'Web' },
        'desktop':     { icon: 'monitor',                title: 'Desktop' },
        'open-source': { icon: 'code-xml',               title: 'Open source' },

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
    }

    function addMetadataFilter(container, metadataValues) {
        container.querySelectorAll('.recommendations-filter').forEach(filter => filter.remove())

        const firstHeading = container.querySelector('h1')
        if (!firstHeading || metadataValues.size === 0) return

        const recommendationItems = Array.from(container.querySelectorAll('.recommendations > li'))

        const details = document.createElement('details')
        details.open = false
        details.classList.add('recommendations-filter')
        details.innerHTML = '<summary>Filter</summary>'

        const filterContainer = document.createElement('div')
        filterContainer.className = 'recommendations-filter-list'

        const offLabel = document.createElement('label')
        const offInput = document.createElement('input')
        const offIconWrapper = document.createElement('span')
        const offIcon = document.createElement('i')

        offInput.type = 'radio'
        offInput.name = 'recommendations-filter'
        offInput.value = 'all'
        offInput.checked = true
        offIconWrapper.className = 'recommendations-filter-icon'
        offIconWrapper.setAttribute('aria-hidden', 'true')
        offIcon.setAttribute('data-lucide', 'circle-off')
        offIconWrapper.append(offIcon)
        offLabel.append(offInput, offIconWrapper, 'Off')
        appendFilterCount(offLabel, recommendationItems.length)
        filterContainer.append(offLabel)

        Array.from(metadataValues)
            .sort((first, second) => METADATA[first].title.localeCompare(METADATA[second].title))
            .forEach(genre => {
                const label = document.createElement('label')
                const input = document.createElement('input')
                const icon = document.createElement('i')
                const iconName = METADATA[genre].icon

                input.type = 'radio'
                input.name = 'recommendations-filter'
                input.value = genre
                label.append(input)

                if (iconName) {
                    const iconWrapper = document.createElement('span')
                    iconWrapper.className = 'recommendations-filter-icon'
                    iconWrapper.setAttribute('aria-hidden', 'true')
                    icon.setAttribute('data-lucide', iconName)
                    iconWrapper.append(icon)
                    label.append(iconWrapper)
                }

                label.append(METADATA[genre].title)
                const genreCount = recommendationItems.filter(item => item.classList.contains(genre)).length
                appendFilterCount(label, genreCount)
                filterContainer.append(label)
            })

        details.append(filterContainer)
        firstHeading.parentElement.insertBefore(details, firstHeading.nextSibling)

        applyFilter(details, recommendationItems, 'all')
        filterContainer.addEventListener('change', event => {
            applyFilter(details, recommendationItems, event.target.value)
        })
    }

    // Shows the filter state with data- attributes: page-wide :has() rules restyle the whole page
    function applyFilter(filter, items, genre) {
        filter.dataset.filter = genre
        items.forEach(item => {
            item.toggleAttribute('data-filtered-out', genre !== 'all' && !item.classList.contains(genre))
        })
    }

    function appendFilterCount(label, count) {
        const countSpan = document.createElement('span')
        countSpan.className = 'recommendations-filter-count'
        countSpan.textContent = `(${count})`
        label.append(countSpan)
    }

    function closeFilterOnOutsideClick(event) {
        if (!(event.target instanceof Element) || event.target.closest('.recommendations-filter')) return

        document.querySelectorAll('.recommendations-filter[open]').forEach(filter => {
            filter.open = false
        })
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

        const metadataValues = new Set()

        // Process ALL h2 headings in the page
        const headings = window.DocsifyUtils.processBlocks('recommendations', heading => {
            heading.classList.add('recommendations-heading')

            // Find the section's UL (stop at the next h2: that one's list is its own)
            let nextEl = heading.nextElementSibling
            while (nextEl && nextEl.tagName !== 'UL' && nextEl.tagName !== 'H2') {
                nextEl = nextEl.nextElementSibling
            }

            if (!nextEl || nextEl.tagName !== 'UL') return

            // Mark this as a recommendation list and apply any marker variants.
            const recommendationList = nextEl
            recommendationList.classList.add('recommendations', ...markerClasses)

            // Process each top-level LI
            const listItems = Array.from(recommendationList.children).filter(el => el.tagName === 'LI')

            listItems.forEach(li => {
                buildItem(li).forEach(tag => metadataValues.add(tag))
            })
        }, { selector: '.markdown-section h2' })

        // Nothing new (a repeat run): keep the filter already built
        if (!headings.length) return
        addMetadataFilter(container, metadataValues)

        window.DocsifyUtils.createLucideIcons()
    }

    // Builds an item's row: tile or cover | title, info, description, series, tags. Returns its tags.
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

        const pillTags = tags.filter(tag => tag !== 'recommended')
        if (pillTags.length) {
            const tagList = document.createElement('div')
            tagList.className = 'recommendations-tags'
            tagList.append(...pillTags.map(createPill))
            body.append(tagList)
        }

        return tags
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

    function createPill(tag) {
        const pill = document.createElement('span')
        pill.className = tag === 'recommended' ? 'recommendations-pick' : 'recommendations-tag'
        pill.append(createIcon(METADATA[tag].icon), METADATA[tag].title)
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
        document.addEventListener('click', closeFilterOnOutsideClick)

        hook.doneEach(function () {
            processRecommendations()
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyRecommendations)
})()
