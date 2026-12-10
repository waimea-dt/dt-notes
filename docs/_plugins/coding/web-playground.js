/**
 * docsify-web-playground.js - Live HTML/CSS/JS editor widget, implemented as a Docsify plugin.
 *
 * On each page load, every <web-playground> is automatically turned into
 * a side-by-side (or stacked on small screens) editor + live preview.
 * All editors are visible at once so students can see the effect of their edits immediately.
 *
 * CodeMirror and Split.js are loaded on demand (DocsifyUtils.withLibraries), only on pages
 * with a playground. Each playground is built as it comes within a screen of the viewport
 * (until then it's an empty box of its height), so long pages load quickly.
 *
 * Usage in markdown:
 *   <web-playground data-height="40em" data-width="30%" show-css max-html>
 *
 *   ```html
 *   <h1>Hello!</h1>
 *   ```
 *
 *   ```css
 *   h1 { color: hotpink; }
 *   ```
 *
 *   ```js
 *   console.log('hello')
 *   ```
 *
 *   </web-playground>
 *
 * Hidden setup code (like Python/SQL runners):
 *   <web-playground>
 *
 *   ```html id=base
 *   <div class="container"></div>
 *   ```
 *
 *   ```css id=base
 *   .container { max-width: 800px; }
 *   ```
 *
 *   ```html depends=base
 *   <p>Student edits this</p>
 *   ```
 *
 *   </web-playground>
 *
 * Loading code from files (path relative to the current page; a leading / means docs root):
 *   ```js load=_assets/wander.js
 *   ```
 *   ```js id=base load=_assets/base.js
 *   ```
 * The file content replaces the (empty) block body. Without id the block is a normal
 * editable block; with id=NAME it is hidden. depends=NAME can be combined with load.
 *
 * Blocks with id=NAME are hidden from the editors but ALWAYS included in that
 * playground's output, whether or not any block depends on them. depends=NAME
 * is only needed to pull in a named block from a different playground on the page.
 *
 * Attributes:
 *   data-height="40em"  - Set container height (default: 80vh)
 *   data-width="30%"    - Set preview panel width in wide layout (default: 50%)
 *   data-layout="horizontal" - Start with the editors beside the preview (or "vertical": above it, side
 *                         by side when each gets 300px, else stacked); default: beside from 900px wide.
 *                         The layout button (next to Reload) swaps them; under 600px it's always
 *                         stacked and the button hides.
 *   show-html           - Show HTML panel with placeholder if no content provided
 *   show-css            - Show CSS panel with placeholder if no content provided
 *   show-js             - Show JS panel with placeholder if no content provided
 *   hide-html           - No HTML panel and no default HTML injected (e.g. JS-only games).
 *   hide-css            - No CSS panel (overrides show-css)
 *   hide-js             - No JS panel (overrides show-js)
 *                         hide-* options still include hidden id=NAME blocks of that language.
 *   hide-all            - No code panels at all; code still runs and the output fills the whole block
 *   hidden              - Render nothing; id=NAME blocks inside are still available to later playgrounds via depends=NAME
 *   html-only           - Only the HTML panel (same as hide-css hide-js)
 *   css-only            - Only the CSS panel (same as hide-html hide-js)
 *   js-only             - Only the JS panel (same as hide-html hide-css)
 *   max-html            - Start with HTML panel maximized
 *   max-css             - Start with CSS panel maximized
 *   max-js              - Start with JS panel maximized
 *
 * Panels are shown if they have content OR if show-* attribute is present.
 * HTML is always shown (with default placeholder if no content provided) unless hidden by a hide-* or *-only attribute.
 * CSS and JS are only shown if they have content or show-css/show-js is set.
 * If max-* is specified, line-count proportional sizing is skipped.
 */

(function () {

    const { clamp } = window.DocsifyUtils
    const UPDATE_DEBOUNCE_MS = 1500
    const WIDE_LAYOUT_BREAKPOINT_PX = 900
    const MIN_SIDE_BY_SIDE_PX = 600   // narrower, side by side is unusable: always stacked
    const LAYOUTS = ['horizontal', 'vertical']
    const MIN_EDITOR_WIDTH_PX = 300      // each editor's share of a row above the preview; less, and they stack
    const PANE_GUTTER_PX = 5
    const MIN_SIDE_COLUMN_PX = 120       // side by side: the editors' and the preview's least width
    const MIN_STACKED_PREVIEW_PX = 60
    const DEFAULT_HTML_CONTENT = '<h1>Hello, World!</h1>\n<p>This is a test page</p>'
    const DEFAULT_CSS_CONTENT = '/* Add CSS rules here */'
    const DEFAULT_JS_CONTENT = '// Add JS code here'

    // Parse CSS length value to percentage of container width
    function parseCSSWidth(value, containerWidth) {
        if (!value || value === '50%') return 50

        const trimmed = value.trim()

        if (trimmed.endsWith('%')) {
            return parseFloat(trimmed)
        }
        if (trimmed.endsWith('px')) {
            const px = parseFloat(trimmed)
            return clamp((px / containerWidth) * 100, 10, 90)
        }
        if (trimmed.endsWith('rem')) {
            const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize)
            const px = parseFloat(trimmed) * rootFontSize
            return clamp((px / containerWidth) * 100, 10, 90)
        }
        if (trimmed.endsWith('em')) {
            const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize)
            const px = parseFloat(trimmed) * rootFontSize
            return clamp((px / containerWidth) * 100, 10, 90)
        }

        return 50
    }

    // Extract the content of fenced code blocks (rendered by Docsify as
    // <pre><code class="lang-html/css/js">) from inside a <web-playground>.
    // Returns { html, css, js } where each is { visible, hidden } or null.
    // ownBlocks: this playground's own ```lang id=NAME blocks ({ lang: [{ name, code }] }).
    // Those are always included in the output; depends=NAME can also pull in named blocks
    // defined elsewhere on the page (hiddenBlocks).
    function parseContents(container, hiddenBlocks, ownBlocks) {
        const result = { html: null, css: null, js: null }

        container.querySelectorAll('pre > code').forEach(codeEl => {
            // Docsify renders ```html as class="lang-html", etc.
            // With depends, it becomes "lang-html-depends-NAME"
            const classList = Array.from(codeEl.classList)
            const langClass = classList.find(c => c.startsWith('lang-'))
            if (!langClass) return

            // Extract language and optional depends name
            const match = langClass.match(/^lang-(html|css|js)(?:-depends-(\w+))?$/)
            if (!match) return

            const lang = match[1]
            const dependsName = match[2]
            const visibleCode = codeEl.textContent

            const isOwn = (ownBlocks[lang] ?? []).some(block => block.name === dependsName)
            const externalCode = dependsName && !isOwn ? (hiddenBlocks[`${lang}:${dependsName}`] ?? '') : ''

            result[lang] = {
                visible: visibleCode,
                hidden: joinCode(externalCode, ...(ownBlocks[lang] ?? []).map(block => block.code))
            }
        })

        // Hidden-only languages: no editor, but the code still runs
        Object.keys(CM_MODE).forEach(lang => {
            const hasOwn = (ownBlocks[lang] ?? []).length > 0
            if (result[lang] === null && hasOwn) {
                result[lang] = {
                    visible: null,
                    hidden: joinCode(...ownBlocks[lang].map(block => block.code))
                }
            }
        })

        const defaults = { html: DEFAULT_HTML_CONTENT, css: DEFAULT_CSS_CONTENT, js: DEFAULT_JS_CONTENT }

        Object.keys(CM_MODE).forEach(lang => {
            if (container.hasAttribute('hide-all')) {
                // No panels, but all code (including the normally visible blocks) still runs.
                const code = joinCode(result[lang]?.hidden, result[lang]?.visible)
                result[lang] = code ? { visible: null, hidden: code } : null
            } else if (isLangHidden(container, lang)) {
                // No panel and no placeholder. Author-supplied hidden (id=NAME) code still runs.
                result[lang] = result[lang]?.hidden ? { visible: null, hidden: result[lang].hidden } : null
            } else if (result[lang] === null && (lang === 'html' || container.hasAttribute(`show-${lang}`))) {
                // HTML always gets a placeholder; CSS and JS only with show-css / show-js.
                result[lang] = { visible: defaults[lang], hidden: '' }
            }
        })

        return result
    }

    // A panel is hidden by hide-LANG, or by a *-only attribute naming a different language.
    function isLangHidden(container, lang) {
        if (container.hasAttribute('hide-all') || container.hasAttribute(`hide-${lang}`)) return true
        const onlyLangs = Object.keys(CM_MODE).filter(name => container.hasAttribute(`${name}-only`))
        return onlyLangs.length > 0 && !onlyLangs.includes(lang)
    }

    // Join non-empty code chunks with newlines
    function joinCode(...chunks) {
        return chunks.filter(Boolean).join('\n')
    }

    // Runs first in every preview. Scripts inside the iframe (e.g. a game calling canvas.focus())
    // would otherwise scroll the parent page to the playground on load.
    const NO_SCROLL_FOCUS_SHIM = `<script>
(function () {
    const nativeFocus = HTMLElement.prototype.focus
    HTMLElement.prototype.focus = function (options) {
        return nativeFocus.call(this, { preventScroll: true, ...options })
    }
})()
<\/script>`

    // Preview iframes are srcdoc documents, so relative URLs in student code would resolve against
    // the site root. A <base> pointing at the current page's folder makes "assets/..." work as taught.
    function getPageBaseUrl() {
        const isHistoryMode = window.$docsify?.routerMode === 'history'
        const routePath = isHistoryMode ? location.pathname : location.hash.replace(/^#/, '').split('?')[0]
        const routeDir = routePath.replace(/[^/]*$/, '').replace(/^\//, '')
        const root = isHistoryMode ? location.origin + '/' : location.href.split('#')[0].replace(/[^/]*$/, '')
        return new URL(routeDir, root).href
    }

    // Build a self-contained HTML string for the preview iframe.
    // Combines hidden setup code with visible code.
    function buildSrcdoc(htmlObj, cssObj, jsObj) {
        const parts = []
        parts.push('<!DOCTYPE html>')
        parts.push('<html>')
        parts.push('<head>')
        parts.push('<meta charset="utf-8">')
        parts.push(`<base href="${getPageBaseUrl()}">`)
        parts.push('<meta name="viewport" content="width=device-width, initial-scale=1.0">')
        parts.push(NO_SCROLL_FOCUS_SHIM)
        // Thin, muted scrollbar before the student's CSS, which can override it. Translucent grey: the page's colours are theirs
        parts.push('<style>html { scrollbar-width: thin; scrollbar-color: rgb(128 128 128 / 40%) transparent; }</style>')

        // Combine hidden + visible CSS
        const fullCss = joinCode(cssObj.hidden, cssObj.visible)
        if (fullCss) parts.push(`<style>\n${fullCss}\n</style>`)

        parts.push('</head>')
        parts.push('<body>')

        // Combine hidden + visible HTML
        const fullHtml = joinCode(htmlObj.hidden, htmlObj.visible)
        if (fullHtml) parts.push(fullHtml)

        // Combine hidden + visible JS
        const fullJs = joinCode(jsObj.hidden, jsObj.visible)
        if (fullJs) parts.push(`<script>\n${fullJs}\n<\/script>`)

        parts.push('</body>')
        parts.push('</html>')

        return parts.join('\n')
    }

    // Push the current editor contents into the iframe.
    // Uses iframe.srcdoc to ensure a fresh execution context on each update.
    // Combines hidden setup code with visible editor content.
    function renderPreview(iframe, editors, contentObjs) {
        const get = (key) => {
            const editorValue = editors[key]?.getValue() ?? ''
            const hiddenCode = contentObjs[key]?.hidden ?? ''
            return { hidden: hiddenCode, visible: editorValue }
        }
        const htmlObj = get('html')
        const cssObj = get('css')
        const jsObj = get('js')
        const html = buildSrcdoc(htmlObj, cssObj, jsObj)

        // Reloading the iframe can pull focus out of the editor mid-typing,
        // so hand it back (cursor position is kept by CodeMirror) once loaded.
        const focusedEditor = Object.values(editors).find(editor => editor.hasFocus())
        if (focusedEditor) {
            iframe.addEventListener('load', () => focusedEditor.focus(), { once: true })
        }

        iframe.srcdoc = html
    }

    const CM_MODE = { html: 'htmlmixed', css: 'css', js: 'javascript' }

    function createEditor(el, content, type, container) {
        const editor = window.DocsifyUtils.createEditor(el, CM_MODE[type], {
            value:           content,
            lineWrapping:    true,
            autoCloseTags:   true,
            styleActiveLine: false,
        })

        window.DocsifyPersist?.bindEditor(editor, { el: container, type: 'playground', sub: type, original: content })
        window.CodeCopy?.addButton(editor.getWrapperElement(), () => editor.getValue(), type)
        return editor
    }

    const MAXIMISE_ICON = '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentcolor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>'

    // An editor pane: its language label with a maximise button, and an empty box for CodeMirror
    function createPane(lang) {
        const pane = document.createElement('div')
        pane.className = 'wp-editor-pane'
        pane.innerHTML = `<div class="wp-editor-label"><span>${lang.toUpperCase()}</span>`
            + `<button class="wp-editor-maximise" aria-label="Maximise editor" title="Maximise / restore">${MAXIMISE_ICON}</button></div>`
            + '<div class="wp-editor-code"></div>'
        return pane
    }

    // Build the widget: editors beside or above the live preview (syncLayout).
    // All editors are always visible - no tabs.
    function buildWidget(container, contents, contentObjs, initialMaxLang, previewWidth) {
        function createGutter(direction) {
            const gutter = document.createElement('div')
            gutter.className = `gutter wp-gutter ${direction === 'vertical' ? 'wp-gutter-vertical' : 'wp-gutter-horizontal'}`
            return gutter
        }

        // With no visible editors (hide-all) the preview fills the whole block
        const hasEditors = Object.keys(contents).length > 0
        container.classList.toggle('wp-no-editors', !hasEditors)

        const editorsCol = document.createElement('div')
        editorsCol.className = 'wp-editors'
        if (hasEditors) container.appendChild(editorsCol)

        const previewCol = document.createElement('div')
        previewCol.className = 'wp-preview'
        container.appendChild(previewCol)

        const iframe = document.createElement('iframe')
        iframe.className = 'wp-iframe'
        previewCol.appendChild(iframe)

        const editors = {}
        const previewActions = document.createElement('div')
        previewActions.className = 'wp-preview-actions'
        previewCol.appendChild(previewActions)

        const layoutBtn = document.createElement('button')
        layoutBtn.type = 'button'
        layoutBtn.className = 'wp-preview-action wp-layout'
        if (hasEditors) previewActions.appendChild(layoutBtn)

        const reloadBtn = document.createElement('button')
        reloadBtn.type = 'button'
        reloadBtn.className = 'wp-preview-action wp-reload'
        reloadBtn.dataset.tooltip = 'Reload preview'
        reloadBtn.setAttribute('aria-label', 'Reload preview')
        reloadBtn.addEventListener('click', () => renderPreview(iframe, editors, contentObjs))
        previewActions.appendChild(reloadBtn)

        // Panes now, editors after the splits: CodeMirror then measures itself once, at its final size
        const langs = Object.keys(contents)
        const paneEls = langs.map(lang => editorsCol.appendChild(createPane(lang)))
        const firstLabel = paneEls[0]?.querySelector('.wp-editor-label')

        const refreshAll = () => Object.values(editors).forEach(ed => ed.refresh())
        const lineCount = lang => editors[lang]?.lineCount() ?? contents[lang].split('\n').length

        // Layout: side by side (.wp-wide) or editors above the preview, in a row (.wp-editors-row) when
        // there's room for each. The author's data-layout, then the student's choice from the layout
        // button, override the width-based default; narrow is always stacked
        let chosenLayout = LAYOUTS.includes(container.dataset.layout) ? container.dataset.layout : null

        function isSideBySide(width) {
            if (width < MIN_SIDE_BY_SIDE_PX) return false
            if (chosenLayout) return chosenLayout === 'horizontal'
            return width >= WIDE_LAYOUT_BREAKPOINT_PX
        }

        // The button offers the other layout
        function updateLayoutButton(wide, width) {
            const label = wide ? 'Editors above the preview' : 'Editors beside the preview'
            layoutBtn.hidden = width < MIN_SIDE_BY_SIDE_PX
            layoutBtn.dataset.tooltip = label
            layoutBtn.setAttribute('aria-label', label)
        }

        layoutBtn.addEventListener('click', () => {
            chosenLayout = container.classList.contains('wp-wide') ? 'vertical' : 'horizontal'
            syncLayout()
        })

        // Split between editor panes: down the editors column, or across when they sit in a row
        let paneSplit = null
        let paneSplitIsRow = null
        let maximisedPane = paneEls[langs.indexOf(initialMaxLang)] ?? null

        // A maximised pane takes all but a sliver of the others. Otherwise a row shares the width equally
        // and a column sizes panes by line count, floored at 10 lines so small files still get space
        function paneSizes(isRow) {
            if (maximisedPane) return paneEls.map(pane => pane === maximisedPane ? 100 - (paneEls.length - 1) * 2 : 2)
            if (isRow) return paneEls.map(() => 100 / paneEls.length)
            const lineCounts = langs.map(lang => Math.max(lineCount(lang), 10))
            const totalLines = lineCounts.reduce((a, b) => a + b, 0)
            return lineCounts.map(n => (n / totalLines) * 100)
        }

        function syncPaneSplit(isRow, headerPx) {
            if (paneEls.length < 2 || paneSplitIsRow === isRow) return false
            paneSplit?.destroy()
            const direction = isRow ? 'horizontal' : 'vertical'
            paneSplit = Split(paneEls, {
                direction,
                sizes: paneSizes(isRow),
                minSize: headerPx,   // a squeezed pane keeps its header (in a row, turned to run down: CSS)
                gutterSize: PANE_GUTTER_PX,
                gutterAlign: 'center',
                gutter: () => createGutter(direction),
                onDragEnd: () => {
                    maximisedPane = null   // a drag after a maximise clears it
                    refreshAll()
                },
            })
            paneSplitIsRow = isRow
            return true
        }

        paneEls.forEach(pane => {
            pane.querySelector('.wp-editor-maximise').addEventListener('click', () => {
                if (!paneSplit) return
                maximisedPane = maximisedPane === pane ? null : pane
                paneSplit.setSizes(paneSizes(paneSplitIsRow))
                refreshAll()
            })
        })

        // Split between editors and preview: across when side by side, down when stacked. Rebuilt when
        // the layout changes, so Split.js inline sizes stay in step with the CSS
        let layoutSplit = null
        let layoutSplitKey = null

        // Stacked, the editors shrink no further than their headers: one row of them, or all of them and the bars between
        function editorsMinPx(isWide, isRow, headerPx) {
            if (isWide) return MIN_SIDE_COLUMN_PX
            return isRow ? headerPx : paneEls.length * headerPx + (paneEls.length - 1) * PANE_GUTTER_PX
        }

        function syncLayoutSplit(isWide, isRow, containerWidth, headerPx) {
            const key = `${isWide} ${isRow}`
            if (layoutSplitKey === key) return false
            layoutSplit?.destroy()   // removes gutter + inline size styles
            const previewPercent = isWide ? parseCSSWidth(previewWidth, containerWidth) : 50
            const direction = isWide ? 'horizontal' : 'vertical'
            layoutSplit = Split([editorsCol, previewCol], {
                direction,
                sizes: [100 - previewPercent, previewPercent],
                minSize: [editorsMinPx(isWide, isRow, headerPx), isWide ? MIN_SIDE_COLUMN_PX : MIN_STACKED_PREVIEW_PX],
                gutterSize: 6,
                gutterAlign: 'center',
                gutter: () => createGutter(direction),
                onDragEnd: refreshAll,
            })
            layoutSplitKey = key
            return true
        }

        let headerPx = null
        function syncLayout() {
            if (!hasEditors) return
            const containerWidth = container.getBoundingClientRect().width
            const isWide = isSideBySide(containerWidth)
            const isRow = !isWide && containerWidth >= paneEls.length * MIN_EDITOR_WIDTH_PX
            // measured once, before panes go in a row, where a squeezed pane's header turns (CSS)
            headerPx ??= firstLabel.offsetHeight
            container.classList.toggle('wp-wide', isWide)
            editorsCol.classList.toggle('wp-editors-row', isRow)
            updateLayoutButton(isWide, containerWidth)
            const layoutChanged = syncLayoutSplit(isWide, isRow, containerWidth, headerPx)
            const panesChanged = syncPaneSplit(isRow, headerPx)
            // CodeMirror doesn't see its box resize; no editors yet on the first build
            if ((layoutChanged || panesChanged) && Object.keys(editors).length) setTimeout(refreshAll, 0)
        }

        syncLayout()

        langs.forEach((lang, i) => {
            editors[lang] = createEditor(paneEls[i].querySelector('.wp-editor-code'), contents[lang], lang, container)
        })

        // Re-render the preview after every edit, debounced so it's not thrashing the iframe.
        let debounceTimer
        Object.values(editors).forEach(ed => {
            ed.on('change', () => {
                clearTimeout(debounceTimer)
                debounceTimer = setTimeout(() => renderPreview(iframe, editors, contentObjs), UPDATE_DEBOUNCE_MS)
            })
        })

        // Leaving the page also changes the container's size (to nothing), so this observer is
        // where the widget cleans up after itself
        const resizeObserver = new ResizeObserver(() => {
            if (container.isConnected) return syncLayout()
            layoutSplit?.destroy()
            paneSplit?.destroy()
            resizeObserver.disconnect()
        })
        resizeObserver.observe(container)

        return { editors, iframe }
    }

    // Expose height and width as CSS custom properties for the stylesheet: set before the widget
    // is built, so a playground waiting to be built already takes its space.
    // Height sizes the box; width sets the preview panel size side by side.
    function setSizeVars(container) {
        container.style.setProperty('--wp-height', container.dataset.height ?? '80vh')
        container.style.setProperty('--wp-width', container.dataset.width ?? '50%')
    }

    function initPlayground(container, hiddenBlocks, ownBlocksByPlayground) {
        const width = container.dataset.width ?? '50%'
        const contentObjs = parseContents(container, hiddenBlocks, ownBlocksByPlayground[container.dataset.wpIndex] ?? {})
        container.innerHTML = ''
        container.classList.add('wp-built')

        // Extract visible content for editors
        const contents = {}
        Object.keys(CM_MODE).forEach(lang => {
            if (contentObjs[lang]?.visible != null) contents[lang] = contentObjs[lang].visible
        })

        // Determine which panel should be initially maximized
        let initialMaxLang = null
        if (container.hasAttribute('max-html')) initialMaxLang = 'html'
        else if (container.hasAttribute('max-css')) initialMaxLang = 'css'
        else if (container.hasAttribute('max-js')) initialMaxLang = 'js'

        const { editors, iframe } = buildWidget(container, contents, contentObjs, initialMaxLang, width)

        // Initial render so the preview is populated immediately on load.
        renderPreview(iframe, editors, contentObjs)
    }

    const PLAYGROUND_RE = /<web-playground[^>]*>[\s\S]*?<\/web-playground>/g
    const LOAD_FENCE_RE = /^```(html|css|js)([^\n]*?)\bload=(\S+)([^\n]*)\n([\s\S]*?)^```$/gm

    // Paths starting with / (or a URL) are docs-root relative; others are relative to the current page.
    function resolveLoadPath(path, pageFile) {
        if (path.startsWith('/') || window.DocsifyUtils.isAbsoluteUrl?.(path)) return window.DocsifyUtils.resolveSourcePath(path)
        const dir = (pageFile || '').split('/').slice(0, -1)
        return new URL(path, `http://x/${dir.join('/')}${dir.length ? '/' : ''}`).pathname.slice(1)
    }

    async function fetchText(path) {
        try {
            const response = await fetch(path, { cache: 'no-store' })
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            return (await response.text()).replace(/\r\n/g, '\n').replace(/\n$/, '') + '\n'
        } catch (err) {
            console.warn(`web-playground: could not load "${path}"`, err)
            return `/* Could not load ${path} */\n`
        }
    }

    // Replace ```lang load=PATH fences inside <web-playground> blocks with the
    // file's content; other attributes (id=, depends=) are kept for later processing.
    async function inlineLoadedFiles(content, pageFile) {
        const paths = new Map()
        for (const [block] of content.matchAll(PLAYGROUND_RE)) {
            for (const match of block.matchAll(LOAD_FENCE_RE)) paths.set(match[3], resolveLoadPath(match[3], pageFile))
        }
        if (paths.size === 0) return content

        const texts = new Map(await Promise.all([...paths].map(async ([raw, resolved]) => [raw, await fetchText(resolved)])))

        return content.replace(PLAYGROUND_RE, block =>
            block.replace(LOAD_FENCE_RE, (_, lang, before, path, after) => {
                const attrs = `${before} ${after}`.trim().replace(/\s+/g, ' ')
                return `\`\`\`${lang}${attrs ? ' ' + attrs : ''}\n${texts.get(path)}\`\`\``
            })
        )
    }

    function docsifyWebPlayground(hook, vm) {
        // Hidden code blocks extracted from the current page.
        // Keys are "lang:name", values are the raw code strings.
        let hiddenBlocks = {}
        // Each playground's own id blocks, indexed by playground order on the page
        let ownBlocksByPlayground = []
        // Playgrounds waiting to be built, each with its build; built as it nears the viewport (doneEach)
        const waiting = new Map()
        const stopWaiting = el => {
            nearObserver.unobserve(el)
            waiting.delete(el)
        }
        const nearObserver = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return
            const build = waiting.get(entry.target)
            stopWaiting(entry.target)
            build?.(entry.target)
        }), { rootMargin: '100% 0px' })

        hook.beforeEach(function (content, next) {
            content = content.replace(/\r\n/g, '\n')
            inlineLoadedFiles(content, vm.route.file).then(loaded => next(transformContent(loaded)))
        })

        function transformContent(content) {
            hiddenBlocks = {}
            ownBlocksByPlayground = []

            // Process content inside <web-playground> tags
            content = content.replace(
                /<web-playground([^>]*)>([\s\S]*?)<\/web-playground>/g,
                function (match, attrs, innerContent) {
                    const ownBlocks = {}
                    const playgroundIndex = ownBlocksByPlayground.push(ownBlocks) - 1

                    // Extract ```html id=NAME, ```css id=NAME, ```js id=NAME blocks
                    innerContent = innerContent.replace(
                        /^```(html|css|js) id=(\w+)\n([\s\S]*?)^```$/gm,
                        function (_, lang, name, code) {
                            hiddenBlocks[`${lang}:${name}`] = code
                            ;(ownBlocks[lang] ??= []).push({ name, code })
                            return '' // Remove from markdown
                        }
                    )

                    // Transform ```html depends=NAME to ```html-depends-NAME
                    innerContent = innerContent.replace(
                        /^```(html|css|js) depends=(\w+)$/gm,
                        '```$1-depends-$2'
                    )

                    return `<web-playground${attrs} data-wp-index="${playgroundIndex}">${innerContent}</web-playground>`
                }
            )

            return content
        }

        hook.doneEach(function () {
            const shown = []
            window.DocsifyUtils.processBlocks('web-playground', el => {
                // Hidden playgrounds render nothing; their id=NAME blocks were already
                // registered in beforeEach for use by later playgrounds.
                if (!el.hasAttribute('hidden')) return shown.push(el)
                el.innerHTML = ''
                el.style.display = 'none'
            }, { selector: 'web-playground' })

            // This page's blocks, kept now: the next page's beforeEach replaces them
            const blocks = hiddenBlocks
            const ownBlocks = ownBlocksByPlayground
            const build = el => window.DocsifyUtils.withLibraries(['codemirror', 'split'], [el], container => initPlayground(container, blocks, ownBlocks))

            // Building is slow (each editor measures itself against the whole page), so each
            // playground is built as it comes within a screen of the viewport
            // (doneEach can run again on one page, so earlier playgrounds stay watched; ones a new page dropped are let go)
            shown.forEach(setSizeVars)
            waiting.forEach(el => el.isConnected || stopWaiting(el))
            shown.forEach(el => {
                waiting.set(el, build)
                nearObserver.observe(el)
            })
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyWebPlayground)

})()
