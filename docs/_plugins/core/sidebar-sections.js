/**
 * sidebar-sections.js - Opens and closes the sections in a topic's sidebar (Kotlin, Python...).
 *
 * A section is a sidebar link with its own list under it: its groups and their pages. Docsify
 * shows every nested list, so after each page loads this marks the sections (li.section), opens
 * the one holding the current page (li.section-current) and closes the rest. Each gets a chevron
 * button that opens and closes it; the link itself still goes to the section's README. Then the
 * menu scrolls the current page into view, if closing a section moved it out.
 *
 * Usage in markdown (a topic's _sidebar.md):
 *   - [<i data-lucide="..."></i> Python](/programming/python/)
 *       - Python Basics
 *           - [Code Blocks](/programming/python/basics/blocks.md)
 */
;(function () {
    function setOpen(section, open) {
        section.classList.toggle('open', open)
        section.querySelector(':scope > .section-toggle').setAttribute('aria-expanded', String(open))
    }

    function addToggle(section) {
        const link = section.querySelector(':scope > a')
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'section-toggle'
        button.setAttribute('aria-label', `${link.textContent.trim()} pages`)
        link.after(button)
    }

    // The current page's own headings (.app-sub-sidebar) don't make its link a section, and
    // nothing inside them is one
    function markSections() {
        for (const section of document.querySelectorAll('.sidebar-nav li:not(.app-sub-sidebar li):has(> a[href]):has(> ul:not(.app-sub-sidebar))')) {
            const isCurrent = section.matches('[aria-current]') || Boolean(section.querySelector('li[aria-current]'))
            section.classList.add('section')
            section.classList.toggle('section-current', isCurrent)
            if (!section.querySelector(':scope > .section-toggle')) addToggle(section)
            setOpen(section, isCurrent)
        }
    }

    // Closing the section above can move the current page out of sight: bring it back into the menu's view
    function scrollToCurrent() {
        const nav = document.querySelector('.sidebar-nav')
        const link = nav?.querySelector('li[aria-current] > a')
        if (!link) return
        const navBox = nav.getBoundingClientRect()
        const linkBox = link.getBoundingClientRect()
        if (linkBox.top < navBox.top || linkBox.bottom > navBox.bottom) {
            nav.scrollTop += linkBox.top - navBox.top - navBox.height / 3   // a third of the way down
        }
    }

    // One listener for every toggle, now and after the sidebar re-renders
    document.addEventListener('click', event => {
        const button = event.target.closest('.sidebar-nav .section-toggle')
        if (button) setOpen(button.parentElement, !button.parentElement.classList.contains('open'))
    })

    window.DocsifyUtils.registerPlugin(function (hook) {
        hook.doneEach(() => {
            markSections()
            scrollToCurrent()
        })
    })
})()
