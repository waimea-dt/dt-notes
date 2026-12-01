/**
 * access-contrast.js - Colour contrast audit: checks a sample page's text colours against WCAG AA / AAA
 *
 * Usage in markdown:
 *   <access-contrast theme="lowcontrast">
 *   ```html
 *   <main>...</main>
 *   ```
 *   </access-contrast>
 *
 * Attributes: theme, header, title, sub-title (see access-core.js)
 */

;(function () {
    const { escapeHtml } = window.DocsifyUtils
    const { ACCESSIBILITY_CONFIG, registerWidget, normalizeText, createIframeDocument, enableIframeAutoHeight, renderHeaderPanel, resolveHeaderStrings } = window.AccessCore

    const CONTRAST_CHECKS = [
        // [selector, label, isLargeText]
        ['header h1, header h2, .header .big-title', 'Header heading', true],
        ['header a, .header a', 'Header link', false],
        ['nav a, .menu a', 'Navigation link', false],
        ['main h1, .content h1', 'Main heading', true],
        ['main h2, .content h2', 'Main subheading', true],
        ['main h3, main h4, .content h3, .content h4', 'Body heading', false],
        ['main p, .content p', 'Body text', false],
        ['main a, .content a', 'Content link', false],
        ['main li, .content li', 'List item', false],
        ['button', 'Button', false],
        ['label', 'Form label', false],
        ['footer', 'Footer text', false],
    ]

    function lineariseChannel(c) {
        c = c / 255
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    }

    function clampChannel(value) {
        return Math.min(255, Math.max(0, value))
    }

    function clampAlpha(value) {
        return Math.min(1, Math.max(0, value))
    }

    function toRgbString(color) {
        return `rgb(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)})`
    }

    function parseCssColor(color) {
        const normalized = normalizeText(color).toLowerCase()
        if (!normalized || normalized === 'transparent') {
            return { r: 0, g: 0, b: 0, a: 0 }
        }

        const hexMatch = normalized.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
        if (hexMatch) {
            const hex = hexMatch[1]
            if (hex.length === 3) {
                return {
                    r: Number.parseInt(hex[0] + hex[0], 16),
                    g: Number.parseInt(hex[1] + hex[1], 16),
                    b: Number.parseInt(hex[2] + hex[2], 16),
                    a: 1,
                }
            }

            return {
                r: Number.parseInt(hex.slice(0, 2), 16),
                g: Number.parseInt(hex.slice(2, 4), 16),
                b: Number.parseInt(hex.slice(4, 6), 16),
                a: 1,
            }
        }

        const rgbMatch = normalized.match(/^rgba?\(([^)]+)\)$/)
        if (!rgbMatch) return null

        const parts = rgbMatch[1]
            .replace('/', ' ')
            .split(/[\s,]+/)
            .filter(Boolean)

        if (parts.length < 3) return null

        const r = clampChannel(Number.parseFloat(parts[0]))
        const g = clampChannel(Number.parseFloat(parts[1]))
        const b = clampChannel(Number.parseFloat(parts[2]))
        const a = parts.length > 3 ? clampAlpha(Number.parseFloat(parts[3])) : 1

        if ([r, g, b, a].some((value) => Number.isNaN(value))) return null

        return { r, g, b, a }
    }

    function parseRgbColor(color) {
        const parsed = parseCssColor(color)
        if (!parsed) return null
        return [parsed.r, parsed.g, parsed.b]
    }

    function compositeColors(fg, bg) {
        const outA = fg.a + bg.a * (1 - fg.a)
        if (outA <= 0) {
            return { r: 0, g: 0, b: 0, a: 0 }
        }

        return {
            r: ((fg.r * fg.a) + (bg.r * bg.a * (1 - fg.a))) / outA,
            g: ((fg.g * fg.a) + (bg.g * bg.a * (1 - fg.a))) / outA,
            b: ((fg.b * fg.a) + (bg.b * bg.a * (1 - fg.a))) / outA,
            a: outA,
        }
    }

    function getRelativeLuminance(rgb) {
        if (!rgb) return 0
        return 0.2126 * lineariseChannel(rgb[0])
             + 0.7152 * lineariseChannel(rgb[1])
             + 0.0722 * lineariseChannel(rgb[2])
    }

    function getWcagContrastRatio(color1, color2) {
        const rgb1 = Array.isArray(color1) ? color1 : parseRgbColor(color1)
        const rgb2 = Array.isArray(color2) ? color2 : parseRgbColor(color2)
        if (!rgb1 || !rgb2) return 1

        const l1 = getRelativeLuminance(rgb1)
        const l2 = getRelativeLuminance(rgb2)
        const lighter = Math.max(l1, l2)
        const darker = Math.min(l1, l2)
        return (lighter + 0.05) / (darker + 0.05)
    }

    function getEffectiveBg(el, frameWin) {
        const layers = []
        let current = el

        while (current) {
            const bg = parseCssColor(frameWin.getComputedStyle(current).backgroundColor)
            if (bg && bg.a > 0) {
                layers.push(bg)
            }

            if (current === frameWin.document.documentElement) break
            current = current.parentElement
        }

        let composited = { r: 255, g: 255, b: 255, a: 1 }
        for (let index = layers.length - 1; index >= 0; index -= 1) {
            composited = compositeColors(layers[index], composited)
        }

        return toRgbString(composited)
    }
    function evaluateContrastResult(ratio, isLargeText) {
        const aaThreshold = isLargeText ? 3 : 4.5
        const aaaThreshold = isLargeText ? 4.5 : 7
        const passesAA = ratio >= aaThreshold
        const passesAAA = ratio >= aaaThreshold
        const status = passesAAA
            ? ACCESSIBILITY_CONFIG.ui.statuses.pass
            : (passesAA ? ACCESSIBILITY_CONFIG.ui.statuses.warn : ACCESSIBILITY_CONFIG.ui.statuses.fail)

        return {
            passesAA,
            passesAAA,
            status,
        }
    }
    function analyseContrast(iframe) {
        const frameDoc = iframe.contentDocument
        const frameWin = iframe.contentWindow
        if (!frameDoc || !frameWin) return []

        const results = []
        const domOrder = new Map()
        Array.from(frameDoc.querySelectorAll('*')).forEach((node, index) => {
            domOrder.set(node, index)
        })

        for (const [selector, label, isLargeText] of CONTRAST_CHECKS) {
            let elements
            try {
                elements = Array.from(frameDoc.querySelectorAll(selector))
            } catch (e) {
                continue
            }
            if (!elements.length) continue

            let worstResult = null

            elements.forEach((el) => {
                const style = frameWin.getComputedStyle(el)
                const fg = style.color
                const bg = getEffectiveBg(el, frameWin)
                const ratio = getWcagContrastRatio(fg, bg)
                if (!Number.isFinite(ratio)) return

                const contrastEvaluation = evaluateContrastResult(ratio, isLargeText)
                const item = {
                    label,
                    fg,
                    bg,
                    ratio,
                    domIndex: domOrder.get(el) ?? Number.MAX_SAFE_INTEGER,
                    isLargeText,
                    ...contrastEvaluation,
                }

                if (!worstResult || item.ratio < worstResult.ratio) {
                    worstResult = item
                }
            })

            if (worstResult) {
                results.push(worstResult)
            }
        }

        return results.sort((a, b) => {
            if (a.domIndex !== b.domIndex) return a.domIndex - b.domIndex
            return a.ratio - b.ratio
        })
    }

    function renderContrastItems(results) {
        if (!results.length) {
            return `<li class="access-contrast-empty">${escapeHtml(ACCESSIBILITY_CONFIG.ui.contrastNoResults)}</li>`
        }

        return results.map((item) => {
            const ratio = item.ratio.toFixed(1)
            const aaBadgeClass = item.passesAA ? 'pass' : 'fail'
            const aaaBadgeClass = item.passesAAA ? 'pass' : 'fail'
            const aaLabel = `${ACCESSIBILITY_CONFIG.ui.contrastBadgeAA}: ${item.passesAA ? ACCESSIBILITY_CONFIG.ui.contrastBadgePass : ACCESSIBILITY_CONFIG.ui.contrastBadgeFail}`
            const aaaLabel = `${ACCESSIBILITY_CONFIG.ui.contrastBadgeAAA}: ${item.passesAAA ? ACCESSIBILITY_CONFIG.ui.contrastBadgePass : ACCESSIBILITY_CONFIG.ui.contrastBadgeFail}`
            return `
                <li class="access-contrast-item" data-status="${item.status}">
                    <span class="access-contrast-swatches" aria-hidden="true">
                        <span class="access-contrast-swatch" style="background:${escapeHtml(item.fg)}"></span>
                        <span class="access-contrast-swatch" style="background:${escapeHtml(item.bg)}"></span>
                    </span>
                    <span class="access-contrast-label">
                        ${escapeHtml(item.label)}
                        ${item.isLargeText ? `<span class="access-contrast-note">${escapeHtml(ACCESSIBILITY_CONFIG.ui.contrastLargeText)}</span>` : ''}
                    </span>
                    <span class="access-contrast-stats">
                        <span class="access-contrast-ratio">${escapeHtml(ratio)}:1</span>
                        <span class="access-contrast-badge access-contrast-badge--${aaBadgeClass}">${escapeHtml(aaLabel)}</span>
                        <span class="access-contrast-badge access-contrast-badge--${aaaBadgeClass}">${escapeHtml(aaaLabel)}</span>
                    </span>
                </li>
            `
        }).join('')
    }

    function hydrateContrastWidget(el, block) {
        const headerEnabled = block.header !== false
        const theme = block.theme || 'blue'
        const srcdoc = createIframeDocument(block.html, theme)
        const { title, subtitle } = resolveHeaderStrings(block, ACCESSIBILITY_CONFIG.ui.contrastTitle, ACCESSIBILITY_CONFIG.ui.contrastSubtitle)
        const headerPanel = renderHeaderPanel(title, subtitle, headerEnabled)

        el.innerHTML = `
            <div class="plugin-wrapper access-wrapper access-wrapper--contrast">
${headerPanel}

                <div class="access-layout access-layout--contrast">
                    <section class="access-panel access-preview-panel">
                        <p class="access-panel-title">${ACCESSIBILITY_CONFIG.ui.previewTitle}</p>
                        <iframe class="access-preview" sandbox="allow-same-origin" srcdoc="${escapeHtml(srcdoc)}" title="Contrast audit preview"></iframe>
                    </section>

                    <section class="access-panel access-contrast-panel">
                        <p class="access-panel-title">${ACCESSIBILITY_CONFIG.ui.contrastResultsTitle}</p>
                        <ul class="access-contrast-list" role="list">
                            <li class="access-contrast-loading">${escapeHtml(ACCESSIBILITY_CONFIG.ui.contrastLoading)}</li>
                        </ul>
                    </section>
                </div>
            </div>
        `

        const iframe = el.querySelector('.access-preview')
        const list = el.querySelector('.access-contrast-list')

        enableIframeAutoHeight(iframe)

        iframe.addEventListener('load', () => {
            const results = analyseContrast(iframe)
            list.innerHTML = renderContrastItems(results)
        })
    }

    registerWidget('access-contrast', hydrateContrastWidget)
})()
