/**
 * code-copy.js - The top-right actions group on fenced code blocks and code editors: language label and Copy.
 *
 * At rest the group shows only the language label. On hover or keyboard focus (always on touch
 * screens) it becomes a pill with a Copy button, always the right-most button. A click copies
 * the code and the button says "Copied" for 2 seconds. Scratch blocks are skipped: they render
 * as blocks, not text. Styles in coding/code-copy.css.
 *
 * Widgets that build their own code (Python / JS / Kotlin / SQL runners, web playground, PRIMM, ERD) add
 * theirs, e.g. copying what's in an editor now:
 *   window.CodeCopy?.addButton(cm.getWrapperElement(), () => cm.getValue(), 'python')
 *
 * Other plugins put their own buttons in the same group (core/persist.js: the saved dot and Reset):
 *   window.CodeCopy?.actions(host)   - the host's group, made if it has none
 * or add a labelled button that only shows with the pill (e.g. the ERD's downloads); its class sets
 * the icon (--code-actions-icon):
 *   window.CodeCopy?.addAction(host, 'Download SVG', onClick, 'erd-download')
 * and name a language as the label does (css -> CSS, py -> Python):
 *   window.CodeCopy?.langName(lang)
 */

(function () {
    // Kotlin Playground keeps the <pre> around its editor, which gets its own icon (kotlin-runner.js)
    const SELECTOR = '.markdown-section pre[data-lang]:not([data-lang^="scratch"], .kotlin-run pre)'
    const COPIED_MS = 2000

    // Display names for fence languages, for the label and tooltips; any other shows as written
    const LANG_NAMES = {
        bash: 'Bash', cpp: 'C++', csharp: 'C#', css: 'CSS', html: 'HTML', java: 'Java',
        javascript: 'JavaScript', jinja2: 'Jinja', js: 'JavaScript', json: 'JSON', kotlin: 'Kotlin',
        markdown: 'Markdown', md: 'Markdown', php: 'PHP', powershell: 'PowerShell', pseudo: 'PseudoCode',
        py: 'Python', python: 'Python', sql: 'SQL', text: 'Text', typescript: 'TypeScript', yaml: 'YAML',
    }
    const langName = lang => LANG_NAMES[lang.toLowerCase()] ?? lang

    // host must be positioned (relative): the group sits at its top right
    function actions(host) {
        const existing = host.querySelector(':scope > .code-actions')
        if (existing) return existing

        const group = document.createElement('div')
        group.className = 'code-actions'
        host.classList.add('code-actions-host')
        host.append(group)
        return group
    }

    async function copyText(group, status, text) {
        try {
            await navigator.clipboard.writeText(text)
        } catch {
            window.DocsifyUtils.toast({ title: 'Copy failed', message: 'Select the code and press Ctrl+C instead', type: 'error' })
            return
        }
        group.classList.add('is-copied')
        status.textContent = 'Copied'
        clearTimeout(group.copiedTimer)
        group.copiedTimer = setTimeout(() => {
            group.classList.remove('is-copied')
            status.textContent = ''
        }, COPIED_MS)
    }

    function addButton(host, getText, lang) {
        const group = actions(host)
        if (lang) {
            const label = document.createElement('span')
            label.className = 'code-actions-lang'
            label.textContent = langName(lang)
            group.prepend(label)
        }

        const button = addAction(host, '', () => copyText(group, button.firstChild, getText()), 'code-copy')
        const name = lang ? `Copy ${langName(lang)} code` : 'Copy code'
        button.dataset.tooltip = name
        button.setAttribute('aria-label', name)
        button.innerHTML = '<span class="code-copy-status" aria-live="polite"></span>'
    }

    // A button in the host's group, after any already there; returns it
    function addAction(host, label, onClick, className) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = `code-actions-button ${className}`
        button.textContent = label
        button.addEventListener('click', onClick)
        actions(host).append(button)
        return button
    }

    const docsifyCodeCopy = function (hook) {
        hook.doneEach(function () {
            window.DocsifyUtils.processBlocks('code-copy', pre => {
                const code = pre.querySelector('code')
                if (code) addButton(pre, () => code.textContent, pre.dataset.lang)
            }, { selector: SELECTOR })
        })
    }

    window.CodeCopy = { addButton, addAction, actions, langName }
    window.DocsifyUtils.registerPlugin(docsifyCodeCopy)
})()
