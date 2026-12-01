/**
 * mermaid.js - Renders ```mermaid``` blocks as diagrams and keeps them in sync with the
 * site's light/dark toggle.
 *
 * Replaces the third-party docsify-mermaid plugin, whose mermaid.run() promise rejected
 * (uncaught) when a student left the page mid-render. Here each diagram is rendered on
 * its own, results for elements no longer on the page are ignored, and a diagram with
 * a syntax error shows a message in place of the diagram.
 *
 * Mermaid itself is loaded on demand: only pages that contain a diagram download it.
 * The site's diagram styles (_css/graphics/mermaid-diagram.css) are fetched once and passed
 * as Mermaid's themeCSS, which Mermaid scopes to each diagram after its own styles.
 *
 * Usage in markdown:
 *   ```mermaid
 *   flowchart LR
 *       A --> B
 *   ```
 */
(function () {
    const MERMAID_THEME = { dark: 'dark', light: 'default' }

    const { getTheme, renderErrorBox, registerPlugin, loadLibrary } = window.DocsifyUtils

    // Diagram source per element, kept so diagrams can be redrawn when the theme changes
    const sources = new WeakMap()
    let renderCount = 0

    const THEME_CSS_URL = '_css/graphics/mermaid-diagram.css'

    const loadMermaid = () => loadLibrary('mermaid').then(module => module.default)

    // Fetched once; without it diagrams still render, in Mermaid's own colours
    let themeCSSPromise
    function loadThemeCSS() {
        themeCSSPromise ??= fetch(THEME_CSS_URL)
            .then(response => {
                if (!response.ok) throw new Error(`${response.status} ${THEME_CSS_URL}`)
                return response.text()
            })
            .catch(error => {
                console.warn('Mermaid theme CSS not loaded', error)
                themeCSSPromise = null   // retry on the next page
                return ''
            })
        return themeCSSPromise
    }

    function configure(mermaid, themeCSS) {
        // Mermaid needs plain values, so read the site's font tokens
        const rootStyle = getComputedStyle(document.documentElement)
        mermaid.initialize({
            startOnLoad: false,
            theme: MERMAID_THEME[getTheme() === 'light' ? 'light' : 'dark'],
            themeVariables: {
                fontSize: rootStyle.getPropertyValue('--font-size').trim() || '18px',
                fontFamily: rootStyle.getPropertyValue('--font-family').trim() || 'system-ui, sans-serif'
            },
            themeCSS,
        })
    }

    async function renderDiagram(mermaid, el) {
        const id = `mermaid-svg-${++renderCount}`
        try {
            const { svg, bindFunctions } = await mermaid.render(id, sources.get(el))
            if (!el.isConnected) return // page changed while rendering
            el.innerHTML = svg
            bindFunctions?.(el)
        } catch (error) {
            // Mermaid leaves its scratch element in the body when rendering fails
            document.getElementById(`d${id}`)?.remove()
            if (!el.isConnected) return
            renderErrorBox(el, `Mermaid diagram error: ${error?.message || error}`, 'plugin-error mermaid-error')
        }
    }

    async function renderAll(diagrams) {
        if (!diagrams.length) return
        let mermaid, themeCSS
        try {
            [mermaid, themeCSS] = await Promise.all([loadMermaid(), loadThemeCSS()])
        } catch (error) {
            console.error('Failed to load Mermaid', error)
            return
        }
        configure(mermaid, themeCSS)
        // One at a time - Mermaid's renderer shares global state between calls
        for (const el of diagrams) {
            if (el.isConnected) await renderDiagram(mermaid, el)
        }
    }

    function currentDiagrams() {
        return [...document.querySelectorAll('.markdown-section .mermaid')].filter(el => sources.has(el))
    }

    window.addEventListener('docsify-theme-change', () => renderAll(currentDiagrams()))

    const docsifyMermaid = function (hook) {
        // Turn ```mermaid``` code blocks into <div class="mermaid"> holding the source
        hook.afterEach(function (html) {
            if (!html.includes('data-lang="mermaid"')) return html
            const template = document.createElement('template')
            template.innerHTML = html
            template.content.querySelectorAll('pre[data-lang="mermaid"]').forEach(pre => {
                const div = document.createElement('div')
                div.className = 'mermaid'
                div.textContent = pre.textContent
                pre.replaceWith(div)
            })
            return template.innerHTML
        })

        hook.doneEach(function () {
            // sources keeps each diagram's text so a theme change can re-render it
            const diagrams = window.DocsifyUtils.processBlocks('mermaid', el => sources.set(el, el.textContent.trim()), { selector: '.markdown-section .mermaid' })
            renderAll(diagrams)
        })
    }

    registerPlugin(docsifyMermaid)
})()
