/**
 * docsify-primm.js - PRIMM (Predict, Run, Investigate, Modify, Make) learning widget
 *
 * PRIMM is a five-step code learning pedagogy:
 * 1. Predict - Students predict what code will do
 * 2. Run - Execute the code to verify predictions
 * 3. Investigate - Explore and understand the code
 * 4. Modify - Make changes to understand behavior
 * 5. Make - Create new code from scratch
 *
 * This plugin implements steps 1-2 (Predict and Run):
 * - Display syntax-highlighted code
 * - Allow students to make a prediction
 * - Save prediction (locks further editing)
 * - Run code to see actual output
 *
 * Usage in markdown:
 *   <primm language="python">
 *   a = 10
 *   b = 5
 *   c = a + b
 *   print(c)
 *   </primm>
 *
 * Attributes:
 *   - language: "python", "kotlin" or "js" (default: python)
 *   - header: "true" or "false" (default: true)
 *   - title: custom header title text
 *   - sub-title: custom header subtitle text
 *
 * Or with JavaScript (runs in the browser, no external service):
 *   <primm language="js">
 *   console.log("Hello")
 *   </primm>
 *
 * Or with Kotlin:
 *   <primm language="kotlin">
 *   fun main() {
 *       println("Hello")
 *   }
 *   </primm>
 */

(function () {
    const { generateId, escapeHtml: escapeHtmlStrict, parseHeaderConfig } = window.DocsifyUtils

    const SVG_ICONS = {
        check: '<svg class="no-zoom" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentcolor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    }

    const LANGUAGE_ALIASES = { javascript: 'js' }

    const FENCED_BLOCK_REGEX = /```([a-zA-Z0-9_+-]+)?\s*\n([\s\S]*?)\n```/

    const UI_TEXT = {
        title: 'PRIMM: Predict & Run',
        subtitle: '',
        predict: 'What do you predict this code will do?',
        predictionsPlaceholder: 'Type your prediction here...',
        savePrediction: 'Save Prediction',
        statusWaiting: 'Waiting for your prediction...',
        observationsPlaceholder: 'Type your observations here...',
        statusSaved: 'Predication saved. Now run the code...',
        statusReflect: 'Was your prediction correct?',
        statusUnavailable: 'Runner unavailable',
    }

    class PrimmWidget {
        constructor(el) {
            this.el = el
            const fallbackLanguage = (el.getAttribute('language') || 'python').toLowerCase()
            const parsedContent = this.parseContent(el, fallbackLanguage)
            this.language = LANGUAGE_ALIASES[parsedContent.language] ?? parsedContent.language
            this.code = parsedContent.code
            this.headerConfig = parseHeaderConfig(el)
            this.predictionSaved = false
            this.codeBlockEl = null
            this.predictionInputEl = null
            this.predictionOutputEl = null
            this.savePredictionButtonEl = null
            this.statusEl = null
            this.runnerInitialised = false
            this.runnerOutputObserver = null

            this.render()
            this.bindEvents()
            this.bindPersistence()
        }

        // The saved prediction text is restored by re-saving it (which locks the widget and
        // starts the runner); resetting rebuilds the widget back to its unsaved state.
        bindPersistence() {
            const persisted = window.DocsifyPersist?.bindCustom({
                el: this.el,
                type: 'primm',
                original: '',
                read: () => (this.predictionSaved
                    ? JSON.stringify({ prediction: this.predictionOutputEl.textContent, observations: this.observationsInputEl.value })
                    : ''),
                write: value => {
                    if (value) {
                        const { prediction, observations } = this.parseSaved(value)
                        this.predictionInputEl.value = prediction
                        this.savePrediction()
                        if (observations) {
                            this.observationsInputEl.value = observations
                            this.showObservations()
                        }
                    } else {
                        this.resetWidget()
                    }
                },
            })
            this.persisted = persisted
            this.persistSave = persisted?.save
            this.addPersistActions()
        }

        // The saved prediction's Reset (the whole widget: the observations belong to it) and the
        // observations' Clear, each with the saved-work dot (core/persist.js). Again after each render.
        addPersistActions() {
            const persist = window.DocsifyPersist
            if (!persist || !this.persisted) return

            this.updatePredictionActions = persist.addFieldActions(this.predictionOutputEl, this.persisted, {
                edited: () => this.predictionSaved,
                action: 'reset',
                label: 'Reset prediction',
                title: 'Prediction reset',
            })

            const observations = this.observationsInputEl
            persist.addFieldActions(observations, {
                read: () => observations.value,
                reset: () => { observations.value = ''; this.persistSave() },
                restore: value => { observations.value = value; this.persistSave() },
            }, { edited: () => observations.value !== '' })
        }

        // Older saves were the plain prediction string
        parseSaved(value) {
            try {
                const data = JSON.parse(value)
                if (data && typeof data.prediction === 'string') return data
            } catch { /* plain string */ }
            return { prediction: value, observations: '' }
        }

        resetWidget() {
            this.runnerOutputObserver?.disconnect()
            this.runnerOutputObserver = null
            this.predictionSaved = false
            this.runnerInitialised = false
            this.render()
            this.bindEvents()
            this.addPersistActions()
        }

        render() {
            const language = this.language
            const codeId = generateId('primm-code')
            const predictionId = generateId('primm-pred')

            const escapedCode = this.escapeHtml(this.code)

            const titleText = this.headerConfig.title ?? UI_TEXT.title
            const subtitleText = this.headerConfig.subtitle !== null ? this.headerConfig.subtitle : UI_TEXT.subtitle

            const html = `
                <div class="plugin-wrapper primm-wrapper">
                    ${this.headerConfig.show ? window.DocsifyUtils.pluginHeader('primm', titleText, subtitleText) : ''}

                    <div class="primm-body">
                        <!-- Code Display Section -->
                        <div class="primm-section primm-code-section">
                            <div class="primm-code-display">
                                <pre id="${codeId}" class="primm-code language-${language}"><code class="language-${language}">${escapedCode}</code></pre>
                            </div>
                        </div>

                        <!-- Prediction Section -->
                        <div class="primm-section primm-prediction-section">
                            <div class="primm-prediction-prompt">
                                <label for="${predictionId}" class="primm-label">${UI_TEXT.predict}</label>
                                <textarea
                                    id="${predictionId}"
                                    class="primm-prediction-input"
                                    placeholder="${UI_TEXT.predictionsPlaceholder}"
                                    spellcheck="false"
                                ></textarea>
                                <pre class="primm-prediction-output" style="display: none;"></pre>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="primm-actions">
                            <button class="primm-btn primm-save-btn btn-save">
                                <span>${UI_TEXT.savePrediction}</span>
                            </button>
                        </div>

                        <!-- Status -->
                        <p class="primm-status" data-status="waiting">${UI_TEXT.statusWaiting}</p>

                        <!-- Observations (shown after run) -->
                        <textarea
                            class="primm-observations-input"
                            placeholder="${UI_TEXT.observationsPlaceholder}"
                            spellcheck="false"
                            hidden
                        ></textarea>
                    </div>
                </div>
            `

            this.el.innerHTML = html

            // Cache DOM elements
            this.codeBlockEl = this.el.querySelector('.primm-code')
            this.predictionInputEl = this.el.querySelector('.primm-prediction-input')
            this.predictionOutputEl = this.el.querySelector('.primm-prediction-output')
            this.observationsInputEl = this.el.querySelector('.primm-observations-input')
            this.savePredictionButtonEl = this.el.querySelector('.primm-save-btn')
            this.statusEl = this.el.querySelector('.primm-status')
            window.CodeCopy?.addButton(this.codeBlockEl, () => this.code, language)

            // Apply syntax highlighting if Prism is available
            if (window.Prism) {
                setTimeout(() => {
                    Prism.highlightElement(this.codeBlockEl.querySelector('code'))
                }, 0)
            }
        }

        escapeHtml(text) {
            return escapeHtmlStrict(text)
        }

        getLanguageFromCodeClass(codeEl) {
            if (!codeEl || !codeEl.className) return null

            const classMatch = codeEl.className.match(/(?:^|\s)(?:lang|language)-([a-zA-Z0-9_+-]+)(?:\s|$)/)
            return classMatch ? classMatch[1].toLowerCase() : null
        }

        parseContent(el, fallbackLanguage) {
            const codeEl = el.querySelector('pre code[class*="language-"], pre code[class*="lang-"]')

            if (codeEl) {
                return {
                    language: this.getLanguageFromCodeClass(codeEl) || fallbackLanguage,
                    code: (codeEl.textContent || '').replace(/\r\n?/g, '\n').trim().replace(/^\s+/, ''),
                }
            }

            const normalised = (el.textContent || '').replace(/\r\n?/g, '\n').trim()
            const fencedMatch = normalised.match(FENCED_BLOCK_REGEX)

            if (fencedMatch) {
                const fencedLanguage = (fencedMatch[1] || fallbackLanguage).toLowerCase()
                const fencedCode = (fencedMatch[2] || '').replace(/^\s+/, '')
                return {
                    language: fencedLanguage,
                    code: fencedCode,
                }
            }

            return {
                language: fallbackLanguage,
                code: normalised.replace(/^\s+/, ''),
            }
        }

        bindEvents() {
            this.savePredictionButtonEl.addEventListener('click', () => this.savePrediction())
            this.observationsInputEl.addEventListener('input', () => this.persistSave?.())
        }

        showObservations() {
            this.runnerOutputObserver?.disconnect()
            this.runnerOutputObserver = null
            this.setStatus(UI_TEXT.statusReflect, 'reflect')
            this.observationsInputEl.hidden = false
        }

        setStatus(message, state, showCheck = false) {
            if (!this.statusEl) return

            if (showCheck) {
                this.statusEl.innerHTML = `${SVG_ICONS.check}<span>${this.escapeHtml(message)}</span>`
            } else {
                this.statusEl.textContent = message
            }

            this.statusEl.dataset.status = state
        }

        watchForRunnerOutput(container) {
            if (!container || this.runnerOutputObserver) return

            this.runnerOutputObserver = new MutationObserver(() => {
                const outputNodes = container.querySelectorAll('codapi-output, .js-run-output, .output-wrapper, .code-output, .standard-output')
                const hasOutput = Array.from(outputNodes).some((node) => {
                    const text = (node.textContent || '').trim()
                    if (!text) return false

                    if (node.matches('codapi-output, .js-run-output')) {
                        return !node.hasAttribute('hidden')
                    }

                    return true
                })

                if (!hasOutput) return

                this.showObservations()
            })

            this.runnerOutputObserver.observe(container, {
                childList: true,
                subtree: true,
                characterData: true,
                attributes: true,
                attributeFilter: ['hidden'],
            })
        }

        savePrediction() {
            const prediction = this.predictionInputEl.value.trim()

            if (!prediction) {
                alert('Please enter a prediction before saving.')
                return
            }

            this.predictionSaved = true

            // Hide input, show saved prediction text directly
            this.predictionInputEl.style.display = 'none'
            this.predictionOutputEl.style.display = 'block'
            this.predictionOutputEl.textContent = prediction

            // Hide save and hand code block off to existing language runner
            this.savePredictionButtonEl.hidden = true

            if (this.activateLanguageRunner()) {
                this.setStatus(UI_TEXT.statusSaved, 'saved', true)
            } else {
                this.setStatus(UI_TEXT.statusUnavailable, 'unavailable')
            }

            this.persistSave?.()
            this.updatePredictionActions?.()
        }

        activateLanguageRunner() {
            if (this.runnerInitialised) return true
            if (!this.codeBlockEl) return false

            if (this.language === 'python') {
                return this.activatePythonRunner()
            }

            if (this.language === 'kotlin') {
                return this.activateKotlinRunner()
            }

            if (this.language === 'js') {
                return this.activateJsRunner()
            }

            return false
        }

        activatePythonRunner() {
            if (!window.docsifyPythonRunner || typeof window.docsifyPythonRunner.init !== 'function') {
                return false
            }

            const codeDisplay = this.el.querySelector('.primm-code-display')
            if (!codeDisplay) return false

            codeDisplay.classList.add('codapi-runner')

            if (!codeDisplay.querySelector('codapi-snippet[sandbox="python"][editor="external"]')) {
                const snippet = document.createElement('codapi-snippet')
                snippet.setAttribute('engine', 'wasi')
                snippet.setAttribute('sandbox', 'python')
                snippet.setAttribute('editor', 'external')
                codeDisplay.appendChild(snippet)
            }

            window.docsifyPythonRunner.init(codeDisplay)
            this.watchForRunnerOutput(codeDisplay)
            this.runnerInitialised = true
            return true
        }

        activateJsRunner() {
            if (!window.docsifyJsRunner || typeof window.docsifyJsRunner.init !== 'function') {
                return false
            }

            const codeDisplay = this.el.querySelector('.primm-code-display')
            const codeSection = this.el.querySelector('.primm-code-section')
            if (!codeDisplay || !codeSection) return false

            // init() searches descendants of its root, so pass the parent section
            codeDisplay.classList.add('js-run')
            window.docsifyJsRunner.init(codeSection)
            this.watchForRunnerOutput(codeDisplay)
            this.runnerInitialised = true
            return true
        }

        activateKotlinRunner() {
            if (!window.docsifyKotlinRunner || typeof window.docsifyKotlinRunner.init !== 'function') {
                return false
            }

            const codeSection = this.el.querySelector('.primm-code-section')
            if (!codeSection) return false

            const preprocessor = window.docsifyKotlinRunner.preprocess
            if (typeof preprocessor === 'function') {
                const transformed = preprocessor(this.code)
                this.code = transformed

                const codeEl = this.codeBlockEl ? this.codeBlockEl.querySelector('code') : null
                if (codeEl) {
                    codeEl.textContent = transformed
                    if (window.Prism) {
                        Prism.highlightElement(codeEl)
                    }
                }
            }

            codeSection.classList.add('kotlin-run')
            window.docsifyKotlinRunner.init(codeSection)
            this.watchForRunnerOutput(codeSection)
            this.runnerInitialised = true
            return true
        }

    }

    function processPrimm() {
        window.DocsifyUtils.processBlocks('primm', el => new PrimmWidget(el), { selector: '.markdown-section primm' })
    }

    function docsifyPrimm(hook) {
        hook.doneEach(processPrimm)
    }

    window.DocsifyUtils.registerPlugin(docsifyPrimm)
})()
