/**
 * code-copy.js - Copy button on fenced code blocks and code runner editors.
 *
 * Every code block gets a bare copy icon (a button) at its bottom right, shown on
 * hover or keyboard focus (always on touch screens). A click copies the code
 * and confirms with a toast. Scratch blocks are skipped: they render as blocks,
 * not text. Styles in coding/code-copy.css.
 *
 * Widgets that build their own code (Python / JS / Kotlin / SQL runners, web playground, PRIMM, ERD) add
 * theirs, e.g. copying what's in an editor now:
 *   window.CodeCopy?.addButton(cm.getWrapperElement(), () => cm.getValue(), 'python')
 */

(function () {
    // Kotlin Playground keeps the <pre> around its editor, which gets its own icon (kotlin-runner.js)
    const SELECTOR = '.markdown-section pre[data-lang]:not([data-lang^="scratch"], .kotlin-run pre)'

    async function copyText(text, lang) {
        try {
            await navigator.clipboard.writeText(text)
            window.DocsifyUtils.toast({ title: 'Copied', message: `${lang} code copied to the clipboard`, type: 'good' })
        } catch (err) {
            window.DocsifyUtils.toast({ title: 'Copy failed', message: 'Select the code and press Ctrl+C instead', type: 'error' })
        }
    }

    // container must be positioned (relative): the icon sits at its bottom right
    function addButton(container, getText, lang) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'code-copy'
        button.setAttribute('aria-label', 'Copy code')
        button.title = 'Copy code'
        button.addEventListener('click', () => copyText(getText(), lang))
        container.append(button)
    }

    const docsifyCodeCopy = function (hook) {
        hook.doneEach(function () {
            window.DocsifyUtils.processBlocks('code-copy', pre => {
                const code = pre.querySelector('code')
                if (code) addButton(pre, () => code.textContent, pre.dataset.lang)
            }, { selector: SELECTOR })
        })
    }

    window.CodeCopy = { addButton }
    window.DocsifyUtils.registerPlugin(docsifyCodeCopy)
})()
