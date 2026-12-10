/**
 * utils.js - Shared utility library for all Docsify plugins
 *
 * Provides small helper functions that would otherwise be copy-pasted across
 * multiple plugin files. Load this before any other plugin script.
 *
 * Access via window.DocsifyUtils (or destructure at the top of each plugin IIFE).
 *
 * Functions:
 *   escapeHtml(str)                     - Escape HTML special characters
 *   clamp(val, min, max)                - Clamp a number to a range
 *   rand(min, max)                       - Return a random number in a range
 *   randInt(min, max)                    - Return a random integer in [min, max)
 *   randomHex(length, segments, sep)    - Random uppercase hex string helper
 *   padDigits(digits, blockSize)        - Left pad digit string to block size
 *   isAbsoluteUrl(path)                 - Check if URL is absolute/data URI
 *   resolveSourcePath(src)              - Resolve docs-root relative source path
 *   isSvgImage(img)                     - Detect IMG nodes that point to SVG
 *   createLucideIcons(options)          - Render Lucide icon placeholders
 *   hexToRgb(hex)                       - Convert #RRGGBB to {r,g,b}
 *   rgbToHex(r,g,b)                     - Convert RGB channels to #RRGGBB
 *   extractMarker(text, marker)         - Remove marker prefix and report match
 *   extractTrailingMarker(text, marker) - Remove marker suffix and report match
 *   renderErrorBox(container, msg, cls) - Render a standard inline error box
 *   showLoadError(element, what)        - Error box above a widget whose library (from another site) failed to load
 *   toast({ title, message, icon, type, action }) - Brief message at the bottom centre; type good / error /
 *                                         warning colours it; action { label, icon, onClick } adds a
 *                                         button, e.g. Undo (core/plugin-parts.css). Returns the action button.
 *   pluginHeader(prefix, title, sub, controls) - Shared plugin header markup, controls on the right (core/plugin-parts.css)
 *   selectSegment(button)               - Select one button of a .btn-segments toggle
 *   processBlocks(lang, fn, options)    - Iterate docsify language blocks safely
 *   processVisualBlocks(lang, fn, opts) - Process visual blocks with mode flags
 *   randomItem(arr)                     - Return a random item from an array
 *   createShuffledIndexes(length)       - Create shuffled indexes for a range
 *   shuffleArray(arr)                   - Fisher-Yates shuffle (returns new array)
 *   sleep(ms)                           - Promise that resolves after ms milliseconds
 *   getTheme(defaultTheme)              - Read the current site theme
 *   setTheme(theme, defaultTheme)       - Set the document theme attribute
 *   persistTheme(theme, key)             - Store the selected theme (and light / dark as the mode)
 *   getThemeMode()                       - The saved light / dark mode (light if none)
 *   getCodeTheme()                       - The saved code theme: 'dark' (light page, dark code) or null
 *   persistCodeTheme(codeTheme)          - Store the code theme ('dark', or null to match the site)
 *   themeIcons                          - Lucide icons used by theme toggle
 *   themeModeTitles                     - The toggle modes' display names (Light, Light, dark code, Dark)
 *   setThemeIcon(theme, icon)            - Register an icon for a theme
 *   getToggleMode() / nextToggleMode()   - The toggle's current / next mode (theme, or light-dark-code)
 *   updateThemeToggleIcon()              - Update and render the theme icons (current, next), tooltip and label
 *   dispatchThemeChange(theme)           - Notify plugins of a theme change
 *   applyTheme(theme, options)           - Set, persist, and broadcast a theme
 *   parseBoolean(value, fallback)       - Parse 'true'/'false' attribute string
 *   parsePositiveInt(value, fallback)   - Parse a positive integer attribute string
 *   generateId(prefix)                  - Generate a short random ID
 *   registerPlugin(fn, prepend)         - Register a Docsify plugin function
 *   fetchSidebarLinks(folder)           - A folder's _sidebar.md Menu links (incl. those under group
 *                                         headings), in their --- groups (cached)
 *   fetchSidebarMenu(folder)            - Those links before the first --- (the topics, in the root)
 *   currentSidebarItem()                - The current page's { item, link, group } in the drawn sidebar
 *   sidebarGroupName(group)             - A sidebar group's heading text
 *   loadLibrary(name)                   - Load a CDN library from LIBRARIES on demand (cached promise)
 *   loadLibraries(...names)             - Load several libraries at once
 *   withLibraries(names, els, init)     - Load libraries, then init each element still on the page
 *   createEditor(place, mode, options)  - Create a CodeMirror editor with the site's shared settings
 *                                         (after loadLibrary('codemirror'))
 *   parseHeaderConfig(el, defaults)     - Parse header/title/sub-title attributes from a plugin element
 *   addSwipeSupport(el, handlers, ign)  - Touch swipes { left, right, up, down } and doubleTap (tap or click)
 *   preventSwipeNavigation(el)          - Stop sideways swipes over el going back / forward in history
 *   addWheelStepping(el, options)       - Wheel / trackpad scroll steps next / prev while el is focused
 *   preventDoubleClickSelect(el, ign)   - Stop double clicks selecting text (drag-select still works)
 *   playbackOptions(el, holdSeconds)    - A widget's autoplay / loop / hold="s" attributes
 *   playWhileOnScreen(el, { play, pause }) - Autoplay: play while on screen, until cancel()
 */
;(function () {
    'use strict'

    // -------------------------------------------------------------------------
    // Libraries (loaded on demand)
    // -------------------------------------------------------------------------

    const JSDELIVR   = 'https://cdn.jsdelivr.net/npm/'
    const UNPKG      = 'https://unpkg.com/'

    const CODEMIRROR = `${JSDELIVR}codemirror@5.65.21/`
    const CODAPI     = `${UNPKG}@antonz/codapi@0.20.1/dist/`
    const REVEAL     = `${JSDELIVR}reveal.js@6.0.2/dist/`

    /**
     * The CDN libraries plugins use, by name - the one place their URLs and versions live.
     * Only pages that use a library download it (see loadLibrary).
     *   scripts - classic scripts, run in the order listed
     *   styles  - stylesheets, placed before the site's own CSS so it can restyle them
     *   module  - an ES module; loadLibrary resolves to its exports
     */
    const LIBRARIES = {
        codemirror: {
            styles: [
                'lib/codemirror.css',
                'addon/lint/lint.css'
            ].map(file => CODEMIRROR + file),
            scripts: [
                'lib/codemirror.js',
                'mode/python/python.js',
                'mode/sql/sql.js',
                'mode/xml/xml.js',
                'mode/css/css.js',
                'mode/javascript/javascript.js',
                'mode/htmlmixed/htmlmixed.js',
                'addon/edit/matchbrackets.js',
                'addon/edit/closetag.js',
                'addon/edit/closebrackets.js',
                'addon/selection/active-line.js',
                'addon/lint/lint.js',
            ].map(file => CODEMIRROR + file),
        },
        // Python and SQLite in the browser (WASI), behind <codapi-snippet> elements
        codapi: {
            scripts: [
                `${UNPKG}@antonz/runno@0.6.1/dist/runno.js`,
                `${CODAPI}engine/wasi.js`,
                `${CODAPI}snippet.js`
            ],
        },
        split: {
            scripts: [
                `${JSDELIVR}split.js@1.6.5/dist/split.min.js`
            ]
        },
        sortable: {
            scripts: [
                `${JSDELIVR}sortablejs@1.15.7/Sortable.min.js`
            ]
        },
        reveal: {
            styles: [
                `${REVEAL}reveal.css`,
                `${REVEAL}theme/dracula.css`
            ],
            scripts: [
                `${REVEAL}reveal.js`,
                `${REVEAL}plugin/notes.js`
            ],
        },
        kotlin: {
            scripts: [
                `${JSDELIVR}kotlin-playground@1.34.0`
            ]
        },
        scratchblocks: {
            scripts: [
                `${JSDELIVR}scratchblocks@3.7.2/build/scratchblocks.min.js`
            ]
        },
        mermaid: {
            module: `${UNPKG}mermaid@11.0.2/dist/mermaid.esm.min.mjs`
        },
        excalidraw: {
            module: `${JSDELIVR}@excalidraw/excalidraw@0.18.1/+esm`
        },
    }

    // Adds a <script> or <link> once per URL. Docsify never reloads the page, so later (and
    // concurrent) requests share the first one's promise; a failed load is forgotten so the
    // next page visit can retry.
    const elementPromises = new Map()
    function addOnce(url, create) {
        if (!elementPromises.has(url)) {
            const promise = new Promise((resolve, reject) => {
                const element = create()
                element.onload = () => resolve()
                element.onerror = () => {
                    elementPromises.delete(url)
                    element.remove()
                    reject(new Error(`Failed to load ${url}`))
                }
            })
            elementPromises.set(url, promise)
        }
        return elementPromises.get(url)
    }

    // async = false: scripts download in parallel but run in the order they were added
    function loadScript(src) {
        return addOnce(src, () => {
            const script = Object.assign(document.createElement('script'), { src, async: false })
            document.head.appendChild(script)
            return script
        })
    }

    function loadStyle(href) {
        return addOnce(href, () => {
            const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href })
            // Before our own CSS, so it wins. *= not ^=: Live Server's CSS reload makes every href absolute.
            document.head.insertBefore(link, document.querySelector('link[rel="stylesheet"][href*="_css/"]'))
            return link
        })
    }

    /**
     * Load a library from LIBRARIES (its styles, scripts or module) the first time a page needs
     * it. Resolves to a module's exports, otherwise to nothing (the library sets its globals).
     */
    const libraryPromises = new Map()
    function loadLibrary(name) {
        const library = LIBRARIES[name]
        if (!library) return Promise.reject(new Error(`Unknown library: ${name}`))
        if (!libraryPromises.has(name)) {
            const promise = Promise.all([
                ...(library.styles ?? []).map(loadStyle),
                ...(library.scripts ?? []).map(loadScript),
            ])
                .then(() => library.module && import(library.module))
                .catch(error => {
                    libraryPromises.delete(name)
                    throw error
                })
            libraryPromises.set(name, promise)
        }
        return libraryPromises.get(name)
    }

    /**
     * Load several libraries at once; resolves when all have loaded.
     */
    function loadLibraries(...names) {
        return Promise.all(names.map(loadLibrary))
    }

    /**
     * Load libraries, then call init(element) for each element still on the page (the page may
     * have changed while they downloaded). Mark the elements as processed before calling this,
     * so a repeat doneEach doesn't queue them again.
     */
    function withLibraries(names, elements, init) {
        if (!elements.length) return Promise.resolve()
        return loadLibraries(...names)
            .then(() => elements.filter(element => element.isConnected).forEach(init))
            .catch(error => {
                console.error(`Failed to load ${names.join(', ')}`, error)
                elements.forEach(element => showLoadError(element))
            })
    }

    // -------------------------------------------------------------------------
    // HTML
    // -------------------------------------------------------------------------

    /**
     * Escape HTML special characters to prevent XSS when inserting untrusted
     * content into innerHTML.
     */
    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;')
    }

    // -------------------------------------------------------------------------
    // Numbers
    // -------------------------------------------------------------------------

    /**
     * Clamp `val` to the range [min, max] (inclusive).
     */
    function clamp(val, min, max) {
        return Math.min(Math.max(val, min), max)
    }

    /**
     * Return a random number in the range [min, max).
     */
    function rand(min, max) {
        return (Math.random() * (max - min)) + min
    }

    /**
     * Return a random integer in the range [min, max).
     */
    function randInt(min, max) {
        return Math.floor(rand(min, max))
    }

    /**
     * Generate random uppercase hex characters.
     * @param {number} length - Characters per segment.
     * @param {number} segments - Number of segments to generate.
     * @param {string} separator - Separator inserted between segments.
     */
    function randomHex(length, segments = 1, separator = '') {
        const chars = 'ABCDEF0123456789'
        const segCount = Math.max(1, Number.isFinite(segments) ? Math.floor(segments) : 1)
        const segLen = Math.max(1, Number.isFinite(length) ? Math.floor(length) : 1)
        return Array.from({ length: segCount }, () =>
            Array.from({ length: segLen }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
        ).join(separator)
    }

    // -------------------------------------------------------------------------
    // Formatting
    // -------------------------------------------------------------------------

    /**
     * Left pad a digit string so its length is a multiple of blockSize.
     */
    function padDigits(digits, blockSize) {
        return String(digits).padStart(blockSize * Math.ceil(String(digits).length / blockSize), '0')
    }

    // -------------------------------------------------------------------------
    // URL and path
    // -------------------------------------------------------------------------

    /**
     * Check whether a path is an absolute URL or data URI.
     */
    function isAbsoluteUrl(path) {
        const value = String(path || '')
        return /^(https?:)?\/\//i.test(value) || value.startsWith('data:')
    }

    /**
     * Resolve source path relative to docs root unless already absolute.
     */
    function resolveSourcePath(src) {
        const clean = String(src || '').trim()
        if (!clean) return ''
        if (isAbsoluteUrl(clean)) return clean
        return clean.replace(/^\//, '')
    }

    // -------------------------------------------------------------------------
    // Media
    // -------------------------------------------------------------------------

    /**
     * Detect IMG elements that point to SVG resources.
     */
    function isSvgImage(img) {
        if (!img || img.tagName !== 'IMG') return false
        const src = (img.getAttribute('src') || '').toLowerCase()
        return src.endsWith('.svg') || src.startsWith('data:image/svg+xml')
    }

    // -------------------------------------------------------------------------
    // Icons
    // -------------------------------------------------------------------------

    /**
     * Render Lucide icon placeholders using the site's standard attributes, with the brand icons.
     */
    function createLucideIcons(options = {}) {
        if (!window.lucide?.createIcons) return

        window.lucide.createIcons({
            icons: { ...window.lucide.icons, ...window.BrandIcons },   // core/brand-icons.js
            attrs: {
                class: ['icon', 'no-zoom'],
                'stroke-width': 2,
                stroke: 'currentColor',
            },
            ...options,
        })
    }

    // -------------------------------------------------------------------------
    // Colours
    // -------------------------------------------------------------------------

    /**
     * Convert hex colour (#RRGGBB) to RGB channels.
     */
    function hexToRgb(hex) {
        const clean = String(hex || '').replace('#', '')
        return {
            r: parseInt(clean.substring(0, 2), 16),
            g: parseInt(clean.substring(2, 4), 16),
            b: parseInt(clean.substring(4, 6), 16)
        }
    }

    /**
     * Convert RGB channels to hex colour (#RRGGBB).
     */
    function rgbToHex(r, g, b) {
        const toHex = (n) => {
            const clamped = clamp(Math.round(n), 0, 255)
            const hex = clamped.toString(16)
            return hex.length === 1 ? '0' + hex : hex
        }
        return '#' + toHex(r) + toHex(g) + toHex(b)
    }

    // -------------------------------------------------------------------------
    // Text markers
    // -------------------------------------------------------------------------

    /**
     * Remove marker prefix from text and report whether marker was found.
     */
    function extractMarker(text, marker = '!! ') {
        const value = String(text || '')
        const hasMarker = value.startsWith(marker)
        return {
            hasMarker,
            cleanText: hasMarker ? value.slice(marker.length) : value
        }
    }

    /**
     * Remove marker suffix from text and report whether marker was found.
     */
    function extractTrailingMarker(text, marker = '!!') {
        const value = String(text ?? '').trim()
        const hasMarker = value.endsWith(marker)
        return {
            hasMarker,
            cleanText: hasMarker ? value.slice(0, -marker.length).trim() : value
        }
    }

    // -------------------------------------------------------------------------
    // Error rendering
    // -------------------------------------------------------------------------

    /**
     * Clear container and render a simple error box.
     */
    function renderErrorBox(container, message, className = 'plugin-error') {
        if (!container) return null
        container.innerHTML = ''
        const error = document.createElement('div')
        error.className = className
        error.textContent = String(message || '')
        container.appendChild(error)
        return error
    }

    // Goes above the element, so whatever it still shows (usually the plain code) stays readable
    function showLoadError(element, what = 'This part of the page') {
        if (!element?.isConnected) return
        const error = document.createElement('div')
        error.className = 'plugin-error'
        error.textContent = `${what} couldn't load. Check your connection or try again later.`
        element.before(error)
    }

    const TOAST_MS = 4000
    const TOAST_ACTION_MS = 8000   // time to read it and reach the button
    const TOAST_ICONS = { good: 'circle-check', error: 'circle-x', warning: 'triangle-alert' }
    let toastEl = null
    let toastTimer = null
    let toastMs = TOAST_MS

    function hideToast() {
        clearTimeout(toastTimer)
        toastEl.hidePopover()
    }

    // Held open while pointed at or focused (WCAG 2.2.1: enough time for its button)
    function holdToast() {
        clearTimeout(toastTimer)
    }

    function releaseToast() {
        clearTimeout(toastTimer)
        if (!toastEl.matches(':hover, :focus-within')) toastTimer = setTimeout(hideToast, toastMs)
    }

    function createToastElement() {
        toastEl = document.createElement('div')
        toastEl.setAttribute('role', 'status')
        toastEl.popover = 'manual'   // top layer: above every plugin without z-index fights
        toastEl.addEventListener('click', hideToast)
        toastEl.addEventListener('mouseenter', holdToast)
        toastEl.addEventListener('focusin', holdToast)
        toastEl.addEventListener('mouseleave', releaseToast)
        toastEl.addEventListener('focusout', releaseToast)
        toastEl.addEventListener('keydown', event => { if (event.key === 'Escape') hideToast() })
        document.body.append(toastEl)
    }

    /**
     * Show a brief toast at the bottom centre of the screen (styles in core/plugin-parts.css).
     * A new toast replaces one still showing; a click dismisses it. All options are optional; text is plain text.
     * @param {object} options
     * @param {string} options.title   - Bold first line.
     * @param {string} options.message - Line under the title.
     * @param {string} options.icon    - Lucide icon name (a type has a default).
     * @param {string} options.type    - good / error / warning: colours the toast.
     * @param {object} options.action  - { label, icon, onClick }: a button (e.g. Undo); the toast stays longer.
     * @returns {HTMLButtonElement|null} The action button, e.g. to move focus to it.
     */
    function toast({ title = '', message = '', icon = '', type = '', action = null } = {}) {
        // One element, kept: a live region already in the page is announced when its content changes
        if (!toastEl) createToastElement()
        clearTimeout(toastTimer)
        if (toastEl.matches(':popover-open')) toastEl.hidePopover()   // re-shown, so it fades in again

        const iconName = icon || TOAST_ICONS[type]
        toastEl.className = type ? `toast toast-${type}` : 'toast'
        toastEl.showPopover()
        toastEl.innerHTML = `${iconName ? `<i data-lucide="${escapeHtml(iconName)}"></i>` : ''}
            <span class="toast-text">
                ${title ? `<strong class="toast-title">${escapeHtml(title)}</strong>` : ''}
                ${message ? `<span class="toast-message">${escapeHtml(message)}</span>` : ''}
            </span>
            ${action ? `<button type="button" class="toast-action">${action.icon ? `<i data-lucide="${escapeHtml(action.icon)}"></i>` : ''}${escapeHtml(action.label)}</button>` : ''}`
        if (iconName || action?.icon) createLucideIcons()

        const button = toastEl.querySelector('.toast-action')
        button?.addEventListener('click', event => {
            event.stopPropagation()   // the toast's own click would hide a toast that onClick shows
            hideToast()
            action.onClick()
        })
        toastMs = action ? TOAST_ACTION_MS : TOAST_MS
        toastTimer = setTimeout(hideToast, toastMs)
        return button
    }

    // -------------------------------------------------------------------------
    // Shared plugin parts (styles in _css/core/plugin-parts.css)
    // -------------------------------------------------------------------------

    /**
     * Markup for the standard plugin header: a title and an optional subtitle, each with the shared
     * class and the plugin's own (prefix-header, prefix-title, prefix-subtitle) for local tweaks.
     * @param {string} prefix   - The plugin's class prefix, e.g. 'knapsack'.
     * @param {string} title    - Title HTML.
     * @param {string} subtitle - Subtitle HTML; left out when empty.
     * @param {string} controls - Optional controls HTML (e.g. a .btn-segments toggle), shown on the right.
     */
    function pluginHeader(prefix, title, subtitle = '', controls = '') {
        const sub = subtitle ? `<p class="plugin-subtitle ${prefix}-subtitle">${subtitle}</p>` : ''
        const text = `<h3 class="plugin-title ${prefix}-title">${title}</h3>${sub}`
        if (!controls) return `<div class="plugin-header ${prefix}-header">${text}</div>`
        return `<div class="plugin-header plugin-header-row ${prefix}-header"><div class="plugin-header-text">${text}</div>${controls}</div>`
    }

    // Mark one button of a .btn-segments group as the selected one (core/buttons.css)
    function selectSegment(button) {
        button.parentElement.querySelectorAll(':scope > button').forEach(b => b.setAttribute('aria-pressed', b === button))
    }

    // -------------------------------------------------------------------------
    // Block processing
    // -------------------------------------------------------------------------

    /**
     * Process blocks for a language in an idempotent way.
     *
     * Defaults to docsify language blocks: pre[data-lang="{lang}"].
     *
     * @param {string} lang
     * @param {(el: Element) => void} fn
     * @param {{
     *   root?: ParentNode,
     *   selector?: string,
     *   processedClass?: string,
     *   markProcessed?: boolean
     * }} options
     * @returns {Element[]} processed elements
     */
    function processBlocks(lang, fn, options = {}) {
        const root = options.root || document
        const selector = options.selector || `pre[data-lang="${lang}"]`
        const markProcessed = options.markProcessed !== false
        const processedClass = options.processedClass || `${String(lang).replace(/[^a-z0-9-]+/gi, '-')}-processed`
        const query = markProcessed ? `${selector}:not(.${processedClass})` : selector
        const elements = Array.from(root.querySelectorAll(query))

        elements.forEach(el => {
            if (markProcessed) {
                el.classList.add(processedClass)
            }
            fn(el)
        })

        return elements
    }

    /**
     * Process visual blocks with explicit post-processing mode.
     *
     * Modes:
     *   - keep: keep source block unchanged
     *   - hide: hide source block after callback
     *   - replace: replace source block with callback result (Node or HTML string)
     *
     * @param {string} lang
     * @param {(el: Element) => (Node|string|void|null)} fn
     * @param {{
     *   mode?: 'keep'|'hide'|'replace',
     *   root?: ParentNode,
     *   selector?: string,
     *   processedClass?: string,
     *   markProcessed?: boolean
     * }} options
     * @returns {Element[]} processed elements
     */
    function processVisualBlocks(lang, fn, options = {}) {
        const mode = options.mode || 'keep'

        return processBlocks(lang, (el) => {
            const result = fn(el)

            if (mode === 'hide') {
                el.style.display = 'none'
                return
            }

            if (mode === 'replace' && result != null) {
                if (result instanceof Node) {
                    el.parentNode?.replaceChild(result, el)
                    return
                }

                if (typeof result === 'string') {
                    const wrapper = document.createElement('div')
                    wrapper.innerHTML = result
                    const replacement = wrapper.firstElementChild
                    if (replacement) {
                        el.parentNode?.replaceChild(replacement, el)
                    }
                }
            }
        }, options)
    }

    // -------------------------------------------------------------------------
    // Arrays
    // -------------------------------------------------------------------------

    /**
     * Return a random item from an array.
     */
    function randomItem(array) {
        return array[Math.floor(Math.random() * array.length)]
    }

    /**
     * Create a shuffled array of indexes from zero to `length - 1`.
     */
    function createShuffledIndexes(length) {
        return shuffleArray(Array.from({ length }, (_, index) => index))
    }

    /**
     * Fisher-Yates shuffle. Returns a new array; does not mutate the original.
     */
    function shuffleArray(array) {
        const copy = [...array]
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[copy[i], copy[j]] = [copy[j], copy[i]]
        }
        return copy
    }

    // -------------------------------------------------------------------------
    // Async
    // -------------------------------------------------------------------------

    /**
     * Return a Promise that resolves after `ms` milliseconds.
     */
    function sleep(ms = 0) {
        return new Promise(resolve => setTimeout(resolve, ms))
    }

    // -------------------------------------------------------------------------
    // Theme
    // -------------------------------------------------------------------------

    // The toggle's modes: the theme, or light-dark-code for dark code blocks on the light theme.
    // Its icon shows the current mode (the next on hover); its tooltip and label name both.
    const themeIcons = {
        light: 'sun',
        'light-dark-code': 'sun-moon',
        dark: 'moon',   // novelty themes add theirs (easter.js)
    }

    const themeModeCycle = { light: 'light-dark-code', 'light-dark-code': 'dark', dark: 'light' }
    const themeModeTitles = { light: 'Light', 'light-dark-code': 'Light, dark code', dark: 'Dark' }
    const themeModeSpoken = { light: 'light', 'light-dark-code': 'light with dark code', dark: 'dark' }

    /**
     * Read the current site theme, defaulting to light.
     */
    function getTheme(defaultTheme = 'light') {
        const theme = document.documentElement.getAttribute('data-theme')?.trim()
        return theme || defaultTheme
    }

    /**
     * Set the site's theme attribute and return the normalised theme name.
     */
    function setTheme(theme, defaultTheme = 'light') {
        const nextTheme = typeof theme === 'string' && theme.trim() ? theme.trim() : defaultTheme
        document.documentElement.setAttribute('data-theme', nextTheme)
        // Dark code blocks only on the light theme: novelty themes keep their own code colours
        const darkCode = nextTheme === 'light' && getCodeTheme() === 'dark'
        if (darkCode) document.documentElement.setAttribute('data-code-theme', 'dark')
        else document.documentElement.removeAttribute('data-code-theme')
        return nextTheme
    }

    /**
     * Persist the selected theme.
     */
    function persistTheme(theme, storageKey = 'theme') {
        try {
            localStorage.setItem(storageKey, theme)
            // Novelty themes (easter eggs) leave the mode alone, so turning one off returns to it
            if (theme === 'light' || theme === 'dark') localStorage.setItem('theme-mode', theme)
        } catch { /* storage blocked - theme just won't persist */ }
    }

    /**
     * The saved light / dark mode: what to return to from a novelty theme. Light if none.
     */
    function getThemeMode() {
        let mode = null
        try { mode = localStorage.getItem('theme-mode') } catch { /* storage blocked */ }
        return mode === 'dark' ? 'dark' : 'light'
    }

    // The code theme: 'dark' for dark code blocks on the light theme, null to match the site.
    // Kept here as well as in storage, so the toggle still cycles when storage is blocked.
    let codeTheme = null
    try { codeTheme = localStorage.getItem('code-theme') === 'dark' ? 'dark' : null } catch { /* storage blocked */ }

    /**
     * The saved code theme: 'dark' or null.
     */
    function getCodeTheme() {
        return codeTheme
    }

    /**
     * Save the code theme: 'dark', or null to match the site. The next setTheme applies it.
     */
    function persistCodeTheme(nextCodeTheme) {
        codeTheme = nextCodeTheme === 'dark' ? 'dark' : null
        try {
            if (codeTheme) localStorage.setItem('code-theme', codeTheme)
            else localStorage.removeItem('code-theme')
        } catch { /* storage blocked - code theme just won't persist */ }
    }

    /**
     * The toggle's current mode: the theme, or light-dark-code for dark code on the light theme.
     */
    function getToggleMode() {
        const theme = getTheme()
        return theme === 'light' && codeTheme ? 'light-dark-code' : theme
    }

    /**
     * The toggle's next mode: round the cycle, or from a novelty theme back to the saved mode.
     */
    function nextToggleMode() {
        const next = themeModeCycle[getToggleMode()]
        if (next) return next
        return getThemeMode() === 'light' && codeTheme ? 'light-dark-code' : getThemeMode()
    }

    /**
     * Register the Lucide icon used by the theme toggle for a theme.
     */
    function setThemeIcon(theme, icon) {
        if (typeof theme !== 'string' || !theme.trim()) return
        if (typeof icon !== 'string' || !icon.trim()) return
        themeIcons[theme.trim()] = icon.trim()
    }

    /**
     * Update and render the theme toggle: its icons show the current and next mode (CSS shows the
     * next on hover), the tooltip and label name both. When the toggle exists.
     */
    function updateThemeToggleIcon() {
        const icon = document.getElementById('theme-toggle-icon')
        if (!icon) return

        const mode = getToggleMode()
        const next = nextToggleMode()
        const button = icon.closest('button')
        const title = themeModeTitles[mode] || mode.charAt(0).toUpperCase() + mode.slice(1)   // novelty: its name
        button?.setAttribute('title', `${title} · click for ${themeModeTitles[next]}`)
        button?.setAttribute('aria-label',
            `Appearance: ${themeModeSpoken[mode] || mode}. Activate to switch to ${themeModeSpoken[next]}.`)
        icon.setAttribute('data-lucide', themeIcons[mode] || themeIcons.dark)
        document.getElementById('theme-toggle-next-icon')?.setAttribute('data-lucide', themeIcons[next])
        createLucideIcons()
    }

    /**
     * Notify plugins that the site theme changed.
     */
    function dispatchThemeChange(theme, eventName = 'docsify-theme-change') {
        window.dispatchEvent(new CustomEvent(eventName, { detail: { theme } }))
    }

    /**
     * Set, persist, and broadcast a theme change.
     */
    function applyTheme(theme, options = {}) {
        if (theme == null) return
        const nextTheme = setTheme(theme)
        persistTheme(nextTheme, options.storageKey)
        updateThemeToggleIcon()
        dispatchThemeChange(nextTheme, options.eventName)
        return nextTheme
    }

    // -------------------------------------------------------------------------
    // Attribute parsing
    // -------------------------------------------------------------------------

    /**
     * Parse a boolean-valued HTML attribute string.
     * 'true' → true, 'false' → false, null/missing → fallback.
     */
    function parseBoolean(value, fallback = true) {
        if (value == null) return fallback
        if (value === 'true') return true
        if (value === 'false') return false
        return fallback
    }

    /**
     * Parse a positive integer attribute string with a fallback.
     * Returns fallback if the string is missing, non-numeric, or ≤ 0.
     */
    function parsePositiveInt(value, fallback) {
        const parsed = parseInt(value ?? '', 10)
        return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
    }

    /**
     * Parse header configuration from a plugin element's attributes.
     * Reads: header (bool), title (string or null), sub-title / subtitle (string or null).
     * Removes the 'title' attribute from the element when present to avoid browser tooltips.
     *
     * @param {Element} el
     * @param {{ show?: boolean }} defaults
     * @returns {{ show: boolean, title: string|null, subtitle: string|null }}
     */
    function parseHeaderConfig(el, defaults = {}) {
        const show = parseBoolean(el.getAttribute('header'), defaults.show !== false)
        const title = el.getAttribute('title') ?? null
        const subtitle = el.getAttribute('sub-title') ?? el.getAttribute('subtitle') ?? null
        if (title != null) el.removeAttribute('title')
        return { show, title, subtitle }
    }

    // -------------------------------------------------------------------------
    // ID generation
    // -------------------------------------------------------------------------

    /**
     * Generate a short random ID, e.g. "my-widget-k7f2x9abc".
     */
    function generateId(prefix = 'id') {
        return `${prefix}-${Math.random().toString(36).slice(2, 11)}`
    }

    // -------------------------------------------------------------------------
    // Plugin registration
    // -------------------------------------------------------------------------

    /**
     * Give bare custom tags a closing tag, so authors can write `<my-tag attr>` on its own.
     * Browsers treat unknown elements as open until closed, so a bare tag would swallow
     * the content that follows it. Run on the rendered HTML (e.g. in hook.afterEach).
     * Already-closed tags and tags inside code blocks (escaped by then) are left alone.
     *
     * @param {string}    html - Rendered HTML.
     * @param {...string} tags - Tag names, e.g. 'p-np', 'big-o'.
     * @returns {string}
     */
    function closeSingleTags(html, ...tags) {
        const names = tags.map(tag => tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
        const pattern = new RegExp(`<(${names})((?:\\s(?:"[^"]*"|'[^']*'|[^>"'])*?)?)\\s*\\/?>(?!\\s*<\\/\\1>)`, 'g')
        return html.replace(pattern, (_, tag, attrs) => `<${tag}${attrs}></${tag}>`)
    }

    /**
     * Register a Docsify plugin function.
     *
     * @param {Function} fn       - The plugin function (receives hook, vm).
     * @param {boolean}  prepend  - If true (default), run before existing plugins.
     *                              If false, run after (append to the end).
     */
    function registerPlugin(fn, prepend = true) {
        const plugins = window.$docsify.plugins || []
        window.$docsify.plugins = prepend ? [fn, ...plugins] : [...plugins, fn]
    }

    // -------------------------------------------------------------------------
    // Sidebars
    // -------------------------------------------------------------------------

    const sidebarLinks = new Map()

    /**
     * The linked top-level items of a folder's _sidebar.md "#### Menu" list, in the groups its
     * --- lines make: [[{ label: '<i data-lucide="binary"></i> **Computer** Science',
     *                     text: 'Computer Science', icon: '<i data-lucide="binary"></i>', path: '/cs/' }, ...], [...]]
     * (text: no icon or emphasis; icon: '' if none). Unlinked group labels and indented items are skipped.
     *
     * @param {string} folder - Folder from the docs root ('cs'); '' for the root sidebar.
     * @returns {Promise<Array[]>} Cached per folder; [] if the sidebar or its menu is missing.
     */
    function fetchSidebarLinks(folder = '') {
        if (!sidebarLinks.has(folder)) {
            const url = folder ? `${folder}/_sidebar.md` : '_sidebar.md'
            const links = fetch(url)
                .then(res => res.ok ? res.text() : '')
                .then(parseSidebarLinks)
                .catch(() => [])
            sidebarLinks.set(folder, links)
        }
        return sidebarLinks.get(folder)
    }

    /** The first group of fetchSidebarLinks: the menu before any ---. */
    async function fetchSidebarMenu(folder = '') {
        return (await fetchSidebarLinks(folder))[0] ?? []
    }

    function parseSidebarLinks(markdown) {
        const afterHeading = markdown.split(/^#### Menu\s*$/m)[1]
        if (!afterHeading) return []
        return afterHeading.split(/^---\s*$/m).map(group =>
            [...group.matchAll(/^ *- \[(.*)\]\((\/[^)\s]*)\)/gm)].map(([, label, path]) => ({
                label,
                text: label.replace(/<[^>]*>/g, '').replace(/[*_]/g, '').trim(),
                icon: label.match(/<i\b[^>]*><\/i>/)?.[0] ?? '',
                path,
            })))
    }

    /**
     * The current page in the sidebar menu Docsify has drawn: its <li>, its link, and the group
     * (li.group: an unlinked heading over a list) holding it. All null if the menu doesn't list it.
     */
    function currentSidebarItem() {
        const item = document.querySelector('.sidebar-nav li[aria-current]')
        return {
            item,
            link: item?.querySelector(':scope > a') ?? null,
            group: item?.parentElement.closest('.sidebar-nav li.group') ?? null,
        }
    }

    /** A sidebar group's heading text, or undefined. */
    function sidebarGroupName(group) {
        return group?.querySelector(':scope > p')?.textContent.trim()
    }

    // -------------------------------------------------------------------------
    // Code editors (CodeMirror 5)
    // -------------------------------------------------------------------------

    /**
     * Tab indents a selection, otherwise inserts spaces up to the next tab stop.
     * CodeMirror's default Tab inserts a real tab character, which mixes with the
     * space indentation from Enter and makes Python fail with a TabError.
     */
    function indentOrSoftTab(cm) {
        if (cm.somethingSelected()) cm.indentSelection('add')
        else cm.execCommand('insertSoftTab')
    }

    const EDITOR_DEFAULTS = {
        theme:             'dt-notes',   // the site's theme: _css/coding/codemirror.css
        lineNumbers:       false,
        lineWrapping:      false,
        indentUnit:        4,
        tabSize:           4,
        indentWithTabs:    false,
        autoCloseBrackets: true,
        matchBrackets:     true,
        styleActiveLine:   true,
        viewportMargin:    Infinity,
        extraKeys:         { 'Tab': indentOrSoftTab, 'Shift-Tab': 'indentLess' },
    }

    /**
     * Create a CodeMirror editor with the shared settings.
     * @param {Element|Function} place - Parent element, a CodeMirror placement function,
     *                                   or a <textarea> to replace.
     * @param {string} mode            - CodeMirror mode, e.g. 'text/x-python'.
     * @param {Object} options         - Per-editor overrides (value, lint, gutters...).
     */
    function createEditor(place, mode, options = {}) {
        const settings = {
            ...EDITOR_DEFAULTS,
            ...options,
            mode,
            extraKeys: { ...EDITOR_DEFAULTS.extraKeys, ...options.extraKeys },
        }
        return place instanceof HTMLTextAreaElement
            ? CodeMirror.fromTextArea(place, settings)
            : CodeMirror(place, settings)
    }

    // -------------------------------------------------------------------------
    // Gestures
    // -------------------------------------------------------------------------

    // Presses on these are left to the control itself (no swipe, tap or selection handling).
    const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [contenteditable], .CodeMirror'
    const SWIPE_MIN_PX     = 50   // a swipe moves at least this far, mostly along one axis
    const TAP_MAX_PX       = 10   // a tap moves less than this
    const DOUBLE_TAP_MS    = 300  // the second tap of a double tap comes within this
    const TOUCH_MOUSE_MS   = 800  // mouse events this soon after a touch were made from it

    const isIgnored = (event, ignore) => Boolean(event.target.closest?.(ignore))

    const SCROLL_AXES = {
        x: { size: 'scrollWidth',  view: 'clientWidth',  overflow: 'overflowX' },
        y: { size: 'scrollHeight', view: 'clientHeight', overflow: 'overflowY' },
    }

    // Whether something between target and el (inclusive) scrolls along axis ('x' or 'y') itself
    function hasScroller(target, el, axis) {
        const { size, view, overflow } = SCROLL_AXES[axis]
        for (let node = target; node && node !== el.parentNode; node = node.parentNode) {
            if (node.nodeType !== 1 || !(node[size] > node[view])) continue // SVG nodes have no scroll sizes
            if (/auto|scroll/.test(getComputedStyle(node)[overflow])) return true
        }
        return false
    }
    const scrollsSideways = (target, el) => hasScroller(target, el, 'x')

    /**
     * Stop sideways swipes over an element going back / forward in the browser's history
     * (touchscreen overscroll and trackpad two-finger swipes). Sideways-scrolling content inside
     * it, e.g. a wide code block, still scrolls. A swipe from the very edge of a phone screen is
     * the system's back gesture, which a page can't stop.
     */
    function preventSwipeNavigation(el) {
        let touchStart = null
        el.addEventListener('touchstart', (event) => {
            const touch = event.touches[0]
            touchStart = event.touches.length === 1 && !scrollsSideways(event.target, el)
                ? { x: touch.clientX, y: touch.clientY } : null
        }, { passive: true })
        el.addEventListener('touchmove', (event) => {
            if (!touchStart || !event.cancelable) return
            const touch = event.touches[0]
            if (Math.abs(touch.clientX - touchStart.x) > Math.abs(touch.clientY - touchStart.y)) event.preventDefault()
        }, { passive: false })

        // A trackpad gesture is a stream of wheel events on one target: check that target once
        let wheelTarget = null
        let wheelScrolls = false
        el.addEventListener('wheel', (event) => {
            if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
            if (event.target !== wheelTarget) {
                wheelTarget = event.target
                wheelScrolls = scrollsSideways(event.target, el)
            }
            if (!wheelScrolls) event.preventDefault()
        }, { passive: false })
    }

    /**
     * Touch swipes, plus an optional double tap / double click, on an element.
     * Swipes are touch only (the keyboard covers desktop, and a mouse drag still selects text).
     * Directions are the way the finger moves: swiping left usually means "next".
     * Sideways swipes don't also go back / forward in the browser (preventSwipeNavigation).
     *
     * @param {Element} el
     * @param {Object}  handlers - { left, right, up, down, doubleTap } - each optional, given the event
     * @param {string}  ignore   - presses starting on these are ignored (default: links, buttons, inputs, editors)
     */
    function addSwipeSupport(el, handlers = {}, ignore = INTERACTIVE_SELECTOR) {
        let start = null
        let lastTap = null
        let lastTouchAt = 0

        preventSwipeNavigation(el)

        el.addEventListener('touchstart', (event) => {
            lastTouchAt = Date.now()
            const touch = event.changedTouches[0]
            start = event.touches.length === 1 && !isIgnored(event, ignore) ? { x: touch.screenX, y: touch.screenY } : null
        }, { passive: true })

        el.addEventListener('touchend', (event) => {
            lastTouchAt = Date.now()
            if (!start) return
            const touch = event.changedTouches[0]
            const dx = touch.screenX - start.x
            const dy = touch.screenY - start.y
            start = null
            const horizontal = Math.abs(dx) > Math.abs(dy)
            if (Math.max(Math.abs(dx), Math.abs(dy)) > SWIPE_MIN_PX) {
                lastTap = null
                const handler = horizontal ? handlers[dx < 0 ? 'left' : 'right'] : handlers[dy < 0 ? 'up' : 'down']
                handler?.(event)
            } else if (handlers.doubleTap && Math.hypot(dx, dy) < TAP_MAX_PX) {
                const tap = { x: touch.screenX, y: touch.screenY, at: Date.now() }
                const isDouble = lastTap && tap.at - lastTap.at < DOUBLE_TAP_MS &&
                    Math.hypot(tap.x - lastTap.x, tap.y - lastTap.y) < SWIPE_MIN_PX
                lastTap = isDouble ? null : tap
                if (isDouble) handlers.doubleTap(event)
            }
        })

        el.addEventListener('touchcancel', () => { start = null })

        // Desktop double click; browsers that also fire dblclick for a double tap are skipped
        if (handlers.doubleTap) {
            el.addEventListener('dblclick', (event) => {
                if (Date.now() - lastTouchAt < TOUCH_MOUSE_MS || isIgnored(event, ignore)) return
                handlers.doubleTap(event)
            })
        }
    }

    const WHEEL_GESTURE_GAP_MS = 200 // wheel events closer together than this are one gesture

    /**
     * Step with the mouse wheel / trackpad scroll while the pointer is over el and it has focus:
     * down is next, up is previous, one step per gesture (a trackpad flick or a spin of the wheel
     * sends a burst of events). At either end, or unfocused, the page scrolls as usual, and content
     * inside el that scrolls vertically itself (notes, a tall code block) keeps its scrolling.
     *
     * @param {Element} el
     * @param {Object}  options - { next, prev, canNext, canPrev, isFocused } - functions;
     *                            isFocused defaults to focus being inside el
     */
    function addWheelStepping(el, { next, prev, canNext, canPrev, isFocused = () => el.contains(document.activeElement) }) {
        let lastWheelAt = 0
        let gestureSteps = false // whether the current gesture is stepping (else it scrolls the page)

        el.addEventListener('wheel', (event) => {
            // event.timeStamp is when the input happened, so a busy page can't split a gesture
            const newGesture = event.timeStamp - lastWheelAt > WHEEL_GESTURE_GAP_MS
            lastWheelAt = event.timeStamp
            if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || event.ctrlKey) return // sideways, or pinch zoom

            if (newGesture) {
                const forward = event.deltaY > 0
                gestureSteps = isFocused() && !hasScroller(event.target, el, 'y') && (forward ? canNext() : canPrev())
                if (gestureSteps) (forward ? next : prev)()
            }
            if (gestureSteps) event.preventDefault()
        }, { passive: false })
    }

    /**
     * Stop a double (or triple) click selecting text in an element; drag-selecting still works.
     * Inputs and editors (the ignore selector) keep their usual double-click word selection.
     */
    function preventDoubleClickSelect(el, ignore = INTERACTIVE_SELECTOR) {
        el.addEventListener('mousedown', (event) => {
            if (event.detail > 1 && !isIgnored(event, ignore)) event.preventDefault()
        })
    }

    // -------------------------------------------------------------------------
    // Playback (widgets that play through their steps, as <animation> does)
    // -------------------------------------------------------------------------

    /**
     * A widget's playback attributes, as <animation> takes them: autoplay, loop, and hold="s" (the
     * seconds each step is held while playing; not a positive number gives holdSeconds).
     *
     * @returns {{ autoplay: boolean, loop: boolean, holdMs: number }}
     */
    function playbackOptions(el, holdSeconds) {
        const hold = parseFloat(el.getAttribute('hold'))
        return {
            autoplay: el.hasAttribute('autoplay'),
            loop: el.hasAttribute('loop'),
            holdMs: (hold > 0 ? hold : holdSeconds) * 1000,
        }
    }

    /**
     * Autoplay: calls play() when at least half of el is on screen (and the tab is showing), and
     * pause() when it isn't, never for viewers who prefer reduced motion. cancel() stops it doing
     * either (the viewer took over, e.g. pressed pause or stepped).
     *
     * @returns {{ cancel: Function }}
     */
    function playWhileOnScreen(el, { play, pause }) {
        let onScreen = false
        let playing = false
        const observer = 'IntersectionObserver' in window
            ? new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update() }, { threshold: 0.5 })
            : null
        function update() {
            if (!el.isConnected) return cancel()
            const visible = onScreen && !document.hidden
            if (visible !== playing) (visible ? play : pause)()
            playing = visible
        }
        function cancel() {
            observer?.disconnect()
            document.removeEventListener('visibilitychange', update)
        }
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return { cancel }
        document.addEventListener('visibilitychange', update)
        if (observer) observer.observe(el)
        else { onScreen = true; update() }
        return { cancel }
    }

    // -------------------------------------------------------------------------
    // Export
    // -------------------------------------------------------------------------

    const docsifyUtils = Object.freeze({
        escapeHtml,
        clamp,
        rand,
        randInt,
        randomHex,
        padDigits,
        isAbsoluteUrl,
        resolveSourcePath,
        isSvgImage,
        createLucideIcons,
        hexToRgb,
        rgbToHex,
        extractMarker,
        extractTrailingMarker,
        renderErrorBox,
        showLoadError,
        toast,
        pluginHeader,
        selectSegment,
        processBlocks,
        processVisualBlocks,
        randomItem,
        createShuffledIndexes,
        shuffleArray,
        sleep,
        getTheme,
        setTheme,
        persistTheme,
        getThemeMode,
        getCodeTheme,
        persistCodeTheme,
        getToggleMode,
        nextToggleMode,
        themeIcons,
        themeModeTitles,
        setThemeIcon,
        updateThemeToggleIcon,
        dispatchThemeChange,
        applyTheme,
        parseBoolean,
        parsePositiveInt,
        generateId,
        closeSingleTags,
        registerPlugin,
        fetchSidebarLinks,
        fetchSidebarMenu,
        currentSidebarItem,
        sidebarGroupName,
        loadLibrary,
        loadLibraries,
        withLibraries,
        playbackOptions,
        playWhileOnScreen,
        createEditor,
        parseHeaderConfig,
        addSwipeSupport,
        preventSwipeNavigation,
        addWheelStepping,
        preventDoubleClickSelect,
    })

    window.DocsifyUtils = docsifyUtils
})()
