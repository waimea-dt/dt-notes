/**
 * access-reader.js - Screen-reader simulation: what a screen reader announces for a sample page
 *
 * Usage in markdown:
 *   <access-reader>
 *   ```html
 *   <header>...</header>
 *   <main>...</main>
 *   ```
 *   </access-reader>
 *
 * Attributes:
 *   - audit: true | false (default true): checklist and reading-order panels
 *   - theme, header, title, sub-title: see access-core.js
 */

;(function () {
    const { escapeHtml } = window.DocsifyUtils
    const { registerWidget, parseBooleanAttribute, normalizeText, createIframeDocument, enableIframeAutoHeight, renderHeaderPanel, resolveHeaderStrings } = window.AccessCore

    const ACCESSIBILITY_CHECKLIST = [
            {
                id: 'main',
                label: 'Main content',
                wcagRef: 'WCAG 1.3.1',
                wcagTooltip: 'Info and relationships should be programmatically determinable. Main content should be identifiable with semantic structure such as <main> or role="main".'
            },
            {
                id: 'h1',
                label: 'Top Heading',
                wcagRef: 'WCAG 1.3.1',
                wcagTooltip: 'Use clear heading structure so users can understand page purpose and navigate quickly. A single clear top heading helps orientation.'
            },
            {
                id: 'nav',
                label: 'Nav',
                wcagRef: 'WCAG 1.3.1',
                wcagTooltip: 'Navigation regions should be identifiable with semantic structure such as <nav> or role="navigation".'
            },
            {
                id: 'headingLevels',
                label: 'Heading Levels',
                wcagRef: 'WCAG 1.3.1',
                wcagTooltip: 'Heading levels should reflect document structure. Large level jumps can make navigation confusing for assistive technology users.'
            },
            {
                id: 'landmarkAmbiguity',
                label: 'No Duplicate / Ambiguous Landmarks',
                wcagRef: 'WCAG 4.1.2',
                wcagTooltip: 'Landmarks should be named clearly when multiple similar regions exist, so users can distinguish regions in assistive technology landmark lists.'
            },
            {
                id: 'readingOrder',
                label: 'Reading Order',
                wcagRef: 'WCAG 1.3.2',
                wcagTooltip: 'Meaningful sequence should be preserved in DOM order so assistive technology announces content in a sensible order.'
            },
            {
                id: 'linkText',
                label: 'Link Text',
                wcagRef: 'WCAG 2.4.4',
                wcagTooltip: 'Link purpose should be clear from link text or context. Avoid vague labels like "click here" or "more".'
            },
            {
                id: 'buttonNames',
                label: 'Button Names',
                wcagRef: 'WCAG 4.1.2',
                wcagTooltip: 'User interface components need clear accessible names so assistive technology can announce their purpose.'
            },
            {
                id: 'formLabels',
                label: 'Form Labels',
                wcagRef: 'WCAG 3.3.2',
                wcagTooltip: 'Form controls should have labels or instructions that are programmatically associated and announced by assistive technology.'
            },
            {
                id: 'imageAlt',
                label: 'Image Alt Text',
                wcagRef: 'WCAG 1.1.1',
                wcagTooltip: 'Non-text content needs a text alternative, unless decorative where empty alt text is appropriate.'
            }
    ]

    const ACCESSIBILITY_CHECKLIST_TEXT = {
            main: {
                pass: 'Main content landmark detected.',
                fail: 'No <main> or role="main" detected.'
            },
            h1: {
                pass: 'Detected top heading: "{heading}".',
                warnFirstNotH1: 'First heading is <h{level}>. Top heading should be <h1>.',
                warnMultiple: 'Found {count} top headings. Just use one clear <h1> heading.',
                fail: 'No top heading (<h1>) detected.'
            },
            nav: {
                pass: 'Navigation landmark detected.',
                fail: 'No <nav> or role="navigation" detected.'
            },
            headingLevels: {
                warnNone: 'No headings found to assess level structure.',
                warnSkip: 'Heading levels jump by 2 or more (for example h1 to h3).',
                pass: 'Heading levels follow a sensible structure.'
            },
            landmarkAmbiguity: {
                issueUnnamed: '{type}: multiple regions are unnamed',
                issueRepeated: '{type}: repeated label "{name}"',
                pass: 'No duplicate or ambiguous landmark naming detected.'
            },
            readingOrder: {
                issueNavAfterMain: 'Navigation appears after main content in the page order',
                issueInteractiveBeforeHeading: 'Navigation announced before the first heading',
                pass: 'Reading order appears sensible for assistive technology.'
            },
            linkText: {
                failMissingVisible: '{count} link(s) missing visible text.',
                warnVague: '{count} link(s) use vague text like "click here".',
                pass: 'Link text looks descriptive.',
                warnNone: 'No links found to assess.'
            },
            buttonNames: {
                failMissingName: '{count} button(s) missing an accessible name.',
                pass: 'All buttons appear to have accessible names.',
                warnNone: 'No buttons found to assess.'
            },
            formLabels: {
                failMissingLabel: '{count} form control(s) missing labels.',
                pass: 'All form controls appear labelled.',
                warnNone: 'No form controls found to assess.'
            },
            imageAlt: {
                failMissingAlt: '{count} image(s) missing alt text.',
                pass: 'Image alt text is present.',
                warnNone: 'No images found to assess.'
            }
    }

    const ACCESSIBILITY_TTS = {
        rate: 2,           // 0.1 to 10, default 1
        pitch: 0.7,          // 0 to 2, default 1
        volume: 1          // 0 to 1, default 1
    }

    const ACCESSIBILITY_CONFIG = {
        ...window.AccessCore.ACCESSIBILITY_CONFIG,
        checklist: ACCESSIBILITY_CHECKLIST,
        checklistText: ACCESSIBILITY_CHECKLIST_TEXT,
        tts: ACCESSIBILITY_TTS
    }

    const VAGUE_LINK_TEXT = new Set(['click here', 'here', 'read more', 'more', 'link'])
    function formatTemplate(template, values = {}) {
        return String(template || '').replace(/\{(\w+)\}/g, (match, key) => {
            return Object.prototype.hasOwnProperty.call(values, key)
                ? String(values[key])
                : match
        })
    }
    function findLabelByFor(root, id) {
        if (!id) return null
        const labels = Array.from(root.querySelectorAll('label[for]'))
        return labels.find((label) => label.getAttribute('for') === id) || null
    }

    function getInputLabel(root, inputEl, options = {}) {
        const includePlaceholder = options.includePlaceholder === true

        if (!inputEl) return ''

        const ariaLabel = normalizeText(inputEl.getAttribute('aria-label') || '')
        if (ariaLabel) return ariaLabel

        const labelledBy = normalizeText(inputEl.getAttribute('aria-labelledby') || '')
        if (labelledBy) {
            const ids = labelledBy.split(/\s+/)
            const documentRoot = root.ownerDocument || document
            const labelText = ids
                .map((id) => documentRoot.getElementById(id))
                .filter(Boolean)
                .map((el) => normalizeText(el.textContent))
                .filter(Boolean)
                .join(' ')
            if (labelText) return labelText
        }

        const id = inputEl.getAttribute('id')
        if (id) {
            const explicitLabel = findLabelByFor(root, id)
            if (explicitLabel) {
                const explicitText = normalizeText(explicitLabel.textContent)
                if (explicitText) return explicitText
            }
        }

        const wrappedLabel = inputEl.closest('label')
        if (wrappedLabel) {
            const wrappedText = normalizeText(wrappedLabel.textContent)
            if (wrappedText) return wrappedText
        }

        if (includePlaceholder) {
            return normalizeText(inputEl.getAttribute('placeholder') || '')
        }

        return ''
    }

    function requiresFormLabel(controlEl) {
        if (!controlEl) return false

        const tag = controlEl.tagName.toLowerCase()
        if (tag === 'textarea' || tag === 'select') return true
        if (tag !== 'input') return false

        const inputType = normalizeText(controlEl.getAttribute('type') || 'text').toLowerCase()
        const excludedTypes = new Set(['hidden', 'submit', 'reset', 'button', 'image'])
        return !excludedTypes.has(inputType)
    }

    function getFormControlName(root, controlEl) {
        if (!controlEl) return ''

        const tag = controlEl.tagName.toLowerCase()
        if (tag === 'textarea' || tag === 'select') {
            return getInputLabel(root, controlEl, { includePlaceholder: true })
        }

        if (tag !== 'input') {
            return getInputLabel(root, controlEl, { includePlaceholder: true })
        }

        const inputType = normalizeText(controlEl.getAttribute('type') || 'text').toLowerCase()
        if (inputType === 'submit' || inputType === 'reset' || inputType === 'button' || inputType === 'image') {
            const explicitName = getInputLabel(root, controlEl, { includePlaceholder: true })
            if (explicitName) return explicitName

            const valueText = normalizeText(controlEl.getAttribute('value') || '')
            if (valueText) return valueText

            return ACCESSIBILITY_CONFIG.ui.readerLabels.inputDefaults[inputType] || ACCESSIBILITY_CONFIG.ui.readerLabels.unlabelledControl
        }

        return getInputLabel(root, controlEl, { includePlaceholder: true })
    }

    function analyseScreenReader(html) {
        const parser = new DOMParser()
        const doc = parser.parseFromString(`<!doctype html><html><body>${html}</body></html>`, 'text/html')
        const root = doc.body

        const nav = root.querySelector('nav, [role="navigation"]')
        const main = root.querySelector('main, [role="main"]')
        const h1List = Array.from(root.querySelectorAll('h1'))
        const h1 = h1List[0] || null

        const links = Array.from(root.querySelectorAll('a[href]'))
        const images = Array.from(root.querySelectorAll('img'))
        const inputs = Array.from(root.querySelectorAll('input, textarea, select'))
        const labelledControls = inputs.filter((inputEl) => requiresFormLabel(inputEl))
        const buttons = Array.from(root.querySelectorAll('button, input[type="button"], input[type="submit"], input[type="reset"]'))

        const emptyLinkText = links.filter((link) => !normalizeText(link.textContent))
        const vagueLinks = links.filter((link) => {
            const text = normalizeText(link.textContent).toLowerCase()
            if (!text) return false
            return VAGUE_LINK_TEXT.has(text)
        })
        const missingAlt = images.filter((img) => !normalizeText(img.getAttribute('alt') || ''))
        const missingInputLabels = labelledControls.filter((inputEl) => !normalizeText(getInputLabel(root, inputEl)))
        const unnamedButtons = buttons.filter((button) => {
            const text = normalizeText(button.textContent)
            const ariaLabel = normalizeText(button.getAttribute('aria-label') || '')
            const valueAttr = normalizeText(button.getAttribute('value') || '')
            return !text && !ariaLabel && !valueAttr
        })

        const headingElements = Array.from(root.querySelectorAll('h1, h2, h3, h4, h5, h6'))
        const headingOrder = headingElements
            .map((el) => Number(el.tagName.replace('H', '')))
        const firstHeadingLevel = headingOrder.length ? headingOrder[0] : null
        const firstHeadingIsH1 = firstHeadingLevel === 1
        let hasHeadingSkip = false
        for (let index = 1; index < headingOrder.length; index += 1) {
            if (Math.abs(headingOrder[index] - headingOrder[index - 1]) > 1) {
                hasHeadingSkip = true
                break
            }
        }

        const landmarks = Array.from(root.querySelectorAll('header, nav, main, footer, aside, [role="banner"], [role="navigation"], [role="main"], [role="contentinfo"], [role="complementary"]'))
            .map((el) => {
                const tag = el.tagName.toLowerCase()
                const role = normalizeText(el.getAttribute('role') || '')
                const type = role || tag
                const ariaLabel = normalizeText(el.getAttribute('aria-label') || '')
                const labelledBy = normalizeText(el.getAttribute('aria-labelledby') || '')
                let labelText = ariaLabel

                if (!labelText && labelledBy) {
                    const ids = labelledBy.split(/\s+/)
                    const documentRoot = root.ownerDocument || document
                    labelText = ids
                        .map((id) => documentRoot.getElementById(id))
                        .filter(Boolean)
                        .map((elRef) => normalizeText(elRef.textContent))
                        .filter(Boolean)
                        .join(' ')
                }

                return {
                    type,
                    label: labelText,
                }
            })

        const landmarkIssues = []
        const landmarksByType = landmarks.reduce((acc, landmark) => {
            if (!acc[landmark.type]) acc[landmark.type] = []
            acc[landmark.type].push(landmark)
            return acc
        }, {})

        Object.keys(landmarksByType).forEach((type) => {
            const entries = landmarksByType[type]
            if (entries.length <= 1) return

            const unnamedCount = entries.filter((entry) => !entry.label).length
            if (unnamedCount > 1) {
                landmarkIssues.push(formatTemplate(
                    ACCESSIBILITY_CONFIG.checklistText.landmarkAmbiguity.issueUnnamed,
                    { type }
                ))
            }

            const namedCount = {}
            entries.forEach((entry) => {
                if (!entry.label) return
                namedCount[entry.label] = (namedCount[entry.label] || 0) + 1
            })
            Object.keys(namedCount).forEach((name) => {
                if (namedCount[name] > 1) {
                    landmarkIssues.push(formatTemplate(
                        ACCESSIBILITY_CONFIG.checklistText.landmarkAmbiguity.issueRepeated,
                        { type, name }
                    ))
                }
            })
        })

        const readingOrderIssues = []
        const firstMainIndex = Array.from(root.querySelectorAll('*')).findIndex((el) => el === main)
        const firstNavIndex = Array.from(root.querySelectorAll('*')).findIndex((el) => el === nav)
        if (firstMainIndex >= 0 && firstNavIndex >= 0 && firstNavIndex > firstMainIndex) {
            readingOrderIssues.push(ACCESSIBILITY_CONFIG.checklistText.readingOrder.issueNavAfterMain)
        }

        const firstHeadingElement = root.querySelector('h1, h2, h3, h4, h5, h6')
        const firstInteractiveElement = root.querySelector('a[href], button, input, select, textarea')
        if (firstHeadingElement && firstInteractiveElement) {
            const allElements = Array.from(root.querySelectorAll('*'))
            const headingIndex = allElements.findIndex((el) => el === firstHeadingElement)
            const interactiveIndex = allElements.findIndex((el) => el === firstInteractiveElement)
            if (interactiveIndex >= 0 && headingIndex >= 0 && interactiveIndex < headingIndex) {
                readingOrderIssues.push(ACCESSIBILITY_CONFIG.checklistText.readingOrder.issueInteractiveBeforeHeading)
            }
        }

        const checks = {
            main: {
                status: main ? ACCESSIBILITY_CONFIG.ui.statuses.pass : ACCESSIBILITY_CONFIG.ui.statuses.fail,
                detail: main
                    ? ACCESSIBILITY_CONFIG.checklistText.main.pass
                    : ACCESSIBILITY_CONFIG.checklistText.main.fail
            },
            h1: {
                status: h1List.length === 0
                    ? ACCESSIBILITY_CONFIG.ui.statuses.fail
                    : (!firstHeadingIsH1 || h1List.length > 1
                        ? ACCESSIBILITY_CONFIG.ui.statuses.warn
                        : ACCESSIBILITY_CONFIG.ui.statuses.pass),
                detail: h1List.length === 0
                    ? ACCESSIBILITY_CONFIG.checklistText.h1.fail
                    : (!firstHeadingIsH1
                        ? formatTemplate(ACCESSIBILITY_CONFIG.checklistText.h1.warnFirstNotH1, {
                            level: firstHeadingLevel
                        })
                        : (h1List.length > 1
                            ? formatTemplate(ACCESSIBILITY_CONFIG.checklistText.h1.warnMultiple, {
                                count: h1List.length
                            })
                            : formatTemplate(ACCESSIBILITY_CONFIG.checklistText.h1.pass, {
                                heading: normalizeText(h1List[0].textContent)
                            })))
            },
            nav: {
                status: nav ? ACCESSIBILITY_CONFIG.ui.statuses.pass : ACCESSIBILITY_CONFIG.ui.statuses.fail,
                detail: nav
                    ? ACCESSIBILITY_CONFIG.checklistText.nav.pass
                    : ACCESSIBILITY_CONFIG.checklistText.nav.fail
            },
            headingLevels: {
                status: headingOrder.length === 0
                    ? ACCESSIBILITY_CONFIG.ui.statuses.warn
                    : (hasHeadingSkip ? ACCESSIBILITY_CONFIG.ui.statuses.warn : ACCESSIBILITY_CONFIG.ui.statuses.pass),
                detail: headingOrder.length === 0
                    ? ACCESSIBILITY_CONFIG.checklistText.headingLevels.warnNone
                    : (hasHeadingSkip
                        ? ACCESSIBILITY_CONFIG.checklistText.headingLevels.warnSkip
                        : ACCESSIBILITY_CONFIG.checklistText.headingLevels.pass)
            },
            landmarkAmbiguity: {
                status: landmarkIssues.length ? ACCESSIBILITY_CONFIG.ui.statuses.warn : ACCESSIBILITY_CONFIG.ui.statuses.pass,
                detail: landmarkIssues.length
                    ? landmarkIssues.join('; ')
                    : ACCESSIBILITY_CONFIG.checklistText.landmarkAmbiguity.pass
            },
            readingOrder: {
                status: readingOrderIssues.length
                    ? ACCESSIBILITY_CONFIG.ui.statuses.warn
                    : ACCESSIBILITY_CONFIG.ui.statuses.pass,
                detail: readingOrderIssues.length
                    ? readingOrderIssues.join('; ')
                    : ACCESSIBILITY_CONFIG.checklistText.readingOrder.pass
            },
            linkText: {
                status: emptyLinkText.length
                    ? ACCESSIBILITY_CONFIG.ui.statuses.fail
                    : (vagueLinks.length
                        ? ACCESSIBILITY_CONFIG.ui.statuses.warn
                        : (links.length ? ACCESSIBILITY_CONFIG.ui.statuses.pass : ACCESSIBILITY_CONFIG.ui.statuses.warn)),
                detail: emptyLinkText.length
                    ? formatTemplate(ACCESSIBILITY_CONFIG.checklistText.linkText.failMissingVisible, {
                        count: emptyLinkText.length
                    })
                    : (vagueLinks.length
                        ? formatTemplate(ACCESSIBILITY_CONFIG.checklistText.linkText.warnVague, {
                            count: vagueLinks.length
                        })
                        : (links.length
                            ? ACCESSIBILITY_CONFIG.checklistText.linkText.pass
                            : ACCESSIBILITY_CONFIG.checklistText.linkText.warnNone))
            },
            buttonNames: {
                status: unnamedButtons.length
                    ? ACCESSIBILITY_CONFIG.ui.statuses.fail
                    : (buttons.length ? ACCESSIBILITY_CONFIG.ui.statuses.pass : ACCESSIBILITY_CONFIG.ui.statuses.warn),
                detail: unnamedButtons.length
                    ? formatTemplate(ACCESSIBILITY_CONFIG.checklistText.buttonNames.failMissingName, {
                        count: unnamedButtons.length
                    })
                    : (buttons.length
                        ? ACCESSIBILITY_CONFIG.checklistText.buttonNames.pass
                        : ACCESSIBILITY_CONFIG.checklistText.buttonNames.warnNone)
            },
            formLabels: {
                status: missingInputLabels.length
                    ? ACCESSIBILITY_CONFIG.ui.statuses.fail
                    : (labelledControls.length ? ACCESSIBILITY_CONFIG.ui.statuses.pass : ACCESSIBILITY_CONFIG.ui.statuses.warn),
                detail: missingInputLabels.length
                    ? formatTemplate(ACCESSIBILITY_CONFIG.checklistText.formLabels.failMissingLabel, {
                        count: missingInputLabels.length
                    })
                    : (labelledControls.length
                        ? ACCESSIBILITY_CONFIG.checklistText.formLabels.pass
                        : ACCESSIBILITY_CONFIG.checklistText.formLabels.warnNone)
            },
            imageAlt: {
                status: missingAlt.length
                    ? ACCESSIBILITY_CONFIG.ui.statuses.fail
                    : (images.length ? ACCESSIBILITY_CONFIG.ui.statuses.pass : ACCESSIBILITY_CONFIG.ui.statuses.warn),
                detail: missingAlt.length
                    ? formatTemplate(ACCESSIBILITY_CONFIG.checklistText.imageAlt.failMissingAlt, {
                        count: missingAlt.length
                    })
                    : (images.length
                        ? ACCESSIBILITY_CONFIG.checklistText.imageAlt.pass
                        : ACCESSIBILITY_CONFIG.checklistText.imageAlt.warnNone)
            }
        }

        const checklist = ACCESSIBILITY_CONFIG.checklist.map((item) => ({
            label: item.label,
            wcagRef: item.wcagRef,
            wcagTooltip: item.wcagTooltip,
            status: checks[item.id].status,
            detail: checks[item.id].detail,
        }))

        const announcements = []
        const walker = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT)
        let current = walker.currentNode

        while (current) {
            const el = current
            const name = el.tagName.toLowerCase()
            const role = normalizeText(el.getAttribute('role') || '')
            const text = normalizeText(el.textContent)

            if (name === 'header' || role === 'banner') {
                announcements.push(ACCESSIBILITY_CONFIG.ui.readerLabels.banner)
            } else if (name === 'nav' || role === 'navigation') {
                announcements.push(ACCESSIBILITY_CONFIG.ui.readerLabels.navigation)
            } else if (name === 'main' || role === 'main') {
                announcements.push(ACCESSIBILITY_CONFIG.ui.readerLabels.main)
            } else if (/^h[1-6]$/.test(name) && text) {
                announcements.push(`${ACCESSIBILITY_CONFIG.ui.readerLabels.heading} ${name.slice(1)}: ${text}`)
            } else if (name === 'a' && text) {
                announcements.push(`${ACCESSIBILITY_CONFIG.ui.readerLabels.link}: ${text}`)
            } else if (name === 'button') {
                const buttonText = text || normalizeText(el.getAttribute('aria-label') || '')
                if (buttonText) announcements.push(`${ACCESSIBILITY_CONFIG.ui.readerLabels.button}: ${buttonText}`)
            } else if ((name === 'input' || name === 'textarea' || name === 'select')) {
                const label = getFormControlName(root, el)
                const type = normalizeText(el.getAttribute('type') || name)
                announcements.push(`${ACCESSIBILITY_CONFIG.ui.readerLabels.formControl} (${type}): ${label || ACCESSIBILITY_CONFIG.ui.readerLabels.unlabelledControl}`)
            } else if (name === 'img') {
                const alt = normalizeText(el.getAttribute('alt') || '')
                announcements.push(`${ACCESSIBILITY_CONFIG.ui.readerLabels.image}: ${alt || ACCESSIBILITY_CONFIG.ui.readerLabels.missingAlt}`)
            }

            current = walker.nextNode()
        }

        return {
            checklist,
            announcements,
            siteName: h1 ? normalizeText(h1.textContent) : ''
        }
    }
    function renderChecklistItems(checklist) {
        const getChecklistIcon = (status) => {
            if (status === ACCESSIBILITY_CONFIG.ui.statuses.pass) {
                return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/><path d="M7 10v12"/></svg>'
            }

            if (status === ACCESSIBILITY_CONFIG.ui.statuses.warn) {
                return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>'
            }

            return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>'
        }

        return checklist.map((item) => `
            <li class="access-checklist-item" data-status="${item.status}">
                <span class="access-checklist-icon" aria-hidden="true">${getChecklistIcon(item.status)}</span>
                <div class="access-checklist-content">
                    <p class="access-checklist-title">
                        <span>${escapeHtml(item.label)}</span>
                        <span class="access-checklist-wcag" title="${escapeHtml(item.wcagTooltip)}">${escapeHtml(item.wcagRef)}</span>
                    </p>
                    <p class="access-checklist-detail">${escapeHtml(item.detail)}</p>
                </div>
            </li>
        `).join('')
    }

    function renderAnnouncementItems(announcements) {
        if (!announcements.length) {
            return `<li class="access-order-item">${escapeHtml(ACCESSIBILITY_CONFIG.ui.noAnnouncements)}</li>`
        }

        return announcements.map((line, index) => `
            <li class="access-order-item" data-announcement-index="${index}">${escapeHtml(line)}</li>
        `).join('')
    }

    function renderSourcePanel(html) {
        return `
            <section class="access-panel access-html-panel">
                <p class="access-panel-title">${ACCESSIBILITY_CONFIG.ui.htmlTitle}</p>
                <pre class="access-code-block"><code class="language-html">${escapeHtml(html)}</code></pre>
            </section>
        `
    }

    function renderPrimaryPreviewPanel(srcdoc) {
        return `
            <section class="access-panel access-preview-panel">
                <p class="access-panel-title">${ACCESSIBILITY_CONFIG.ui.previewTitle}</p>
                <iframe class="access-preview" sandbox="allow-same-origin" srcdoc="${escapeHtml(srcdoc)}" title="Accessibility preview"></iframe>
            </section>
        `
    }
    function hydrateScreenReaderWidget(el, block) {
        const auditEnabled = block.audit !== false
        const headerEnabled = block.header !== false
        const theme = block.theme || 'blue'
        const analysis = auditEnabled
            ? analyseScreenReader(block.html)
            : { checklist: [], announcements: [] }
        const srcdoc = createIframeDocument(block.html, theme)
        const { title, subtitle } = resolveHeaderStrings(block, ACCESSIBILITY_CONFIG.ui.title, ACCESSIBILITY_CONFIG.ui.subtitle)
        const headerPanel = renderHeaderPanel(title, subtitle, headerEnabled)
        const layoutClass = auditEnabled
            ? 'access-layout access-layout--screen-reader'
            : 'access-layout access-layout--screen-reader access-layout--screen-reader-no-audit'
        const auditPanels = auditEnabled
            ? `
                    <section class="access-panel access-checklist-panel">
                        <p class="access-panel-title">${ACCESSIBILITY_CONFIG.ui.checklistTitle}</p>
                        <ul class="access-checklist" role="list">
                            ${renderChecklistItems(analysis.checklist)}
                        </ul>
                    </section>

                    <section class="access-panel access-order-panel">
                        <p class="access-panel-title">${ACCESSIBILITY_CONFIG.ui.readerTitle}</p>
                        <ol class="access-order" role="list">
                            ${renderAnnouncementItems(analysis.announcements)}
                        </ol>
                        <button class="access-order-speak-btn btn-bordered btn-speak" data-announcements="${escapeHtml(JSON.stringify(analysis.announcements))}" title="Speak all items" aria-label="Speak all announcements">Speak</button>
                    </section>
            `
            : ''

        el.innerHTML = `
            <div class="plugin-wrapper access-wrapper access-screen-reader">
${headerPanel}

                <div class="${layoutClass}">
                    ${renderSourcePanel(block.html)}
                    ${renderPrimaryPreviewPanel(srcdoc)}
${auditPanels}
                </div>
            </div>
        `

        if (window.Prism) {
            const codeEl = el.querySelector('.access-code-block code')
            if (codeEl) window.Prism.highlightElement(codeEl)
        }

        const previewIframe = el.querySelector('.access-preview')
        enableIframeAutoHeight(previewIframe)

        el.addEventListener('click', (event) => {
            if (event.target.classList.contains('access-order-speak-btn')) {
                const button = event.target
                const announcementsJson = button.getAttribute('data-announcements')
                if (announcementsJson && window.speechSynthesis) {
                    try {
                        const items = Array.from(el.querySelectorAll('.access-order-item[data-announcement-index]'))
                        const clearHighlight = () => {
                            items.forEach((item) => item.classList.remove('is-speaking'))
                        }

                        if (button.dataset.ttsState === 'playing') {
                            button.dataset.ttsState = 'idle'
                            window.speechSynthesis.cancel()
                            clearHighlight()
                            button.textContent = 'Speak'
                        } else {
                            const announcements = JSON.parse(announcementsJson)
                            if (!announcements.length) {
                                return
                            }

                            button.dataset.ttsState = 'playing'
                            window.speechSynthesis.cancel()
                            button.textContent = 'Stop'
                            clearHighlight()

                            const separator = '. '
                            const lineStartOffsets = []
                            let offset = 0
                            announcements.forEach((line) => {
                                lineStartOffsets.push(offset)
                                offset += line.length + separator.length
                            })

                            const fullText = announcements.join(separator)
                            const utterance = new SpeechSynthesisUtterance(fullText)
                            utterance.rate = ACCESSIBILITY_CONFIG.tts.rate
                            utterance.pitch = ACCESSIBILITY_CONFIG.tts.pitch
                            utterance.volume = ACCESSIBILITY_CONFIG.tts.volume

                            let lastIndex = -1
                            const setActiveLine = (index) => {
                                if (index === lastIndex || index < 0 || index >= items.length) {
                                    return
                                }
                                clearHighlight()
                                items[index].classList.add('is-speaking')
                                lastIndex = index
                            }

                            utterance.onstart = () => {
                                if (button.dataset.ttsState !== 'playing') return
                                setActiveLine(0)
                            }

                            utterance.onboundary = (boundaryEvent) => {
                                if (button.dataset.ttsState !== 'playing') return
                                if (typeof boundaryEvent.charIndex !== 'number') return

                                let activeIndex = 0
                                while (
                                    activeIndex + 1 < lineStartOffsets.length
                                    && boundaryEvent.charIndex >= lineStartOffsets[activeIndex + 1]
                                ) {
                                    activeIndex += 1
                                }

                                setActiveLine(activeIndex)
                            }

                            utterance.onend = () => {
                                if (button.dataset.ttsState !== 'playing') {
                                    return
                                }
                                button.dataset.ttsState = 'idle'
                                clearHighlight()
                                button.textContent = 'Speak'
                            }

                            utterance.onerror = () => {
                                button.dataset.ttsState = 'idle'
                                window.speechSynthesis.cancel()
                                clearHighlight()
                                button.textContent = 'Speak'
                            }

                            window.speechSynthesis.speak(utterance)
                        }
                    } catch (e) {
                        if (window.speechSynthesis) {
                            window.speechSynthesis.cancel()
                        }
                        const items = Array.from(el.querySelectorAll('.access-order-item[data-announcement-index]'))
                        items.forEach((item) => item.classList.remove('is-speaking'))
                        button.dataset.ttsState = 'idle'
                        button.textContent = 'Speak'
                        console.error('Failed to parse announcements for TTS:', e)
                    }
                }
            }
        })
    }

    registerWidget('access-reader', (el, block) => {
        hydrateScreenReaderWidget(el, { ...block, audit: parseBooleanAttribute(block.attrs.audit, true) })
    })
})()
