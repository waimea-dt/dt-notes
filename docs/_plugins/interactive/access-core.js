/**
 * access-core.js - Shared parts of the accessibility widgets (access-reader, access-contrast, access-sim)
 *
 * Each widget wraps a sample web page in an html code fence:
 *   <access-reader>
 *   ```html
 *   <header>...</header>
 *   ```
 *   </access-reader>
 *
 * Exposes window.AccessCore:
 *   ACCESSIBILITY_CONFIG     - iframe CSS, sample-page themes and UI text
 *   registerWidget(tag, hydrate) - read each widget's sample HTML from the raw Markdown, then hydrate(el, block)
 *   parseBooleanAttribute, normalizeText, createIframeDocument, enableIframeAutoHeight,
 *   renderHeaderPanel, resolveHeaderStrings
 *
 * Common attributes: theme (blue | red | lowcontrast | colourful1 | colourful2 | bw | grey),
 * header (true | false), title, sub-title.
 */

;(function () {
    const { escapeHtml } = window.DocsifyUtils

    const ACCESSIBILITY_IFRAME_CSS = `
            :root {
                color-scheme: light;

                --preview-page-bg: #eee;
                --preview-text: #111;
                --preview-text-inv: #fff;

                --preview-header-bg: #666;
                --preview-header-text: #fff;

                --preview-panel-bg: #6663;

                --preview-accent: #369;
                --preview-high: #69c;

                --preview-link: #69c;
            }

            * { box-sizing: border-box; }

            body {
                font-family: system-ui, sans-serif;
                line-height: 1.4;
                color: var(--preview-text);
                background: var(--preview-page-bg);
            }

            body,
            header, .header,
            nav,    .menu,
            main,   .content,
            footer,
            section,
            article,
            aside,
            form {
                display: block;
                margin: 0;
                padding: 0;

                & > :first-child { margin-top: 0; }
                & > :last-child { margin-bottom: 0; }
            }

            header, .header,
            main,   .content,
            footer,
            section,
            article,
            aside,
            form,
            :not(:is(header, .header)) > nav, div:has(> button) {
                padding: 1rem;
            }

            section,
            article,
            aside,
            form,
            :not(:is(header, .header)) > nav, div:has(> button) {
                border: 1px solid var(--preview-accent);
                border-radius: 0.25rem;
                margin-bottom: 1rem;
                background-color: var(--preview-panel-bg);
            }

            header, .header {
                border-bottom: 1px solid var(--preview-accent);
                background-color: var(--preview-header-bg);

                h1, .big-title, a {
                    color: var(--preview-header-text);
                    font-weight: bold;
                }
            }

            h1, .big-title,
            h2, .title,
            h3, .small-title,
            h4, h5, h6 {
                margin: 0.25em 0 0.5em;
                font-weight: bold;
            }

            h1, .big-title   { font-size: 2.0rem; }
            h2, .title       { font-size: 1.5rem; }
            h3, .small-title { font-size: 1.2rem; }
            h4 { font-size: 1.1rem; }
            h5 { font-size: 1.0rem; }
            h6 { font-size: 0.9rem; }

            nav a, .menu a {
                margin-right: 0.75rem;
            }

            :focus-visible {
                outline: 3px solid var(--preview-high);
                outline-offset: 2px;
            }

            img {
                display: block;
                max-height: 6rem;
                margin: 1rem auto;
                max-width: 100%;
            }

            input, button, textarea { font: inherit; }

            label, input, button, nav a, a { margin-inline: 0.25rem; }

            a {
                cursor: pointer;
                color: var(--preview-link);

                &:active {
                    pointer-events: none;
                }
            }

            button {
                background-color: var(--preview-accent);
                color: var(--preview-text-inv);
                border: 1px solid var(--preview-accent);
                padding: 0.1em 0.4em 0.2em;
                border-radius: 0.25em;
            }

        `

    const ACCESSIBILITY_IFRAME_THEME_CSS = {
            grey: `
                :root {
                    color-scheme: light;

                    --preview-page-bg: #e9e9e9;
                    --preview-text: #111;
                    --preview-text-inv: #fff;

                    --preview-header-bg: #3f3f3f;
                    --preview-header-text: #fff;

                    --preview-panel-bg: #55555522;

                    --preview-accent: #444444;
                    --preview-high: #7a7a7a;

                    --preview-link: #353535;
                }
            `,
            bw: `
                :root {
                    color-scheme: light;

                    --preview-page-bg: #ffffff;
                    --preview-text: #000000;
                    --preview-text-inv: #fff;

                    --preview-header-bg: #000000;
                    --preview-header-text: #fff;

                    --preview-panel-bg: #00000022;

                    --preview-accent: #000000;
                    --preview-high: #000000;

                    --preview-link: #000000;
                }
            `,
            blue: `
                :root {
                    color-scheme: light;

                    --preview-page-bg: #c2d7e6;
                    --preview-text: #111;
                    --preview-text-inv: #fff;

                    --preview-header-bg: #183b5e;
                    --preview-header-text: #fff;

                    --preview-panel-bg: #183b5e22;

                    --preview-accent: #003d7b;
                    --preview-high: #0169d2;

                    --preview-link: #003d7b;
                }
            `,
            red: `
                :root {
                    color-scheme: light;

                    --preview-page-bg: #e7c6ca;
                    --preview-text: #111;
                    --preview-text-inv: #fff;

                    --preview-header-bg: #3e1017;
                    --preview-header-text: #fff;

                    --preview-panel-bg: #3e101722;

                    --preview-accent: #6c000e;
                    --preview-high: #be2439;

                    --preview-link: #6c000e;
                }
            `,
            lowcontrast: `
                :root {
                    color-scheme: light;

                    --preview-page-bg: #efdbb5;
                    --preview-text: #75adbb;
                    --preview-text-inv: #999;

                    --preview-header-bg: #83c4d8;
                    --preview-header-text: #b69c71;

                    --preview-panel-bg: #b69c7122;

                    --preview-accent: #5b8198;
                    --preview-high: #c1b59f;

                    --preview-link: #588aa6;
                }
            `,
            colourful1: `
                :root {
                    color-scheme: light;

                    --preview-page-bg: #acda9b;
                    --preview-text: #d9627b;
                    --preview-text-inv: #603500;

                    --preview-header-bg: #0a9aca;
                    --preview-header-text: #a43583;

                    --preview-panel-bg: #1488ae22;

                    --preview-accent: #27916c;
                    --preview-high: #f3e84b;

                    --preview-link: #1d8c2c;
                }
            `,
            colourful2: `
                :root {
                    color-scheme: light;

                    --preview-page-bg: #b2b2b2;
                    --preview-text: #009141;
                    --preview-text-inv: #ff6188;

                    --preview-header-bg: #00b667;
                    --preview-header-text: #ff0037;

                    --preview-panel-bg: #00803522;

                    --preview-accent: #00642d;
                    --preview-high: #f3e84b;

                    --preview-link: #c0003a;
                }
            `,
    }

    const ACCESSIBILITY_UI = {
            title: 'Screen Reader Simulation',
            subtitle: 'Approximation only - not a real screen-reader emulator.',
            lowVisionSubtitle: 'How the page might appear with reduced visual acuity.',
            colourBlindSubtitle: 'How the page might appear with a colour vision deficiency.',
            motorImpairmentSubtitle: 'How the page might feel to navigate with limited motor control.',
            htmlTitle: 'HTML Code',
            previewTitle: 'Rendered Preview',
            simulationTitle: 'Simulated View',
            checklistTitle: 'Screen-Reader Checklist',
            readerTitle: 'Screen-Reader Dialogue',
            lowVisionTitle: 'Low Vision Simulation',
            colourBlindTitle: 'Colour Blindness Simulation',
            motorImpairmentTitle: 'Motor Impairment Simulation',
            unsupportedMode: 'Unsupported accessibility mode.',
            missingInput: 'Missing accessibility HTML input.',
            noAnnouncements: 'No key announcements detected.',
            modeControls: {
                lowVision: {
                    blur: 'Blur',
                    tunnelVision: 'Tunnel Vision'
                },
                colourBlind: {
                    filter: 'Colour Blindness',
                    options: {
                        deuteranopia: 'Deuteranopia (green-blind, 3.3%)',
                        protanopia: 'Protanopia (red-blind, 1.3%)',
                        tritanopia: 'Tritanopia (blue-blind, 0.03%)',
                        achromatopsia: 'Achromatopsia (no colour, <0.0001%)'
                    }
                },
                motorImpairment: {
                    targetHighlight: 'Click targets',
                    shakyCursor: 'Shaky Cursor'
                }
            },
            readerLabels: {
                banner: 'Landmark: Banner',
                navigation: 'Landmark: Navigation',
                main: 'Landmark: Main Content',
                heading: 'Heading',
                link: 'Link',
                button: 'Button',
                formControl: 'Form control',
                image: 'Image',
                unlabelledControl: 'unlabelled control',
                missingAlt: 'missing alt text',
                inputDefaults: {
                    submit: 'submit',
                    reset: 'reset',
                    button: 'button',
                    image: 'image submit'
                }
            },
            statuses: {
                pass: 'pass',
                warn: 'warn',
                fail: 'fail'
            },
            contrastTitle: 'Colour Contrast Audit',
            contrastSubtitle: 'Checks text and background colour combinations against WCAG contrast guidelines.',
            contrastResultsTitle: 'Contrast Results',
            contrastLoading: 'Analysing…',
            contrastNoResults: 'No elements found to analyse.',
            contrastBadgeAA: 'AA',
            contrastBadgeAAA: 'AAA',
            contrastBadgePass: 'Pass',
            contrastBadgeFail: 'Fail',
            contrastLargeText: 'large text'
    }

    const ACCESSIBILITY_CONFIG = {
        iframeCss: ACCESSIBILITY_IFRAME_CSS,
        iframeThemeCss: ACCESSIBILITY_IFRAME_THEME_CSS,
        ui: ACCESSIBILITY_UI
    }

    const ACCESSIBILITY_IFRAME_MIN_HEIGHT_REM = 10
    const ACCESSIBILITY_IFRAME_HEIGHT_BUFFER_PX = 6
    const unknownThemeWarnings = new Set()
    function normalizeText(value) {
        return String(value || '').replace(/\s+/g, ' ').trim()
    }
    function parseAttributes(rawAttributes) {
        const attrs = {}
        const pattern = /([a-zA-Z_][\w-]*)\s*=\s*"([^"]*)"/g
        let match

        while ((match = pattern.exec(rawAttributes || '')) !== null) {
            attrs[match[1]] = match[2]
        }

        return attrs
    }

    function parseBooleanAttribute(value, defaultValue = true) {
        if (value == null) return defaultValue
        const normalized = normalizeText(value).toLowerCase()
        if (!normalized) return defaultValue
        if (normalized === 'false' || normalized === '0' || normalized === 'no' || normalized === 'off') {
            return false
        }
        if (normalized === 'true' || normalized === '1' || normalized === 'yes' || normalized === 'on') {
            return true
        }
        return defaultValue
    }

    function parseThemeAttribute(value, defaultTheme = 'blue') {
        const normalized = normalizeText(value).toLowerCase()
        if (!normalized) return defaultTheme

        if (Object.prototype.hasOwnProperty.call(ACCESSIBILITY_CONFIG.iframeThemeCss, normalized)) {
            return normalized
        }

        if (!unknownThemeWarnings.has(normalized)) {
            unknownThemeWarnings.add(normalized)
            console.warn(`[accessibility] Unknown theme "${normalized}". Falling back to "${defaultTheme}".`)
        }

        return defaultTheme
    }
    function createIframeDocument(html, theme = 'blue', extraCss = '') {
        const themeCss = ACCESSIBILITY_CONFIG.iframeThemeCss[theme] || ''
        const allCss = extraCss ? `${ACCESSIBILITY_CONFIG.iframeCss}\n\n${themeCss}\n\n${extraCss}` : `${ACCESSIBILITY_CONFIG.iframeCss}\n\n${themeCss}`
        return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${allCss}</style>
</head>
<body>
${html}
</body>
</html>`
    }

    function getIframeMinHeightPx() {
        const rootFontSize = Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16
        return ACCESSIBILITY_IFRAME_MIN_HEIGHT_REM * rootFontSize
    }

    function fitIframeHeightToContent(iframe) {
        if (!iframe) return

        try {
            const frameDoc = iframe.contentDocument
            if (!frameDoc || !frameDoc.documentElement) return

            const docEl = frameDoc.documentElement
            const body = frameDoc.body
            const contentHeight = Math.max(
                docEl.scrollHeight,
                docEl.offsetHeight,
                docEl.clientHeight,
                body ? body.scrollHeight : 0,
                body ? body.offsetHeight : 0,
                body ? body.clientHeight : 0,
            )

            const minHeight = getIframeMinHeightPx()
            const currentHeight = Number.parseFloat(iframe.style.height) || 0
            let targetHeight = Math.max(contentHeight + ACCESSIBILITY_IFRAME_HEIGHT_BUFFER_PX, minHeight)

            // Guard against ResizeObserver feedback loops where contentHeight tracks
            // the iframe viewport height rather than intrinsic content growth.
            if (currentHeight > 0 && contentHeight <= currentHeight && targetHeight > currentHeight) {
                targetHeight = currentHeight
            }

            if (Math.abs(targetHeight - currentHeight) < 1) {
                return
            }

            iframe.style.height = `${targetHeight}px`
        } catch (error) {
            // Ignore cross-origin/sandbox read failures for defensive safety.
        }
    }

    function enableIframeAutoHeight(iframe) {
        if (!iframe) return

        let resizeRafId = null

        const scheduleFit = () => {
            if (resizeRafId) {
                cancelAnimationFrame(resizeRafId)
            }

            resizeRafId = requestAnimationFrame(() => {
                resizeRafId = null
                fitIframeHeightToContent(iframe)
            })
        }

        const onLoad = () => {
            scheduleFit()

            try {
                const frameDoc = iframe.contentDocument
                const frameWin = iframe.contentWindow
                if (!frameDoc || !frameDoc.documentElement) return

                if (typeof ResizeObserver === 'function') {
                    const observer = new ResizeObserver(scheduleFit)
                    observer.observe(frameDoc.documentElement)
                    if (frameDoc.body) observer.observe(frameDoc.body)
                }

                if (frameWin) {
                    frameWin.addEventListener('resize', scheduleFit)
                }
            } catch (error) {
                // Ignore cross-origin/sandbox read failures for defensive safety.
            }
        }

        iframe.addEventListener('load', onLoad)

        if (iframe.contentDocument && iframe.contentDocument.readyState === 'complete') {
            onLoad()
        }
    }
    function renderHeaderPanel(title, subtitle, isEnabled) {
        if (!isEnabled) return ''
        return window.DocsifyUtils.pluginHeader('access', escapeHtml(title), subtitle ? escapeHtml(subtitle) : '')
    }

    function resolveHeaderStrings(block, defaultTitle, defaultSubtitle) {
        const title = block.customTitle ?? defaultTitle
        const subtitle = block.customSubtitle !== null ? block.customSubtitle : (block.customTitle !== null ? '' : defaultSubtitle)
        return { title, subtitle }
    }

    // Docsify turns the html fence into a code block, so each widget's sample HTML is read from the
    // raw Markdown first, leaving a placeholder tag that holds its id
    function extractBlocks(content, tag) {
        const pattern = new RegExp(`<${tag}([^>]*)>\\s*\`\`\`html\\s*\\n([\\s\\S]*?)\\n\`\`\`\\s*<\\/${tag}>`, 'g')
        const blocks = {}
        let count = 0
        const text = String(content || '').replace(/\r\n/g, '\n').replace(pattern, (match, rawAttributes, rawHtml) => {
            count += 1
            const id = `${tag}-${count}`
            const attrs = parseAttributes(rawAttributes)
            blocks[id] = {
                id,
                attrs,
                header: parseBooleanAttribute(attrs.header, true),
                customTitle: attrs.title ?? null,
                customSubtitle: attrs['sub-title'] ?? attrs.subtitle ?? null,
                theme: parseThemeAttribute(attrs.theme, 'blue'),
                html: rawHtml.trim()
            }
            return `<${tag} data-access-id="${id}"></${tag}>`
        })
        return { text, blocks }
    }

    function renderError(el, message) {
        el.innerHTML = `<div class="access-error">${escapeHtml(message)}</div>`
    }

    // Docsify plugin for one widget tag: hydrate(el, block) builds it, or returns an error message
    function registerWidget(tag, hydrate) {
        let blocks = {}
        window.DocsifyUtils.registerPlugin(function (hook) {
            hook.beforeEach(content => {
                const result = extractBlocks(content, tag)
                blocks = result.blocks
                return result.text
            })
            hook.doneEach(() => {
                window.DocsifyUtils.processBlocks(tag, el => {
                    const block = blocks[el.getAttribute('data-access-id')]
                    if (!block || !block.html) return renderError(el, ACCESSIBILITY_CONFIG.ui.missingInput)
                    const error = hydrate(el, block)
                    if (error) renderError(el, error)
                }, { selector: `.markdown-section ${tag}[data-access-id]` })
            })
        })
    }

    window.AccessCore = {
        ACCESSIBILITY_CONFIG, registerWidget, parseBooleanAttribute, normalizeText, createIframeDocument,
        enableIframeAutoHeight, renderHeaderPanel, resolveHeaderStrings
    }
})()
