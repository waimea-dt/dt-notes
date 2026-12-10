/**
 * docsify-kotlin-runner.js - Handles runnable Kotlin code blocks using Kotlin Playground API.
 *
 * Usage in markdown:
 *   ```kotlin run   →  editable, runnable Kotlin block
 */


(function () {
    const DEFAULT_SIMULATED_INPUTS = ['Alex', 'Smith', '25', '49.99', 'yes', '5', 'London', '42', 'hello', '100']

    function preprocessKotlinRunnableCode(body, inputAttr) {
        let processedBody = body || ''

        // main() is not there?
        if (!/fun\s+main\s*\(/.test(processedBody)) {
            // Inject simulated input if readln() / readlnOrNull() is used
            const hasReadln = /readln(?:OrNull)?\(\)/.test(processedBody)
            let preamble = 'import kotlin.math.*\n'
            if (hasReadln) {
                // Use per-snippet input="..." values, or fall back to defaults
                const simulatedInputs = inputAttr
                    ? inputAttr.split(',').map(s => s.trim())
                    : DEFAULT_SIMULATED_INPUTS

                // 'null' entries become Kotlin null; everything else is a quoted string
                const inputList = simulatedInputs.map(s => s === 'null' ? 'null' : `"${s}"`).join(', ')

                // Shadow stdlib readln/readlnOrNull with a queue-based simulation.
                preamble +=
                    `private val __inputs = ArrayDeque<String?>(listOf(${inputList}))\n` +
                    `private fun readln(): String { val v = __inputs.removeFirstOrNull() ?: ""; println(v); return v }\n` +
                    `private fun readlnOrNull(): String? { val v = __inputs.removeFirstOrNull(); if (v != null) println(v) else println("(null)"); return v }\n`
            }

            // Append ';' to lines ending with bare '?' to prevent CodeMirror Kotlin mode
            // from treating them as incomplete expressions and mis-indenting the next line.
            // The semicolons are stripped back out after the first render (see below).
            processedBody = processedBody.replace(/^(\s*var\s+\w+\s*:\s*[\w<>.]+\?)\s*$/gm, '$1;')

            processedBody = preamble + 'fun main() {\n//sampleStart\n' + processedBody + '\n//sampleEnd\n}\n'
        }

        return processedBody
    }

    function stripInjectedSemicolons(root = document) {
        root.querySelectorAll('.kotlin-run .CodeMirror').forEach(function (cmEl) {
            const cm = cmEl.CodeMirror
            if (!cm) return
            const doc = cm.getDoc()
            for (let i = 0; i < doc.lineCount(); i++) {
                const line = doc.getLine(i)
                // Only touch lines matching the pattern we created: `var x: Type?;`
                if (line && /^\s*var\s+\w+\s*:\s*[\w<>.]+\?;\s*$/.test(line)) {
                    doc.replaceRange(
                        line.replace(/;\s*$/, ''),
                        { line: i, ch: 0 },
                        { line: i, ch: line.length }
                    )
                }
            }
        })
    }

    // Kotlin Playground's bundled CodeMirror has no active-line add-on: mark the cursor's line
    // with the add-on's class, which codemirror.css styles while the editor has focus.
    // shortcut: one cursor only, no multi-selection; use the add-on if the bundle ever ships it
    function trackActiveLine(cm) {
        const CLASS = 'CodeMirror-activeline-background'
        let active = null
        const update = () => {
            if (active) cm.removeLineClass(active, 'background', CLASS)
            active = cm.addLineClass(cm.getCursor().line, 'background', CLASS)
        }
        cm.on('cursorActivity', update)
        update()
    }

    // The editor only holds the editable part of the code (Kotlin Playground keeps the
    // hidden prefix/suffix separately), so the whole editor value can be saved, restored and copied.
    function bindKotlinEditors(containers) {
        containers.forEach(function (container) {
            const cm = container?.querySelector('.CodeMirror')?.CodeMirror
            if (!cm) return
            trackActiveLine(cm)
            window.DocsifyPersist?.bindEditor(cm, { el: container, type: 'kotlin' })
            window.CodeCopy?.addButton(cm.getWrapperElement(), () => cm.getValue(), 'kotlin')
        })
    }

    // No playground: show just the student's code, without the wrapper and the injected semicolons
    function showPlainCode(codeBlock) {
        const code = codeBlock.textContent
        const sample = code.match(/\/\/sampleStart\n([\s\S]*?)\n\/\/sampleEnd/)
        codeBlock.textContent = (sample ? sample[1] : code).replace(/^(\s*var\s+\w+\s*:\s*[\w<>.]+\?);$/gm, '$1')
        window.Prism?.highlightElement(codeBlock)
        codeBlock.classList.remove('kotlin-runner-target')
    }

    function initKotlinRunnerBlocks(root = document) {
        const kotlinCodeSelector = '.kotlin-run pre code.lang-kotlin, .kotlin-run pre code.language-kotlin'
        const kotlinContainers = []
        const kotlinCodeBlocks = window.DocsifyUtils.processBlocks('kotlin', codeBlock => {
            codeBlock.dataset.kotlinRunnerInitialized = 'true'
            codeBlock.classList.add('kotlin-runner-target')
            codeBlock.setAttribute('theme', 'dt-notes')   // the site's CodeMirror theme
            codeBlock.setAttribute('data-autocomplete', 'true')
            // codeBlock.setAttribute('lines', 'true')
            codeBlock.setAttribute('match-brackets', 'true')
            // Kotlin Playground replaces the code block, so remember its container now
            kotlinContainers.push(codeBlock.closest('.kotlin-run'))
        }, {
            root,
            selector: kotlinCodeSelector,
            processedClass: 'kotlin-runner-processed'
        })

        if (!kotlinCodeBlocks.length) return

        // Mark all containers up front so each one's position under its heading is known
        kotlinContainers.forEach(container => { if (container) container.dataset.persistType = 'kotlin' })

        // Kotlin Playground is loaded on demand - only pages with runnable Kotlin pay for it
        window.DocsifyUtils.loadLibrary('kotlin').then(function () {
            // The page may have changed while the library was downloading
            if (!kotlinCodeBlocks[0].isConnected) return
            return KotlinPlayground('.kotlin-runner-target').then(function () {
                kotlinCodeBlocks.forEach(function (codeBlock) {
                    codeBlock.classList.remove('kotlin-runner-target')
                })
                stripInjectedSemicolons(root)
                bindKotlinEditors(kotlinContainers)
                // Without kotlinlang.org's compiler list the playground builds the editor but no Run button
                kotlinContainers
                    .filter(container => container && !container.querySelector('.run-button'))
                    .forEach(container => window.DocsifyUtils.showLoadError(container, 'The Kotlin runner'))
            })
        }).catch(function (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
                kotlinCodeBlocks.forEach(codeBlock => codeBlock.classList.remove('kotlin-runner-target'))
                return
            }
            console.error('Kotlin runner failed to load', err)
            kotlinCodeBlocks.forEach(showPlainCode)
            kotlinContainers.forEach(container => window.DocsifyUtils.showLoadError(container, 'The Kotlin runner'))
        })
    }

    var docsifyKotlinRunner = function (hook) {

        // Transform opt-in markers in raw markdown before rendering
        hook.beforeEach(function (content) {
            content = content.replace(
                // Match runnable code blocks, with optional input="..." attribute
                /^```kotlin\s+run(?:\s+input="([^"]*)")?\r?\n([\s\S]*?)^```/gm,
                // And wrap code with fun main() {...} if needed
                function (match, inputAttr, body) {
                    body = preprocessKotlinRunnableCode(body, inputAttr)
                    return '<div class="kotlin-run">\n\n```kotlin\n' + body + '```\n\n</div>'
                }
            )
            return content
        })

        // Launcher code runner for runnable code blocks
        hook.doneEach(function () {
            initKotlinRunnerBlocks(document)
        })
    }

    window.docsifyKotlinRunner = window.docsifyKotlinRunner || {}
    window.docsifyKotlinRunner.init = initKotlinRunnerBlocks
    window.docsifyKotlinRunner.preprocess = preprocessKotlinRunnableCode

    window.DocsifyUtils.registerPlugin(docsifyKotlinRunner)
})()

