/**
 * recommendations.js - Enhances lists following marked headings with semantic classes.
 *
 * Identifies recommendation lists marked with <!-- recommendations --> comment at page top.
 * When marker is found, ALL h2 headings and their following ULs are styled as recommendation lists.
 * Each item's title (its first line) becomes an h3, under its list's h2.
 * Additional words in the marker become classes on each generated UL, for example
 * <!-- recommendations media --> adds both "recommendations" and "media".
 * Adds classes to list items based on metadata found in sub-lists, and renders a
 * matching Lucide icon inside a .icons div for non-recommended metadata:
 *   - **Recommended** → adds "recommended" class + star icon (also uses a star badge in CSS)
 *   - **Free** / **Paid** → adds "free"/"paid" class + gift/circle-dollar-sign icon
 *   - **Online** / **Desktop** → adds "online"/"desktop" class + globe/monitor icon
 * A genre filter is added under the h1. It sets data-filter="<genre|all>" on itself and
 * data-filtered-out on items that don't match.
 *
 * Usage:
 *   # Page Title
 *   <!-- recommendations media -->
 *
 *   ## Python IDEs
 *   - [Thonny](https://thonny.org/)
 *       - **Recommended**
 *       - **Free**
 */

;(function () {
    'use strict'

    // Metadata keywords, icons, and tooltips (case-insensitive)
    const METADATA = {
        'recommended': { icon: 'star', title: 'Recommended' },

        'free':        { icon: 'gift',                   title: 'Free App' },
        'paid':        { icon: 'circle-dollar-sign',     title: 'Paid App' },
        'online':      { icon: 'globe',                  title: 'Online App' },
        'desktop':     { icon: 'monitor',                title: 'Desktop App' },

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

            // Find the next sibling UL
            let nextEl = heading.nextElementSibling
            while (nextEl && nextEl.tagName !== 'UL') {
                nextEl = nextEl.nextElementSibling
            }

            if (!nextEl || nextEl.tagName !== 'UL') return

            // Mark this as a recommendation list and apply any marker variants.
            const recommendationList = nextEl
            recommendationList.classList.add('recommendations', ...markerClasses)

            // Process each top-level LI
            const listItems = Array.from(recommendationList.children).filter(el => el.tagName === 'LI')

            listItems.forEach(li => {
                makeTitleHeading(li)

                // Find nested UL within this LI (sub-list with metadata)
                const subList = li.querySelector('ul')
                if (!subList) return

                // Extract metadata from sub-list items that are bold
                const subItems = Array.from(subList.children).filter(el => el.tagName === 'LI')
                const foundClasses = []
                const itemsToRemove = []

                subItems.forEach(subLi => {
                    // Check if this item starts with bold text
                    const firstChild = subLi.firstChild
                    if (!firstChild) return

                    // Check for <strong> or <em><strong> patterns
                    let boldText = null
                    if (firstChild.tagName === 'STRONG') {
                        boldText = firstChild.textContent
                    } else if (firstChild.tagName === 'EM' && firstChild.firstChild?.tagName === 'STRONG') {
                        boldText = firstChild.firstChild.textContent
                    }

                    if (!boldText) return

                    // Normalize and check against keywords
                    const normalized = boldText.toLowerCase().trim()

                    // Check exact matches first
                    if (METADATA[normalized]) {
                        foundClasses.push(normalized)
                        itemsToRemove.push(subLi)
                    }
                })

                // Add all found classes to the parent LI
                foundClasses.forEach(cls => {
                    li.classList.add(cls)
                    metadataValues.add(cls)
                })

                if (foundClasses.includes('recommended')) {
                    li.title = METADATA.recommended.title
                }

                // Remove metadata items from the sub-list
                itemsToRemove.forEach(subLi => {
                    subLi.remove()
                })

                // If sub-list is now empty, remove it entirely
                if (subList.children.length === 0) {
                    subList.remove()
                }

                addIcons(li, foundClasses)
            })
        }, { selector: '.markdown-section h2' })

        // Nothing new (a repeat run): keep the filter already built
        if (!headings.length) return
        addMetadataFilter(container, metadataValues)

        window.DocsifyUtils.createLucideIcons()
    }

    // The card's title as an h3 (under the list's h2): its first paragraph (a loose list), or the
    // inline content before its first block or cover image (a tight list)
    function makeTitleHeading(li) {
        const heading = document.createElement('h3')
        heading.className = 'recommendations-title'
        const isContent = node => node.nodeType === Node.ELEMENT_NODE ? !node.matches('.icons') : node.textContent.trim()
        const first = [...li.childNodes].find(isContent)

        if (first?.nodeName === 'P') {
            heading.append(...first.childNodes)
            first.replaceWith(heading)
            return
        }

        const STOP = /^(UL|OL|P|DIV|IMG|PRE|TABLE|BLOCKQUOTE)$/
        let node = first
        while (node && !STOP.test(node.nodeName)) {
            const next = node.nextSibling
            heading.append(node)
            node = next
        }
        if (heading.textContent.trim()) li.insertBefore(heading, node)
    }

    function addIcons(li, foundClasses) {
        let icons = li.querySelector(':scope > .icons')
        const metadataWithIcons = foundClasses
            .filter(cls => cls !== 'recommended')
            .map(cls => METADATA[cls])
            .filter(metadata => metadata?.icon)

        if (!metadataWithIcons.length) return

        if (!icons) {
            icons = document.createElement('div')
            icons.className = 'icons'
            li.prepend(icons)
        }

        metadataWithIcons.forEach(metadata => {
            if (icons.querySelector(`[data-lucide="${metadata.icon}"]`)) return

            // Lucide replaces the <i> with an <svg>, so the title lives on a wrapper span
            // (SVG "title" attributes don't trigger native tooltips, only <title> elements do)
            const wrap = document.createElement('span')
            if (metadata.title) wrap.title = metadata.title

            const icon = document.createElement('i')
            icon.setAttribute('data-lucide', metadata.icon)
            wrap.appendChild(icon)
            icons.appendChild(wrap)
        })
    }

    const docsifyRecommendations = function (hook) {
        document.addEventListener('click', closeFilterOnOutsideClick)

        hook.doneEach(function () {
            processRecommendations()
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyRecommendations)
})()
