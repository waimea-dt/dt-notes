/**
 * docsify-theme-toggle.js - Light/dark theme toggle button at the foot of the rail (core/rail.js).
 *
 * Toggles the data-theme attribute on <html>; theme.css does the
 * actual colour swapping. In a novelty theme (easter eggs) it returns to the saved light / dark
 * mode instead. The choice is persisted in localStorage. The initial
 * theme is applied by a small inline script in index.html <head> (runs before
 * this file loads) so there is no flash of the wrong theme on page load.
 *
 * Usage in markdown:
 *   No markdown syntax. Lifecycle plugin only.
 */
(function () {
    const { applyTheme, getTheme, getThemeMode, updateThemeToggleIcon } = window.DocsifyUtils

    // Light and dark swap; from a novelty theme (easter eggs), back to the saved mode
    function nextTheme() {
        const theme = getTheme()
        if (theme === 'light') return 'dark'
        if (theme === 'dark') return 'light'
        return getThemeMode()
    }

    function insertToggleButton() {
        if (document.getElementById('theme-toggle-button')) return

        const railEnd = document.querySelector('.rail-end')
        if (!railEnd) return

        const button = document.createElement('button')
        button.type = 'button'
        button.id = 'theme-toggle-button'
        button.className = 'theme-toggle-button'
        button.setAttribute('aria-label', 'Toggle light / dark theme')
        button.innerHTML = '<i id="theme-toggle-icon"></i>'

        button.addEventListener('click', () => {
            applyTheme(nextTheme())
        })

        railEnd.appendChild(button)
        updateThemeToggleIcon(getTheme())
    }

    const docsifyThemeToggle = function (hook) {
        hook.mounted(function () {
            insertToggleButton()
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyThemeToggle)
})()
