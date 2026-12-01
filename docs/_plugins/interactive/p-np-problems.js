/**
 * p-np-problems.js - Problem examples by complexity class (P, NP, NP-Complete, NP-Hard)
 *
 * A tab per class (in the header) showing its problems with solve and verify times.
 * Data and the header come from p-np-core.js.
 *
 * Usage in markdown:
 *   <p-np-problems></p-np-problems>
 *
 * Attributes:
 *   - header: "true" or "false" (default: true); without a header the tabs sit above the cards
 *   - title: custom header title text
 *   - sub-title: custom header subtitle text
 */

(function () {
    const { PROBLEMS, problemSetsBy, categoryDescription, renderHeader } = window.PNPCore

    const UI_TEXT = {
        title: 'P, NP, NP-Complete, and NP-Hard',
        subtitle: 'Problem examples by complexity class'
    }

    class PNPProblems {
        constructor(element, headerConfig) {
            this.element = element
            this.headerConfig = headerConfig
            this.render()
        }

        render() {
            const wrapper = document.createElement('div')
            wrapper.className = 'plugin-wrapper pnp-wrapper'
            const explorer = this.renderProblemsExplorer()

            if (this.headerConfig.show) {
                wrapper.appendChild(renderHeader(this.headerConfig, UI_TEXT.title, UI_TEXT.subtitle, explorer.tabs))
            } else {
                explorer.tabs.classList.add('pnp-standalone-tabs')
                explorer.container.insertBefore(explorer.tabs, explorer.container.firstChild)
            }

            const content = document.createElement('div')
            content.className = 'pnp-content'
            content.appendChild(explorer.container)
            wrapper.appendChild(content)
            this.element.appendChild(wrapper)

            explorer.showTab(explorer.defaultTabId)
        }

        createCategoryHeader(problemSet) {
            const categoryHeader = document.createElement('div')
            categoryHeader.className = `pnp-category-header pnp-class-${problemSet.class}`
            categoryHeader.innerHTML = `
                <h4 class="pnp-category-title">${problemSet.fullName}</h4>
                <p class="pnp-category-description">${categoryDescription(problemSet)}</p>
            `
            return categoryHeader
        }

        renderProblemsExplorer() {
            const container = document.createElement('div')
            container.className = 'pnp-problems-container'

            const tabs = document.createElement('div')
            tabs.className = 'btn-segments pnp-tabs'
            tabs.setAttribute('role', 'group')
            tabs.setAttribute('aria-label', 'Complexity class')

            const tabButtons = problemSetsBy('tabOrder')
                .map(problemSet => ({
                    id: problemSet.class,
                    label: problemSet.tabLabel,
                    color: problemSet.class
                }))

            const tabContent = document.createElement('div')
            tabContent.className = 'pnp-tab-content'

            const showTab = (tabId) => {
                tabs.querySelectorAll('.pnp-tab-btn').forEach(btn => {
                    btn.setAttribute('aria-pressed', btn.dataset.tab === tabId)
                })

                tabContent.innerHTML = ''
                const problemSet = PROBLEMS[tabId]
                const problemList = problemSet ? problemSet.problems : []

                if (problemSet) {
                    tabContent.appendChild(this.createCategoryHeader(problemSet))
                }

                const grid = document.createElement('div')
                grid.className = 'pnp-problems-grid'

                problemList.forEach(problem => {
                    const card = this.createProblemCard(problem, tabId)
                    grid.appendChild(card)
                })

                tabContent.appendChild(grid)
            }

            tabButtons.forEach(tab => {
                const btn = document.createElement('button')
                btn.className = `pnp-tab-btn pnp-class-${tab.color}`
                btn.textContent = tab.label
                btn.dataset.tab = tab.id
                btn.addEventListener('click', () => showTab(tab.id))
                tabs.appendChild(btn)
            })

            container.appendChild(tabContent)

            return {
                container,
                tabs,
                showTab,
                defaultTabId: tabButtons[0] ? tabButtons[0].id : 'p'
            }
        }

        createProblemCard(problem, type) {
            const card = document.createElement('div')
            card.className = `pnp-problem-card pnp-class-${type}`

            const problemSet = PROBLEMS[type]
            const solvingClass = problemSet.verify.solvingClass
            const verifyClass = problemSet.verify.verifyClass

            card.innerHTML = `
                <div class="pnp-problem-icon">${problem.icon}</div>
                <h5 class="pnp-problem-name">${problem.name}</h5>
                <p class="pnp-problem-description">
                    ${problem.description}
                    <span class="pnp-problem-example">(example: ${problem.example})</span>
                </p>
                <div class="pnp-problem-complexity">
                    <div class="pnp-complexity-item ${solvingClass}">
                        <div class="pnp-complexity-label">Solve:</div>
                        <div class="pnp-time-badge">${problem.solveTime}</div>
                    </div>
                    <div class="pnp-complexity-item ${verifyClass}">
                        <div class="pnp-complexity-label">Verify:</div>
                        <div class="pnp-time-badge">${problem.verifyTime}</div>
                    </div>
                </div>
            `

            return card
        }
    }

    function plugin(hook) {
        hook.afterEach(html => window.DocsifyUtils.closeSingleTags(html, 'p-np-problems'))

        hook.doneEach(function () {
            window.DocsifyUtils.processBlocks('p-np-problems', element => {
                const headerConfig = window.DocsifyUtils.parseHeaderConfig(element)
                new PNPProblems(element, headerConfig)
            }, { selector: 'p-np-problems' })
        })
    }

    window.DocsifyUtils.registerPlugin(plugin)
})()
