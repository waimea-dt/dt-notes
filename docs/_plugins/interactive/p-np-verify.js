/**
 * p-np-verify.js - Verifying vs solving a problem, by complexity class
 *
 * Pick a problem (dropdown in the header) to compare how long solving it takes with checking a
 * given solution. Data and the header come from p-np-core.js.
 *
 * Usage in markdown:
 *   <p-np-verify></p-np-verify>
 *
 * Attributes:
 *   - header: "true" or "false" (default: true); without a header the dropdown sits above
 *   - title: custom header title text
 *   - sub-title: custom header subtitle text
 */

(function () {
    const { PROBLEMS, SVG_ICONS, problemSetsBy, categoryDescription, renderHeader } = window.PNPCore

    const UI_TEXT = {
        title: 'P, NP, NP-Complete, and NP-Hard',
        subtitle: 'Verification vs Solving times',
        selectLabel: 'Select problem:'
    }

    class PNPVerify {
        constructor(element, headerConfig) {
            this.element = element
            this.headerConfig = headerConfig
            this.render()
        }

        render() {
            const wrapper = document.createElement('div')
            wrapper.className = 'plugin-wrapper pnp-wrapper'
            const content = document.createElement('div')
            content.className = 'pnp-content'
            const verifyContent = this.renderVerificationComparison()
            content.appendChild(verifyContent)

            const selectorEl = this.createProblemSelector()
            if (this.headerConfig.show) {
                wrapper.appendChild(renderHeader(this.headerConfig, UI_TEXT.title, UI_TEXT.subtitle, selectorEl))
            } else {
                selectorEl.classList.add('pnp-standalone-selector')
                content.insertBefore(selectorEl, verifyContent)
            }
            wrapper.appendChild(content)
            this.element.appendChild(wrapper)

            this.verifySelect = selectorEl.querySelector('.pnp-select')
            this.verifySelect.addEventListener('change', () => verifyContent.updateComparisonFn.call(this))
            verifyContent.updateComparisonFn.call(this)
        }

        getDefaultProblemValue(problemSets, selectElement) {
            const defaultSet = problemSets.find(problemSet => problemSet.defaultProblemId)
            if (defaultSet) {
                return `${defaultSet.class}-${defaultSet.defaultProblemId}`
            }

            const firstOption = selectElement.querySelector('option')
            return firstOption ? firstOption.value : ''
        }

        createProblemSelector() {
            const selector = document.createElement('div')
            selector.className = 'pnp-problem-selector'

            const label = document.createElement('label')
            label.textContent = UI_TEXT.selectLabel
            label.className = 'pnp-label'

            const select = document.createElement('select')
            select.className = 'pnp-select'

            const orderedSets = problemSetsBy('tabOrder')

            orderedSets.forEach(problemSet => {
                const pGroup = document.createElement('optgroup')
                pGroup.label = problemSet.fullName
                problemSet.problems.forEach(p => {
                    const option = document.createElement('option')
                    option.value = `${problemSet.class}-${p.id}`
                    option.textContent = p.name
                    pGroup.appendChild(option)
                })
                select.appendChild(pGroup)
            })

            select.value = this.getDefaultProblemValue(orderedSets, select)

            selector.appendChild(label)
            selector.appendChild(select)

            return selector
        }

        renderVerificationComparison() {
            const container = document.createElement('div')
            container.className = 'pnp-verify-container'

            const comparison = document.createElement('div')
            comparison.className = 'pnp-comparison'
            container.appendChild(comparison)

            const updateComparison = () => {
                const select = this.verifySelect
                if (!select) return

                const separatorIndex = select.value.indexOf('-')
                const type = separatorIndex === -1 ? select.value : select.value.slice(0, separatorIndex)
                const id = separatorIndex === -1 ? '' : select.value.slice(separatorIndex + 1)
                const problemSet = PROBLEMS[type]
                const problem = problemSet ? problemSet.problems.find(p => p.id === id) : null

                if (problem) {
                    const solvingClass = problemSet.verify.solvingClass
                    const solvingNote = problemSet.verify.solvingNote
                    const verifyClass = problemSet.verify.verifyClass
                    const verifyNote = problemSet.verify.verifyNote

                    comparison.className = `pnp-comparison pnp-class-${problemSet.class}`

                    comparison.innerHTML = `
                        <div class="pnp-problem-details pnp-class-${problemSet.class}">
                            <h4>${problem.icon} <span>${problem.name}</span></h4>
                            <p class="pnp-description">${problem.description}</p>
                            <p class="pnp-example"><strong>Example:</strong> ${problem.example}</p>
                        </div>
                        <div class="pnp-comparison-grid pnp-class-${problemSet.class}">
                            <div class="pnp-comparison-header">
                                <h4 class="pnp-category-title">${problemSet.fullName}</h4>
                                <p class="pnp-category-description">${categoryDescription(problemSet)}</p>
                            </div>
                            <div class="pnp-comparison-card pnp-solving ${solvingClass}">
                                <h5>
                                    ${SVG_ICONS.ui.solving}
                                    Solving
                                </h5>
                                <p>Finding solution from scratch</p>
                                <div class="pnp-time-badge">${problem.solveTime}</div>
                                <p class="pnp-note">${solvingNote}</p>
                            </div>
                            <div class="pnp-comparison-card pnp-verifying ${verifyClass}">
                                <h5>
                                    ${SVG_ICONS.ui.verifying}
                                    Verifying
                                </h5>
                                <p>Checking given solution is correct</p>
                                <div class="pnp-time-badge">${problem.verifyTime}</div>
                                <p class="pnp-note">${verifyNote}</p>
                            </div>
                        </div>
                    `
                }
            }

            // Store update function to be called after selector is created
            container.updateComparisonFn = updateComparison

            return container
        }
    }

    function plugin(hook) {
        hook.afterEach(html => window.DocsifyUtils.closeSingleTags(html, 'p-np-verify'))

        hook.doneEach(function () {
            window.DocsifyUtils.processBlocks('p-np-verify', element => {
                const headerConfig = window.DocsifyUtils.parseHeaderConfig(element)
                new PNPVerify(element, headerConfig)
            }, { selector: 'p-np-verify' })
        })
    }

    window.DocsifyUtils.registerPlugin(plugin)
})()
