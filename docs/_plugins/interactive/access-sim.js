/**
 * access-sim.js - Impairment simulations of a sample page: low vision, colour blindness, motor impairment
 *
 * Usage in markdown:
 *   <access-sim type="colour-blind">
 *   ```html
 *   <main>...</main>
 *   ```
 *   </access-sim>
 *
 * Attributes:
 *   - type: low-vision | colour-blind | motor-impairment (default low-vision); picks the filter and its controls
 *   - theme, header, title, sub-title: see access-core.js
 */

;(function () {
    const { escapeHtml } = window.DocsifyUtils
    const { ACCESSIBILITY_CONFIG, registerWidget, createIframeDocument, enableIframeAutoHeight, renderHeaderPanel, resolveHeaderStrings } = window.AccessCore

    const SIM_TYPES = new Set(['low-vision', 'colour-blind', 'motor-impairment'])

    function renderSimulationPanel(title, srcdoc, modeClass, controlsHtml) {
        return `
            <section class="access-panel access-simulation-panel">
                <p class="access-panel-title">${escapeHtml(title)}</p>
                <div class="access-simulation-controls" data-a11y-mode-controls="${escapeHtml(modeClass)}">
                    ${controlsHtml}
                </div>
                <div class="access-iframe-wrap">
                    <iframe class="access-preview access-preview--simulated ${escapeHtml(modeClass)}" sandbox="allow-same-origin" srcdoc="${escapeHtml(srcdoc)}" title="Accessibility simulation preview"></iframe>
                </div>
            </section>
        `
    }

    function renderLowVisionControls() {
        return `
            <div class="access-simulation-control access-simulation-control--range">
                <label>${ACCESSIBILITY_CONFIG.ui.modeControls.lowVision.blur}</label>
                <input type="range" min="0" max="12" value="2" step="1">
            </div>
            <label class="access-simulation-control access-simulation-control--checkbox">
                <input type="checkbox">
                <span>${ACCESSIBILITY_CONFIG.ui.modeControls.lowVision.tunnelVision}</span>
            </label>
        `
    }

    function renderColourBlindControls() {
        const options = ACCESSIBILITY_CONFIG.ui.modeControls.colourBlind.options
        return `
            <div class="access-simulation-control access-simulation-control--select">
                <label>${ACCESSIBILITY_CONFIG.ui.modeControls.colourBlind.filter}</label>
                <select>
                    <option value="none">None</option>
                    <option value="deuteranopia">${escapeHtml(options.deuteranopia)}</option>
                    <option value="protanopia">${escapeHtml(options.protanopia)}</option>
                    <option value="tritanopia">${escapeHtml(options.tritanopia)}</option>
                    <option value="achromatopsia">${escapeHtml(options.achromatopsia)}</option>
                </select>
            </div>
        `
    }

    function renderMotorImpairmentControls() {
        return `
            <label class="access-simulation-control access-simulation-control--checkbox">
                <input type="checkbox" checked>
                <span>${ACCESSIBILITY_CONFIG.ui.modeControls.motorImpairment.targetHighlight}</span>
            </label>
            <label class="access-simulation-control access-simulation-control--checkbox">
                <input type="checkbox" checked>
                <span>${ACCESSIBILITY_CONFIG.ui.modeControls.motorImpairment.shakyCursor}</span>
            </label>
        `
    }
    function getSimulationModeMeta(mode) {
        if (mode === 'low-vision') {
            return {
                title: ACCESSIBILITY_CONFIG.ui.lowVisionTitle,
                subtitle: ACCESSIBILITY_CONFIG.ui.lowVisionSubtitle,
                controls: renderLowVisionControls(),
                modeClass: 'access-sim--low-vision'
            }
        }

        if (mode === 'colour-blind') {
            return {
                title: ACCESSIBILITY_CONFIG.ui.colourBlindTitle,
                subtitle: ACCESSIBILITY_CONFIG.ui.colourBlindSubtitle,
                controls: renderColourBlindControls(),
                modeClass: 'access-sim--colour-blind'
            }
        }

        return {
            title: ACCESSIBILITY_CONFIG.ui.motorImpairmentTitle,
            subtitle: ACCESSIBILITY_CONFIG.ui.motorImpairmentSubtitle,
            controls: renderMotorImpairmentControls(),
            modeClass: 'access-sim--motor-impairment'
        }
    }
    function hydrateLowVisionControls(simIframe, simPanel, controls) {
        const blurRange = controls.querySelector('input[type="range"]')
        const tunnelCheckbox = controls.querySelector('input[type="checkbox"]')

        simIframe.style.filter = `blur(${blurRange.value}px)`

        blurRange.addEventListener('input', () => {
            simIframe.style.filter = `blur(${blurRange.value}px)`
        })

        const overlay = document.createElement('div')
        overlay.className = 'access-tunnel-vision-overlay'
            const iframeWrap = simPanel.querySelector('.access-iframe-wrap')
            iframeWrap.appendChild(overlay)

        // Transparent hit-area that sits over the iframe to capture mousemove
        // events that would otherwise be swallowed by the iframe document.
        const mouseCapture = document.createElement('div')
        mouseCapture.className = 'access-tunnel-vision-capture'
            iframeWrap.appendChild(mouseCapture)

        const updateOverlayPosition = (e) => {
                const rect = iframeWrap.getBoundingClientRect()
            const x = ((e.clientX - rect.left) / rect.width) * 100
            const y = ((e.clientY - rect.top) / rect.height) * 100
            overlay.style.background = `radial-gradient(ellipse 25% 30% at ${x}% ${y}%, transparent 0%, transparent 50%, rgba(0,0,0,0.92) 80%)`
        }

        tunnelCheckbox.addEventListener('change', () => {
            if (tunnelCheckbox.checked) {
                overlay.classList.add('is-active')
                mouseCapture.classList.add('is-active')
            } else {
                overlay.classList.remove('is-active')
                mouseCapture.classList.remove('is-active')
            }
        })

            iframeWrap.addEventListener('mousemove', updateOverlayPosition)
        mouseCapture.addEventListener('mousemove', updateOverlayPosition)
    }

    const CB_FILTER_MATRICES = {
        // Machado et al. (2009), full severity (1.0), adapted for SVG feColorMatrix.
        deuteranopia:  '0.367322 0.860646 -0.227968 0 0  0.280085 0.672501 0.047413 0 0  -0.011820 0.042940 0.968881 0 0  0 0 0 1 0',
        protanopia:    '0.152286 1.052583 -0.204868 0 0  0.114503 0.786281 0.099216 0 0  -0.003882 -0.048116 1.051998 0 0  0 0 0 1 0',
        tritanopia:    '1.255528 -0.076749 -0.178779 0 0  -0.078411 0.930809 0.147602 0 0  0.004733 0.691367 0.303900 0 0  0 0 0 1 0',
        achromatopsia: '0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0',
    }

    function hydrateColourBlindControls(el, simIframe, simPanel, controls) {
        const select = controls.querySelector('select')
        const widgetId = el.getAttribute('data-a11y-id') || ('cb-' + Date.now())
        const filterId = `cb-filter-${widgetId}`

        const svgNS = 'http://www.w3.org/2000/svg'
        const svg = document.createElementNS(svgNS, 'svg')
        svg.setAttribute('aria-hidden', 'true')
        svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
        const defs = document.createElementNS(svgNS, 'defs')
        const filter = document.createElementNS(svgNS, 'filter')
        filter.setAttribute('id', filterId)
        const feColorMatrix = document.createElementNS(svgNS, 'feColorMatrix')
        feColorMatrix.setAttribute('type', 'matrix')
        feColorMatrix.setAttribute('values', CB_FILTER_MATRICES.protanopia)
        filter.appendChild(feColorMatrix)
        defs.appendChild(filter)
        svg.appendChild(defs)
        simPanel.appendChild(svg)

        select.addEventListener('change', () => {
            const type = select.value
            if (!type || type === 'none') {
                simIframe.style.filter = ''
            } else {
                feColorMatrix.setAttribute('values', CB_FILTER_MATRICES[type] || CB_FILTER_MATRICES.protanopia)
                simIframe.style.filter = `url(#${filterId})`
            }
        })
    }

    const MOTOR_TARGET_OUTLINE_CSS = `
        a, button, input, select, textarea, [role="button"], [tabindex] {
            outline: 3px solid #e74c3c !important;
            outline-offset: 1px !important;
        }
    `

    const MOTOR_TARGET_HOVER_CSS = `
        .a11y-motor-hover-target, a:hover, button:hover, input:hover, select:hover, textarea:hover, [role="button"]:hover, [tabindex]:hover {
            outline-color: #e74c3c !important;
            background-color: #ff08 !important;
            box-shadow: inset 0 0 0 1px #ff0 !important;
        }
    `

    function hydrateMotorImpairmentControls(el, simIframe, simPanel, controls, block, theme) {
        const checkboxes = Array.from(controls.querySelectorAll('input[type="checkbox"]'))
        const targetCheckbox = checkboxes[0]
        const shakyCheckbox = checkboxes[1]
        const iframeWrap = simPanel.querySelector('.access-iframe-wrap')

        const buildSrcdoc = (highlight) => {
            const extraCss = `${highlight ? MOTOR_TARGET_OUTLINE_CSS : ''}\n${MOTOR_TARGET_HOVER_CSS}`
            return createIframeDocument(block.html, theme, extraCss)
        }
        simIframe.srcdoc = buildSrcdoc(true)

        targetCheckbox.addEventListener('change', () => {
            simIframe.srcdoc = buildSrcdoc(targetCheckbox.checked)
            hoveredTarget = null
        })

        const mouseCapture = document.createElement('div')
        mouseCapture.className = 'access-motor-capture'
        iframeWrap.appendChild(mouseCapture)

        const cursor = document.createElement('div')
        cursor.className = 'access-fake-cursor'
        cursor.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M4 3l16 10-7 1.5-3.5 6.5z" fill="white" stroke="black" stroke-width="1.5" stroke-linejoin="round"/></svg>'
        iframeWrap.appendChild(cursor)

        let cursorX = 0
        let cursorY = 0
        let rafId = null
        let phase = 0
        let isHovering = false
        let jumpX = 0
        let jumpY = 0
        let simulatedX = 0
        let simulatedY = 0
        let velocityX = 0
        let velocityY = 0
        let hoveredTarget = null
        const amplitude = 12
        const cursorHotspotX = 20
        const cursorHotspotY = 13

        const clearHoveredTarget = () => {
            if (!hoveredTarget) return
            hoveredTarget.classList.remove('a11y-motor-hover-target')
            hoveredTarget = null
        }

        const updateHoveredTarget = (simX, simY) => {
            const highlightEnabled = targetCheckbox.checked || shakyCheckbox.checked
            if (!highlightEnabled) {
                clearHoveredTarget()
                return
            }

            try {
                const wrapRect = iframeWrap.getBoundingClientRect()
                const iframeRect = simIframe.getBoundingClientRect()

                const relativeX = simX - (iframeRect.left - wrapRect.left)
                const relativeY = simY - (iframeRect.top - wrapRect.top)

                // Move into the iframe content viewport (exclude iframe border).
                const localX = relativeX - simIframe.clientLeft
                const localY = relativeY - simIframe.clientTop

                if (localX < 0 || localY < 0 || localX > simIframe.clientWidth || localY > simIframe.clientHeight) {
                    clearHoveredTarget()
                    return
                }

                const frameDoc = simIframe.contentDocument
                if (!frameDoc || !frameDoc.elementFromPoint) {
                    clearHoveredTarget()
                    return
                }

                const elAtPoint = frameDoc.elementFromPoint(localX, localY)
                const interactiveEl = elAtPoint
                    ? elAtPoint.closest('a, button, input, select, textarea, [role="button"], [tabindex]')
                    : null

                if (interactiveEl === hoveredTarget) return

                clearHoveredTarget()
                if (interactiveEl) {
                    hoveredTarget = interactiveEl
                    hoveredTarget.classList.add('a11y-motor-hover-target')
                }
            } catch (e) {
                clearHoveredTarget()
            }
        }

        const setShakyModeEnabled = (enabled) => {
            mouseCapture.classList.toggle('is-active', enabled)

            if (!enabled) {
                isHovering = false
                cursor.style.display = 'none'
                clearHoveredTarget()
                if (rafId) {
                    cancelAnimationFrame(rafId)
                    rafId = null
                }
            }
        }

        const animateCursor = () => {
            phase += 0.12

            if (Math.random() < 0.03) {
                jumpX = (Math.random() - 0.5) * 50
                jumpY = (Math.random() - 0.5) * 50
            }

            jumpX *= 0.5
            jumpY *= 0.5

            // Drift model: fake cursor chases the real cursor with lag + inertia.
            const chaseX = (cursorX - simulatedX) * 0.06
            const chaseY = (cursorY - simulatedY) * 0.06
            const weaveX = Math.sin(phase * 1.3) * amplitude + (Math.random() - 0.5) * amplitude * 0.3
            const weaveY = Math.cos(phase * 0.9) * amplitude * 0.6 + (Math.random() - 0.5) * amplitude * 0.3

            velocityX = (velocityX + chaseX + weaveX * 0.08 + jumpX * 0.15) * 0.88
            velocityY = (velocityY + chaseY + weaveY * 0.08 + jumpY * 0.15) * 0.88

            simulatedX += velocityX
            simulatedY += velocityY

            const wrapRect = iframeWrap.getBoundingClientRect()
            const minX = -8
            const minY = -8
            const maxX = wrapRect.width - 8
            const maxY = wrapRect.height - 8
            if (simulatedX < minX) {
                simulatedX = minX
                velocityX *= -0.25
            } else if (simulatedX > maxX) {
                simulatedX = maxX
                velocityX *= -0.25
            }

            if (simulatedY < minY) {
                simulatedY = minY
                velocityY *= -0.25
            } else if (simulatedY > maxY) {
                simulatedY = maxY
                velocityY *= -0.25
            }

            cursor.style.transform = `translate(${simulatedX}px, ${simulatedY}px)`
            updateHoveredTarget(simulatedX + cursorHotspotX, simulatedY + cursorHotspotY)
            rafId = requestAnimationFrame(animateCursor)
        }

        mouseCapture.addEventListener('mouseenter', () => {
            isHovering = true
            cursor.style.display = 'block'
            if (shakyCheckbox.checked) {
                if (rafId) cancelAnimationFrame(rafId)
                rafId = requestAnimationFrame(animateCursor)
            }
        })

        mouseCapture.addEventListener('mouseleave', () => {
            isHovering = false
            cursor.style.display = 'none'
            clearHoveredTarget()
            if (rafId) {
                cancelAnimationFrame(rafId)
                rafId = null
            }
        })

        mouseCapture.addEventListener('mousemove', (e) => {
            if (!isHovering) {
                isHovering = true
                cursor.style.display = 'block'
                if (shakyCheckbox.checked && !rafId) {
                    rafId = requestAnimationFrame(animateCursor)
                }
            }

            const rect = iframeWrap.getBoundingClientRect()
            cursorX = e.clientX - rect.left
            cursorY = e.clientY - rect.top
            if (!shakyCheckbox.checked) {
                simulatedX = cursorX
                simulatedY = cursorY
                velocityX = 0
                velocityY = 0
                cursor.style.transform = `translate(${cursorX}px, ${cursorY}px)`
                updateHoveredTarget(cursorX + cursorHotspotX, cursorY + cursorHotspotY)
            }
        })

        shakyCheckbox.addEventListener('change', () => {
            setShakyModeEnabled(shakyCheckbox.checked)

            if (shakyCheckbox.checked && isHovering) {
                simulatedX = cursorX
                simulatedY = cursorY
                velocityX = 0
                velocityY = 0
                if (rafId) cancelAnimationFrame(rafId)
                rafId = requestAnimationFrame(animateCursor)
            } else {
                updateHoveredTarget(cursorX + cursorHotspotX, cursorY + cursorHotspotY)
            }
        })

        setShakyModeEnabled(shakyCheckbox.checked)
    }

    function hydrateSimulationWidget(el, block, mode) {
        const headerEnabled = block.header !== false
        const theme = block.theme || 'blue'
        const srcdoc = createIframeDocument(block.html, theme)
        const modeMeta = getSimulationModeMeta(mode)
        const { title, subtitle } = resolveHeaderStrings(block, modeMeta.title, modeMeta.subtitle)
        const headerPanel = renderHeaderPanel(title, subtitle, headerEnabled)
        const layoutClass = 'access-layout access-layout--simulation'

        el.innerHTML = `
            <div class="plugin-wrapper access-wrapper access-wrapper--${escapeHtml(mode)}">
${headerPanel}

                <div class="${layoutClass}">
                    ${renderSimulationPanel(ACCESSIBILITY_CONFIG.ui.simulationTitle, srcdoc, modeMeta.modeClass, modeMeta.controls)}
                </div>
            </div>
        `

        const simIframe = el.querySelector('.access-preview--simulated')
        const controls = el.querySelector('.access-simulation-controls')
        const simPanel = el.querySelector('.access-simulation-panel')

        enableIframeAutoHeight(simIframe)

        if (mode === 'low-vision') {
            hydrateLowVisionControls(simIframe, simPanel, controls)
        } else if (mode === 'colour-blind') {
            hydrateColourBlindControls(el, simIframe, simPanel, controls)
        } else if (mode === 'motor-impairment') {
            hydrateMotorImpairmentControls(el, simIframe, simPanel, controls, block, theme)
        }
    }

    registerWidget('access-sim', (el, block) => {
        const type = (block.attrs.type || 'low-vision').trim().toLowerCase()
        if (!SIM_TYPES.has(type)) return ACCESSIBILITY_CONFIG.ui.unsupportedMode
        hydrateSimulationWidget(el, block, type)
    })
})()
