/**
 * docsify-frequency.js - Text frequency analysis visualizer
 *
 * analyses letter frequency in text with interactive bar chart visualization
 * displaying case-insensitive letter counts with alphabetical or frequency-based sorting.
 *
 * Usage in markdown:
 *   <frequency>Your text here</frequency>
 *   <frequency sort="az">Text to analyse</frequency>
 *   <frequency sort="freq">Most common letters first</frequency>
 *
 * Attributes:
 *   - sort: Sort order for the bar chart (default: az)
 *     - az: Alphabetical order (A-Z)
 *     - freq: Frequency order (high to low)
 *   - header: "true" or "false" (default: true)
 *   - title: custom header title text
 *   - sub-title: custom header subtitle text
 *
 * Reusable API (available globally):
 *   window.FrequencyChart.analyse(text)
 *     - Returns { frequencies, total, unique, maxCount }
 *   window.FrequencyChart.generateChartHTML(text, sortMode = 'az', height = null)
 *     - Returns HTML string for the frequency chart with controls
 *     - height: Optional height in pixels for the chart
 *   window.FrequencyChart.renderChart(container, text, sortMode, height, onSortChange)
 *     - Renders chart directly into container with event listeners attached
 *     - onSortChange: Optional callback function when sort changes
 *
 * Customization:
 *   Override --frequency-accent CSS variable to change bar/count colors
 *   Default: var(--bg-theme-fill)
 */

;(function () {

    // -------------------------------------------------------------------------
    // Configuration
    // -------------------------------------------------------------------------

    const DEFAULT_SORT = 'az'
    const LETTER_REGEX = /[a-z]/gi

    // -------------------------------------------------------------------------
    // Frequency analyser
    // -------------------------------------------------------------------------

    class FrequencyAnalyser {
        constructor(text) {
            this.text = text
            this.frequencies = {}
            this.total = 0
            this.analyse()
        }

        analyse() {
            // Reset
            this.frequencies = {}
            this.total = 0

            // Count letters (case-insensitive)
            const letters = this.text.match(LETTER_REGEX) || []
            letters.forEach(letter => {
                const lowerLetter = letter.toLowerCase()
                this.frequencies[lowerLetter] = (this.frequencies[lowerLetter] || 0) + 1
                this.total++
            })
        }

        getSortedData(sortMode) {
            // Create array of all letters a-z with counts
            const data = []
            for (let i = 0; i < 26; i++) {
                const letter = String.fromCharCode(97 + i) // 'a' = 97
                const count = this.frequencies[letter] || 0
                data.push({ letter: letter.toUpperCase(), count: count })
            }

            // Sort based on mode
            if (sortMode === 'freq') {
                // Sort by frequency (high to low), then alphabetically as tiebreaker
                data.sort((a, b) => {
                    if (b.count !== a.count) {
                        return b.count - a.count
                    }
                    return a.letter.localeCompare(b.letter)
                })
            }
            // 'az' mode is already sorted

            return data
        }

        getMaxCount() {
            return Math.max(...Object.values(this.frequencies), 1)
        }
    }

    // -------------------------------------------------------------------------
    // Reusable Chart Generation Functions
    // -------------------------------------------------------------------------

    /**
     * Generate HTML for a frequency chart
     * @param {string} text - Text to analyse
     * @param {string} sortMode - 'az' or 'freq'
     * @param {number} height - Optional height in pixels for the chart
     * @param {boolean} showControls - Include the sort toggle under the bars
     * @returns {string} HTML string for the chart (wrapped in frequency-bars div)
     */
    function generateChartHTML(text, sortMode = 'az', height = null, showControls = true) {
        const analyser = new FrequencyAnalyser(text)
        const data = analyser.getSortedData(sortMode)
        const maxCount = analyser.getMaxCount()

        let barsHTML = ''
        data.forEach(item => {
            const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0
            const hasCount = item.count > 0

            barsHTML += `
                <div class="frequency-bar-container ${hasCount ? 'has-count' : ''}">
                    <div class="frequency-bar-track">
                        <div class="frequency-bar-count">${item.count}</div>
                        <div class="frequency-bar-fill" style="height: ${percentage}%"></div>
                    </div>
                    <div class="frequency-bar-label">${item.letter}</div>
                </div>
            `
        })

        // Wrap in frequency-bars container with optional height style
        const styleAttr = height ? ` style="--frequency-chart-height: ${height}px"` : ''
        return `
            <div class="frequency-chart"${styleAttr}>
                <div class="frequency-bars">${barsHTML}</div>
                ${showControls ? sortControlsHTML(sortMode) : ''}
            </div>
        `
    }

    // Sort toggle: under the chart, or in the visualiser's header
    function sortControlsHTML(sortMode) {
        return `
            <div class="frequency-controls">
                <span class="frequency-toggle-label">Sort:</span>
                <div class="btn-segments" role="group" aria-label="Sort">
                    <button class="frequency-toggle-btn" data-sort="az" aria-pressed="${sortMode === 'az'}">A-Z</button>
                    <button class="frequency-toggle-btn" data-sort="freq" aria-pressed="${sortMode === 'freq'}">Frequency</button>
                </div>
            </div>`
    }

    /**
     * Attach sort toggle event listeners to frequency chart controls
     * @param {HTMLElement} chartElement - The .frequency-chart element
     * @param {Function} onSortChange - Callback when sort changes, receives (newSort, button)
     */
    function attachSortListeners(chartElement, onSortChange) {
        const sortButtons = chartElement.querySelectorAll('.frequency-toggle-btn')
        sortButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const newSort = e.target.dataset.sort
                window.DocsifyUtils.selectSegment(e.target)
                if (onSortChange) {
                    onSortChange(newSort, e.target)
                }
            })
        })
    }

    /**
     * Render a complete frequency chart into a container with event listeners
     * @param {HTMLElement} container - Container element to render chart into
     * @param {string} text - Text to analyse
     * @param {string} sortMode - 'az' or 'freq'
     * @param {number} height - Optional height in pixels for the chart
     * @param {Function} onSortChange - Optional callback when sort changes, receives (newSort)
     */
    function renderChart(container, text, sortMode = 'az', height = null, onSortChange = null) {
        const chartHTML = generateChartHTML(text, sortMode, height)
        container.innerHTML = chartHTML

        if (onSortChange) {
            const chartElement = container.querySelector('.frequency-chart')
            if (chartElement) {
                attachSortListeners(chartElement, onSortChange)
            }
        }
    }

    /**
     * analyse text and return frequency data
     * @param {string} text - Text to analyse
     * @returns {object} Analysis results { frequencies, total, unique, maxCount }
     */
    function analyseText(text) {
        const analyser = new FrequencyAnalyser(text)
        return {
            frequencies: analyser.frequencies,
            total: analyser.total,
            unique: Object.keys(analyser.frequencies).length,
            maxCount: analyser.getMaxCount()
        }
    }

    // -------------------------------------------------------------------------
    // Export to Global Scope
    // -------------------------------------------------------------------------

    window.FrequencyChart = {
        analyse: analyseText,
        generateChartHTML: generateChartHTML,
        renderChart: renderChart,
        attachSortListeners: attachSortListeners,
        FrequencyAnalyser: FrequencyAnalyser
    }

    // -------------------------------------------------------------------------
    // Frequency Visualizer
    // -------------------------------------------------------------------------

    class FrequencyVisualizer {
        constructor(container, initialText, initialSort, headerConfig) {
            this.container = container
            this.currentSort = initialSort || DEFAULT_SORT
            this.analyser = new FrequencyAnalyser(initialText)
            this.headerConfig = headerConfig || { show: true, title: null, subtitle: null }

            this.render()
            this.attachEventListeners()
            this.updateChart()
        }

        render() {
            // Clear the container first
            this.container.innerHTML = ''

            const defaultTitle = 'Letter Frequency Analysis'
            const defaultSubtitle = 'Counting the number of times each letter appears in a block of text.'
            const titleText = this.headerConfig.title ?? defaultTitle
            const subtitleText = this.headerConfig.subtitle !== null ? this.headerConfig.subtitle : (this.headerConfig.title !== null ? '' : defaultSubtitle)
            const headerHtml = this.headerConfig.show
                ? window.DocsifyUtils.pluginHeader('frequency', titleText, subtitleText, sortControlsHTML(this.currentSort))
                : ''

            // Create wrapper
            const wrapper = document.createElement('div')
            wrapper.className = 'plugin-wrapper frequency-wrapper'
            wrapper.innerHTML = `
                ${headerHtml}
                <div class="frequency-content">
                    <div class="frequency-input-section">
                        <textarea class="frequency-textarea" rows="8" placeholder="Enter text to analyse...">${this.analyser.text}</textarea>
                        <div class="frequency-stats">
                            <div class="frequency-stat">
                                <span class="frequency-stat-label">Total Letters:</span>
                                <span class="frequency-stat-value frequency-total">0</span>
                            </div>
                            <div class="frequency-stat">
                                <span class="frequency-stat-label">Unique Letters:</span>
                                <span class="frequency-stat-value frequency-unique">0</span>
                            </div>
                        </div>
                    </div>
                </div>
            `

            // Append wrapper to container
            this.container.appendChild(wrapper)
        }

        attachEventListeners() {
            // Text input
            const textarea = this.container.querySelector('.frequency-textarea')
            textarea.addEventListener('input', (e) => {
                this.analyser = new FrequencyAnalyser(e.target.value)
                this.updateChart()
            })

            // Sort buttons
            const sortButtons = this.container.querySelectorAll('.frequency-toggle-btn')
            sortButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const newSort = e.target.dataset.sort
                    if (newSort !== this.currentSort) {
                        this.currentSort = newSort
                        window.DocsifyUtils.selectSegment(e.target)
                        this.updateChart()
                    }
                })
            })
        }

        updateChart() {
            const chartContainer = this.container.querySelector('.frequency-content')
            const existingChart = chartContainer.querySelector('.frequency-chart')

            // Update stats
            this.container.querySelector('.frequency-total').textContent = this.analyser.total
            this.container.querySelector('.frequency-unique').textContent =
                Object.keys(this.analyser.frequencies).length

            // Generate the chart HTML (includes frequency-bars wrapper)
            // The sort toggle sits in the header when there is one
            const chartHTML = generateChartHTML(this.analyser.text, this.currentSort, null, !this.headerConfig.show)

            // Remove existing chart if present
            if (existingChart) {
                existingChart.remove()
            }

            // Insert new chart after input section
            const inputs = chartContainer.querySelector('.frequency-input-section')
            inputs.insertAdjacentHTML('afterend', chartHTML)

            // Attach event listeners to the new toggle buttons
            const newChart = chartContainer.querySelector('.frequency-chart')
            attachSortListeners(newChart, (newSort) => {
                if (newSort !== this.currentSort) {
                    this.currentSort = newSort
                    this.updateChart()
                }
            })
        }
    }

    // -------------------------------------------------------------------------
    // Plugin Registration
    // -------------------------------------------------------------------------

    // Store frequency element data before markdown processing
    const frequencyData = new Map()
    let elementCounter = 0

    function preprocessMarkdown(content) {
        // Match <frequency> elements and extract their content
        return content.replace(/<frequency([^>]*)>([\s\S]*?)<\/frequency>/g, (match, attrs, text) => {
            const id = `frequency-placeholder-${elementCounter++}`
            frequencyData.set(id, {
                text: text.trim(),
                attrs: attrs.trim()
            })
            // Replace with a placeholder that won't be affected by markdown parsing
            return `<frequency data-id="${id}"${attrs}></frequency>`
        })
    }

    function processFrequency() {
        window.DocsifyUtils.processBlocks('frequency', el => {
            // Get text from stored data if available, otherwise from element
            const dataId = el.getAttribute('data-id')
            let text = ''
            if (dataId && frequencyData.has(dataId)) {
                text = frequencyData.get(dataId).text
                frequencyData.delete(dataId) // Clean up
            } else {
                text = el.textContent.trim()
            }

            const sort = el.getAttribute('sort') || DEFAULT_SORT
            const headerConfig = window.DocsifyUtils.parseHeaderConfig(el)
            new FrequencyVisualizer(el, text, sort, headerConfig)
        }, { selector: '.markdown-section frequency' })
    }

    // -------------------------------------------------------------------------
    // Docsify Plugin Export
    // -------------------------------------------------------------------------

    var docsifyFrequency = function (hook) {
        hook.beforeEach(preprocessMarkdown)
        hook.doneEach(processFrequency)
    }

    window.DocsifyUtils.registerPlugin(docsifyFrequency)

})()
