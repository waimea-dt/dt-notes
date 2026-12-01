/**
 * p-np.js - P, NP, NP-Complete and NP-Hard Venn diagram
 *
 * Shows how the complexity classes relate, with an optional P = NP view and problem markers.
 * Data and the header come from p-np-core.js. See also p-np-problems.js and p-np-verify.js.
 *
 * Usage in markdown:
 *   <p-np></p-np>
 *   <p-np markers></p-np>
 *   <p-np collapse markers></p-np>
 *
 * Attributes:
 *   - collapse: start in the collapsed P = NP view
 *   - markers: show hoverable problem markers
 *   - header: "true" or "false" (default: true)
 *   - title: custom header title text
 *   - sub-title: custom header subtitle text
 */

(function () {
    const { PROBLEMS, problemSetsBy, categoryDescription, renderHeader } = window.PNPCore

    let colorProbeContext = null
    // Live widget instances, so the canvas Venn diagram can be redrawn on theme change.
    const activeInstances = new Set()

    function resolveCssVarColor(element, styles, varName, fallback) {
        const raw = styles.getPropertyValue(varName).trim() || fallback
        const probe = document.createElement('span')
        probe.style.color = fallback
        probe.style.color = raw
        element.appendChild(probe)
        const resolved = getComputedStyle(probe).color || fallback
        probe.remove()
        return resolved
    }

    function withAlpha(color, alpha) {
        const clamped = Math.max(0, Math.min(1, alpha))

        if (!colorProbeContext) {
            const probeCanvas = document.createElement('canvas')
            probeCanvas.width = 1
            probeCanvas.height = 1
            colorProbeContext = probeCanvas.getContext('2d', { willReadFrequently: true })
        }

        if (!colorProbeContext) {
            return color
        }

        colorProbeContext.clearRect(0, 0, 1, 1)
        colorProbeContext.fillStyle = 'rgba(0, 0, 0, 0)'
        colorProbeContext.fillRect(0, 0, 1, 1)
        colorProbeContext.fillStyle = color
        colorProbeContext.fillRect(0, 0, 1, 1)

        const [r, g, b, a] = colorProbeContext.getImageData(0, 0, 1, 1).data
        const combinedAlpha = Math.max(0, Math.min(1, (a / 255) * clamped))
        return `rgba(${r}, ${g}, ${b}, ${combinedAlpha})`
    }

    const UI_TEXT = {
        title: 'P, NP, NP-Complete, and NP-Hard',
        subtitle: 'Complexity classes visualization',
        toggle: {
            standard: 'P ≠ NP',
            collapsed: 'P = NP'
        }
    }

    class PNPVenn {
        constructor(element, collapse, markers, headerConfig) {
            this.element = element
            this.collapse = Boolean(collapse)
            this.markers = Boolean(markers)
            this.headerConfig = headerConfig
            activeInstances.add(this)
            this.render()
        }

        rerender() {
            this.element.innerHTML = ''
            this.render()
        }

        render() {
            const wrapper = document.createElement('div')
            wrapper.className = 'plugin-wrapper pnp-wrapper'
            if (this.headerConfig.show) {
                wrapper.appendChild(renderHeader(this.headerConfig, UI_TEXT.title, UI_TEXT.subtitle, this.createToggleButton()))
            }

            const content = document.createElement('div')
            content.className = 'pnp-content'
            content.appendChild(this.renderVennDiagram())
            wrapper.appendChild(content)
            this.element.appendChild(wrapper)
        }

        createToggleButton() {
            const toggle = document.createElement('div')
            toggle.className = 'btn-segments'
            toggle.setAttribute('role', 'group')
            toggle.setAttribute('aria-label', 'Venn diagram')
            toggle.innerHTML = `
                <button data-collapse="false" aria-pressed="${!this.collapse}">${UI_TEXT.toggle.standard}</button>
                <button data-collapse="true" aria-pressed="${this.collapse}">${UI_TEXT.toggle.collapsed}</button>`
            toggle.addEventListener('click', (e) => {
                const btn = e.target.closest('button')
                if (!btn || (btn.dataset.collapse === 'true') === this.collapse) return
                this.collapse = !this.collapse
                this.rerender()
            })
            return toggle
        }

        renderVennDiagram() {
            const container = document.createElement('div')
            container.className = 'pnp-venn-container'

            const wrapper = document.createElement('div')
            wrapper.className = 'pnp-venn-wrapper'

            const canvas = document.createElement('canvas')
            canvas.className = 'pnp-venn-canvas'
            canvas.width = 500
            canvas.height = 650

            const markerCard = this.markers ? document.createElement('div') : null
            if (markerCard) {
                markerCard.className = 'pnp-marker-card'
                markerCard.setAttribute('aria-hidden', 'true')
            }

            wrapper.appendChild(canvas)
            if (markerCard) {
                wrapper.appendChild(markerCard)
            }
            container.appendChild(wrapper)

            requestAnimationFrame(() => this.drawVennDiagram(canvas, markerCard))

            const legend = document.createElement('div')
            legend.className = 'pnp-legend'
            const legendSets = problemSetsBy('legendOrder')
            legend.innerHTML = legendSets
                .map(problemSet => {
                    return `
                        <div class="pnp-legend-item pnp-class-${problemSet.class}">
                            <span class="pnp-legend-color"></span>
                            <div>
                                <p class="pnp-legend-title">${problemSet.fullName}</p>
                                <p>${categoryDescription(problemSet, this.collapse)}</p>
                            </div>
                        </div>
                    `
                })
                .join('')

            container.appendChild(legend)

            return container
        }

        drawVennDiagram(canvas, markerCard) {
            const ctx = canvas.getContext('2d')
            const w = canvas.width
            const h = canvas.height

            const styles = getComputedStyle(this.element)
            const colorP = resolveCssVarColor(this.element, styles, '--pnp-color-p', '#4CAF50')
            const colorNP = resolveCssVarColor(this.element, styles, '--pnp-color-np', '#2196F3')
            const colorNPC = resolveCssVarColor(this.element, styles, '--pnp-color-npc', '#f436f4')
            const colorNPH = resolveCssVarColor(this.element, styles, '--pnp-color-nph', '#F44336')
            const colorBg = resolveCssVarColor(this.element, styles, '--pnp-bg-canvas', '#000000')
            const colorText = resolveCssVarColor(this.element, styles, '--color-text', '#eeeeee')

            ctx.fillStyle = colorBg
            ctx.fillRect(0, 0, w, h)

            if (!this.collapse) {
                const hardCx = 250
                const hardCy = 240
                const hardR = 240
                const npCx = 250
                const npCy = 400
                const npR = 230
                const pCx = 250
                const pCy = 500
                const pR = 120

                // NPH
                ctx.fillStyle = withAlpha(colorNPH, 0.5)
                ctx.strokeStyle = colorNPH
                ctx.lineWidth = 3
                ctx.beginPath()
                ctx.ellipse(hardCx, hardCy - hardR, hardR, hardR * 1.5, 0, 0, Math.PI)
                ctx.fill()
                ctx.stroke()

                // NP
                ctx.fillStyle = withAlpha(colorNP, 0.7)
                ctx.strokeStyle = colorNP
                ctx.lineWidth = 3
                ctx.beginPath()
                ctx.arc(npCx, npCy, npR, 0, Math.PI * 2)
                ctx.fill()
                ctx.stroke()

                // NPC
                ctx.save()
                ctx.beginPath()
                ctx.arc(npCx, npCy + 1, npR, 0, Math.PI * 2)
                ctx.clip()
                ctx.beginPath()
                ctx.ellipse(hardCx, hardCy - hardR, hardR, hardR * 1.5, 0, 0, Math.PI)
                ctx.fillStyle = withAlpha(colorNPC, 0.8)
                ctx.strokeStyle = colorNPH
                ctx.lineWidth = 3
                ctx.fill()
                ctx.stroke()
                ctx.restore()

                // P
                ctx.fillStyle = withAlpha(colorP, 0.7)
                ctx.strokeStyle = colorP
                ctx.lineWidth = 3
                ctx.beginPath()
                ctx.arc(pCx, pCy, pR, 0, Math.PI * 2)
                ctx.fill()
                ctx.stroke()

                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'

                ctx.fillStyle = colorText
                ctx.font = 'bold 30px system-ui, sans-serif'
                ctx.fillText(PROBLEMS.np.shortName, npCx - 160, npCy)
                ctx.fillText(PROBLEMS.p.shortName, pCx, pCy)
                ctx.fillText(PROBLEMS.nph.shortName, hardCx, hardCy - 150)
                ctx.fillText(PROBLEMS.npc.shortName, npCx, npCy - 150)
            }
            else {
                const hardCx = 250
                const hardCy = 240
                const hardR = 240
                const npCx = 250
                const npCy = 400
                const npR = 230

                // NPH
                ctx.fillStyle = withAlpha(colorNPH, 0.5)
                ctx.strokeStyle = colorNPH
                ctx.lineWidth = 3
                ctx.beginPath()
                ctx.ellipse(hardCx, hardCy - hardR, hardR, hardR * 1.5, 0, 0, Math.PI)
                ctx.fill()
                ctx.stroke()

                // NP
                ctx.fillStyle = withAlpha(colorNP, 0.7)
                ctx.strokeStyle = colorNP
                ctx.lineWidth = 3
                ctx.beginPath()
                ctx.arc(npCx, npCy, npR, 0, Math.PI * 2)
                ctx.fill()
                ctx.stroke()

                // P
                ctx.fillStyle = withAlpha(colorP, 0.7)
                ctx.strokeStyle = colorP
                ctx.lineWidth = 3
                ctx.beginPath()
                ctx.arc(npCx, npCy, npR, 0, Math.PI * 2)
                ctx.fill()
                ctx.stroke()

                // // NPC
                // ctx.save()
                // ctx.beginPath()
                // ctx.arc(npCx, npCy + 1, npR, 0, Math.PI * 2)
                // ctx.clip()
                // ctx.beginPath()
                // ctx.ellipse(hardCx, hardCy - hardR, hardR, hardR * 1.5, 0, 0, Math.PI)
                // ctx.fillStyle = withAlpha(colorNPC, 0.8)
                // ctx.strokeStyle = colorNPH
                // ctx.lineWidth = 3
                // ctx.fill()
                // ctx.stroke()
                // ctx.restore()

                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'

                ctx.fillStyle = colorText
                ctx.font = 'bold 40px system-ui, sans-serif'

                ctx.fillText('P = NP', npCx, npCy + 0)

                ctx.font = 'bold 30px system-ui, sans-serif'

                ctx.fillText(PROBLEMS.nph.shortName, hardCx, hardCy - 150)
                // ctx.fillText(PROBLEMS.npc.shortName, npCx, npCy - 150)
            }

            if (this.markers && markerCard) {
                const markers = this.getVennMarkers(this.collapse)
                this.drawVennMarkers(ctx, markers, colorBg)
                this.attachVennMarkerInteractions(canvas, markerCard, markers)
            }
        }

        getVennMarkers(collapseView) {
            const decorate = (problem, category, className) => ({
                ...problem,
                ...(collapseView ? problem.marker.collapse : problem.marker.standard),
                category,
                className,
                radius: 26
            })

            const pMarkers   = PROBLEMS.p.problems.map(problem => decorate(problem, PROBLEMS.p.shortName, PROBLEMS.p.class))
            const npMarkers  = PROBLEMS.np.problems.map(problem => decorate(problem, PROBLEMS.np.shortName, PROBLEMS.np.class))
            const npcMarkers = PROBLEMS.npc.problems.map(problem => decorate(problem, PROBLEMS.npc.shortName, PROBLEMS.npc.class))
            const nphMarkers = PROBLEMS.nph.problems.map(problem => decorate(problem, PROBLEMS.nph.shortName, PROBLEMS.nph.class))

            return [...pMarkers, ...npMarkers, ...npcMarkers, ...nphMarkers]
        }

        drawVennMarkers(ctx, markers, canvasBgColor) {
            const styles = getComputedStyle(this.element)
            const markerColors = {
                p: resolveCssVarColor(this.element, styles, '--pnp-color-p', '#4CAF50'),
                np: resolveCssVarColor(this.element, styles, '--pnp-color-np', '#2196F3'),
                npc: resolveCssVarColor(this.element, styles, '--pnp-color-npc', '#F44336'),
                nph: resolveCssVarColor(this.element, styles, '--pnp-color-nph', '#607D8B')
            }
            const markerIconColor = resolveCssVarColor(this.element, styles, '--color-bg', '#ffffff')

            markers.forEach(marker => {
                const color = markerColors[marker.className] || markerColors.np

                ctx.beginPath()
                ctx.arc(marker.x, marker.y, marker.radius, 0, Math.PI * 2)

                ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'
                ctx.shadowBlur = 6
                ctx.shadowOffsetX = 0
                ctx.shadowOffsetY = 3

                ctx.fillStyle = color
                ctx.fill()
                ctx.strokeStyle = markerIconColor
                ctx.lineWidth = 3
                ctx.stroke()

                const svgString = marker.icon.replace(/currentColor/g, markerIconColor)
                const img = new Image()
                const svgBlob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'})
                const url = URL.createObjectURL(svgBlob)

                img.onload = () => {
                    ctx.drawImage(img, marker.x - 18, marker.y - 18, 36, 36)
                    URL.revokeObjectURL(url)
                }
                img.src = url
            })
        }

        attachVennMarkerInteractions(canvas, markerCard, markers) {
            const wrapper = canvas.parentElement
            if (!wrapper) {
                return
            }

            const placeCard = (event) => {
                const wrapperRect = wrapper.getBoundingClientRect()
                const cardRect = markerCard.getBoundingClientRect()
                const padding = 12
                const pointerGap = 14

                let left = event.clientX - wrapperRect.left - (cardRect.width / 2)
                let top = event.clientY - wrapperRect.top - cardRect.height - pointerGap

                if (left + cardRect.width > wrapperRect.width - padding) {
                    left = wrapperRect.width - cardRect.width - padding
                }

                markerCard.style.left = `${Math.max(padding, left)}px`
                markerCard.style.top = `${Math.max(padding, top)}px`
            }

            const toCanvasPoint = (event) => {
                const rect = canvas.getBoundingClientRect()
                const scaleX = canvas.width / rect.width
                const scaleY = canvas.height / rect.height

                return {
                    x: (event.clientX - rect.left) * scaleX,
                    y: (event.clientY - rect.top) * scaleY
                }
            }

            const findMarker = (point) => markers.find(marker => {
                const dx = point.x - marker.x
                const dy = point.y - marker.y
                return Math.hypot(dx, dy) <= marker.radius + 3
            })

            const showCard = (marker, event) => {
                markerCard.innerHTML = `
                    <div class="pnp-marker-title">${marker.icon} <span>${marker.name}</span></div>
                    <div class="pnp-marker-class">Class: <strong>${marker.category}</strong></div>
                    <p>${marker.description}</p>
                    <p>Solve: <strong>${marker.solveTime}</strong> | Verify: <strong>${marker.verifyTime}</strong></p>
                `
                markerCard.classList.add('is-visible')
                markerCard.setAttribute('aria-hidden', 'false')
                placeCard(event)
            }

            const hideCard = () => {
                markerCard.classList.remove('is-visible')
                markerCard.setAttribute('aria-hidden', 'true')
            }

            canvas.addEventListener('mousemove', (event) => {
                const marker = findMarker(toCanvasPoint(event))
                canvas.style.cursor = marker ? 'pointer' : 'default'

                if (!marker) {
                    hideCard()
                    return
                }

                showCard(marker, event)
            })

            canvas.addEventListener('mouseleave', () => {
                canvas.style.cursor = 'default'
                hideCard()
            })
        }
    }

    function plugin(hook) {
        hook.afterEach(html => window.DocsifyUtils.closeSingleTags(html, 'p-np'))

        hook.doneEach(function () {
            window.DocsifyUtils.processBlocks('p-np', element => {
                const headerConfig = window.DocsifyUtils.parseHeaderConfig(element)
                new PNPVenn(element, element.hasAttribute('collapse'), element.hasAttribute('markers'), headerConfig)
            }, { selector: 'p-np' })
        })
    }

    // Canvas colours are baked in at draw time, so redraw on theme change instead of relying on CSS.
    window.addEventListener('docsify-theme-change', function () {
        activeInstances.forEach(instance => {
            if (document.contains(instance.element)) {
                instance.rerender()
            } else {
                activeInstances.delete(instance)
            }
        })
    })

    window.DocsifyUtils.registerPlugin(plugin)
})()
