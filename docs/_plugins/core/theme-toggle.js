/**
 * docsify-theme-toggle.js - Theme toggle button at the foot of the rail (core/rail.js).
 *
 * Cycles light → light with dark code blocks → dark → light, through the data-theme and
 * data-code-theme attributes on <html>; theme.css does the actual colour swapping. The icon shows
 * the current mode (sun, sun-moon, moon) and, on hover, the next; the tooltip and aria-label name both. In a novelty
 * theme (easter eggs) it returns to the saved mode instead. A toast names the new mode. The choice is persisted in localStorage. The initial
 * theme is applied by a small inline script in index.html <head> (runs before
 * this file loads) so there is no flash of the wrong theme on page load.
 *
 * Usage in markdown:
 *   No markdown syntax. Lifecycle plugin only.
 */
(function () {
    const { applyTheme, nextToggleMode, persistCodeTheme, updateThemeToggleIcon, toast, themeIcons, themeModeTitles } = window.DocsifyUtils

    function insertToggleButton() {
        if (document.getElementById('theme-toggle-button')) return

        const railEnd = document.querySelector('.rail-end')
        if (!railEnd) return

        const button = document.createElement('button')
        button.type = 'button'
        button.id = 'theme-toggle-button'
        button.className = 'theme-toggle-button'
        // The current mode's icon; on hover (CSS), the next mode's
        button.innerHTML = '<i id="theme-toggle-icon" class="theme-toggle-current"></i>'
            + '<i id="theme-toggle-next-icon" class="theme-toggle-next"></i>'

        button.addEventListener('click', () => {
            const mode = nextToggleMode()
            const darkCode = mode === 'light-dark-code'
            persistCodeTheme(darkCode ? 'dark' : null)
            applyTheme(darkCode ? 'light' : mode)
            toast({ title: 'Theme', message: themeModeTitles[mode], icon: themeIcons[mode] })
        })

        railEnd.appendChild(button)
        updateThemeToggleIcon()
    }

    const docsifyThemeToggle = function (hook) {
        hook.mounted(function () {
            insertToggleButton()
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyThemeToggle)
})()
