/**
 * sidebar-groups.js - Keeps the sidebar group holding the current page open.
 *
 * Docsify's collapsible sidebar groups (collapsibleSidebarGroups / collapseSidebarGroups in
 * index.html) start closed and remember which ones were opened. This opens the current page's
 * group after each page loads, so the menu always shows where you are.
 *
 * Usage in markdown:
 *   No markdown syntax. A group is an unlinked item with a list under it in a _sidebar.md.
 */
;(function () {
    function openCurrentGroup() {
        const group = document.querySelector('.sidebar-nav li.group.collapse:has(li[aria-current])')
        if (!group) return
        group.classList.remove('collapse')
        group.querySelector(':scope > .group-toggle')?.setAttribute('aria-expanded', 'true')
    }

    window.DocsifyUtils.registerPlugin(function (hook) {
        hook.doneEach(openCurrentGroup)
    })
})()
