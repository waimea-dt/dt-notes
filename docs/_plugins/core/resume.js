/**
 * resume.js - The home page's My Class bar remembers you: your class, and the last page you read.
 *
 * My Class: any page in a course's folder (/courses/200dtd/...) saves that course in localStorage.
 * On the home page, if the bar has a chip for it, only that chip shows (content/home.css fills it),
 * followed by an Other Classes… chip linking to all the courses (/courses/). Nothing saved: all the chips.
 * A toast says so when the saved class changes.
 *
 * Each page with a place in its sidebar menu is saved in localStorage (a folder's README isn't):
 * its route, its sidebar group and name, its topic's icon and classes (core/topic.js), so the link
 * shows in the topic's colour. On the home page it goes at the right end of the My Class bar,
 * wrapping under the class chips when the bar is narrow.
 *
 * Usage in markdown:
 *   No markdown syntax. The home page's .home-classes bar places the link.
 */
;(function () {
    const { currentSidebarItem, sidebarGroupName, escapeHtml } = window.DocsifyUtils
    const PAGE_KEY = 'resume-page'
    const CLASS_KEY = 'my-class'

    // A menu icon as the sidebars write them (stored, so checked before it goes back into the page)
    const ICON = /^<i (data-lucide="[\w-]+"|class="ti ti-[\w-]+")><\/i>$/

    // localStorage can be blocked (private modes, strict settings): then the bar stays as written
    function load(key) {
        try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
    }
    function save(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage blocked */ }
    }

    // Any page in a course's folder makes it My Class: /courses/200dtd/
    function saveClass(path) {
        const course = path.match(/^\/courses\/([\w-]+)\//)
        if (!course || course[0] === load(CLASS_KEY)) return
        save(CLASS_KEY, course[0])
        if (load(CLASS_KEY) !== course[0]) return   // storage blocked: nothing changed
        // The home page changes because of this, so say so (only when the class changes)
        window.DocsifyUtils.toast({ title: `Class: ${course[1].toUpperCase()}`, message: '\'My Class\' home page shortcut set', icon: 'graduation-cap' })
    }

    function savePage(path) {
        const { link, group } = currentSidebarItem()
        if (!link || path.endsWith('/') || path.startsWith('/_tests')) return
        save(PAGE_KEY, {
            path,
            group: sidebarGroupName(group),
            title: link.textContent.trim(),
            icon: document.body.dataset.topicIcon,
            topic: [...document.body.classList].filter(c => /^topic-(\d+|neutral)$/.test(c)),
        })
    }

    // The whole tile is the link, as up-next.css's Up next
    function resumeLink({ path, group, title, icon, topic = [] }) {
        const link = document.createElement('a')
        link.className = `resume topic ${topic.map(escapeHtml).join(' ')}`
        link.href = `#${path}`
        link.innerHTML = `
            ${ICON.test(icon ?? '') ? `<span class="resume-icon">${icon}</span>` : ''}
            <span><span class="resume-label">${group ? `Continue · ${escapeHtml(group)}` : 'Continue'}</span> ${escapeHtml(title)}</span>
            <i data-lucide="chevron-right"></i>`
        return link
    }

    // Only the saved class's chip (content/home.css fills it), then an Other Classes… chip for all of them
    function showMyClass(bar) {
        const course = load(CLASS_KEY)
        const chip = [...bar.querySelectorAll('ul a')].find(a => a.getAttribute('href') === `#${course}`)
        if (!chip || bar.hasAttribute('data-my-class')) return
        bar.setAttribute('data-my-class', '')
        chip.parentElement.classList.add('my-class')
        chip.closest('ul').insertAdjacentHTML('beforeend', '<li class="my-class-more"><a href="#/courses/">Other Classes…</a></li>')
    }

    function showPage(bar) {
        const page = load(PAGE_KEY)
        if (!page?.path || bar.querySelector('.resume')) return
        bar.append(resumeLink(page))
        window.DocsifyUtils.createLucideIcons()
    }

    window.DocsifyUtils.registerPlugin(function (hook, vm) {
        hook.doneEach(function () {
            const path = vm.route.path
            if (path !== '/') {
                saveClass(path)
                return savePage(path)
            }

            const bar = document.querySelector('.markdown-section .home-classes')
            if (!bar) return
            showMyClass(bar)
            showPage(bar)
        })
    })
})()
