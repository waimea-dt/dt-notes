/**
 * persist.js - Saves user-edited answers and code in localStorage so they survive a page refresh.
 *
 * Exposes window.DocsifyPersist for other plugins:
 *   bindField(el, type)           - Persist a textarea / input / checkbox
 *   bindCustom({ el, type, original, read, write }) - Persist a widget with its own state;
 *                                   returns { save, reset, restore }: call save after each change.
 *   bindEditor(cm, options)       - Persist a CodeMirror editor
 *   addFieldActions(field, item, { edited, action, label, title }) - A field's dot and Clear / Reset
 *                                   in a custom widget; item: { read, reset, restore } (e.g. from
 *                                   bindCustom); action 'clear' (default) or 'reset'. Returns update().
 *
 * bindEditor options: { el, type, sub, original, read, write }
 *   el       - Element used to locate the editor on the page (nearest prior heading + index)
 *   type     - Kind of editor, e.g. 'playground', 'python'
 *   sub      - Optional sub-key when one el holds several editors, e.g. 'html'
 *   original - Page version of the code (default: cm.getValue())
 *   read / write - Override how the value is read/written (default: cm.getValue / cm.setValue)
 *
 * Storage key: dtnotes:<route>:<heading-id>-<type>-<index>[-<sub>]
 *   e.g. dtnotes:courses-200dtd-kaplay-week1-lesson1:ghost-parade-playground-1-js
 *   <index> counts same-type elements since the nearest prior heading, so keys survive
 *   edits and additions elsewhere on the page.
 *
 * Behaviour:
 *   - Saved values only restore if the page version they were based on is unchanged.
 *   - Values equal to the page version are not stored.
 *   - Edited elements get the .persist-edited class, and an amber dot ("has your saved work", with
 *     a tooltip and label) beside their reset button:
 *       - Editors: dot and Reset in the editor's top-right group (coding/code-copy.js), in place of
 *         the language label.
 *       - Text fields: dot and Clear (✕) inside the field's top-right / right end. Checkboxes get neither.
 *   - A single Reset / Clear acts at once and offers Undo in a toast.
 *   - A pill at the top right of the page (beside the breadcrumb) shows while anything is edited:
 *     dot, "N saved" and a reset icon. It opens a dialog to reset the whole page; a toast then offers Undo.
 *   - Toasts: Restored (once per page visit, when saved edits come back) and Not saved (once per
 *     session, when storage is blocked or full).
 */

(function () {
    const STORAGE_PREFIX = 'dtnotes:'
    const EDITED_CLASS = 'persist-edited'
    const HEADING_SELECTOR = 'h1,h2,h3,h4,h5,h6'
    const PAGE_BUTTON_CLASS = 'persist-page'
    const DOT_TEXT = 'Edited: your changes are saved on this device'

    // Everything tracked on the current page, so the page reset can reset it live
    const registry = new Set()

    const storage = (() => {
        try { return window.localStorage } catch { return null }
    })()

    // Toasts shown once: restored edits once per page visit, a failed save once per session
    let restoredShown = false
    let saveFailedShown = false
    window.addEventListener('hashchange', () => { restoredShown = false })

    // -------------------------------------------------------------------------
    // Storage
    // -------------------------------------------------------------------------

    function readRecord(storageKey) {
        try { return JSON.parse(storage?.getItem(storageKey)) } catch { return null }
    }

    function writeRecord(storageKey, record) {
        try {
            storage.setItem(storageKey, JSON.stringify(record))
        } catch {
            // Storage blocked or full: say so once, not on every keystroke
            if (saveFailedShown) return
            saveFailedShown = true
            window.DocsifyUtils?.toast({ title: 'Not saved', message: 'Your browser won\'t store edits, so they\'ll be lost on refresh', type: 'error' })
        }
    }

    function removeRecord(storageKey) {
        try { storage?.removeItem(storageKey) } catch { /* ignore */ }
    }

    function removeRecordsWithPrefix(prefix) {
        if (!storage) return
        try {
            Object.keys(storage)
                .filter(key => key.startsWith(prefix))
                .forEach(key => storage.removeItem(key))
        } catch { /* ignore */ }
    }

    // -------------------------------------------------------------------------
    // Keys
    // -------------------------------------------------------------------------

    function slugify(text) {
        return String(text).trim().toLowerCase().replace(/\s+/g, '-')
    }

    // Short, stable fingerprint of the page version of a value (djb2)
    function hashValue(value) {
        const text = JSON.stringify(value)
        let hash = 5381
        for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0
        return (hash >>> 0).toString(36)
    }

    function getRouteKey() {
        const raw = location.hash.startsWith('#/') ? location.hash.slice(1) : location.pathname
        let path = raw.split('?')[0]
        try { path = decodeURIComponent(path) } catch { /* keep raw */ }
        return slugify(path.replace(/\.md$/i, '').replace(/^\/+|\/+$/g, '').replace(/\//g, '-')) || 'home'
    }

    // Nearest prior heading id, and 1-based index of el among same-type elements since that
    // heading. el must already carry data-persist-type so the walk below stops at it.
    function locate(el, type) {
        const root = el.closest('.markdown-section') ?? document
        let heading = 'top'
        let index = 0

        for (const node of root.querySelectorAll(`${HEADING_SELECTOR},[data-persist-type="${type}"]`)) {
            if (node === el) break
            if (node.matches(HEADING_SELECTOR)) {
                heading = node.id || slugify(node.textContent)
                index = 0
            } else {
                index++
            }
        }

        return { heading, index: index + 1 }
    }

    function buildKey(el, type, sub) {
        el.dataset.persistType = type
        const { heading, index } = locate(el, type)
        const parts = [heading, type, index, sub].filter(part => part !== undefined && part !== '')
        return `${STORAGE_PREFIX}${getRouteKey()}:${parts.join('-')}`
    }

    // -------------------------------------------------------------------------
    // Tracking
    // -------------------------------------------------------------------------

    // kind: 'editor' or 'answer', for the page pill's summary
    function track({ el, type, sub, original, read, write, indicator = el, kind = 'answer' }) {
        const storageKey = buildKey(el, type, sub)
        const base = hashValue(original)
        const isOriginal = value => JSON.stringify(value) === JSON.stringify(original)
        const markEdited = edited => {
            indicator.classList.toggle(EDITED_CLASS, edited)
            updatePageButton()
        }

        const saved = readRecord(storageKey)
        if (saved?.base === base && !isOriginal(saved.value)) {
            write(saved.value)
            markEdited(true)
            showRestored()
        } else if (saved) {
            removeRecord(storageKey)
        }

        const save = () => {
            const value = read()
            if (isOriginal(value)) {
                removeRecord(storageKey)
                markEdited(false)
            } else {
                writeRecord(storageKey, { value, base })
                markEdited(true)
            }
        }

        const reset = () => {
            write(original)
            removeRecord(storageKey)
            markEdited(false)
        }

        // Undo: put back a value read before a reset
        const restore = value => {
            write(value)
            save()
        }

        const item = { indicator, kind, read, save, reset, restore }
        registry.add(item)
        ensurePageButton(el)
        updatePageButton()

        return item
    }

    function showRestored() {
        if (restoredShown) return
        restoredShown = true
        window.DocsifyUtils?.toast({ title: 'Restored', message: 'This page has your saved work. Reset it with the button at top-right', icon: 'history' })
    }

    // Resets one item at once; the toast's Undo puts it back
    function resetWithUndo(item, title, focus) {
        const value = item.read()
        item.reset()
        focus()
        window.DocsifyUtils?.toast({
            title,
            icon: 'rotate-ccw',
            action: { label: 'Undo', icon: 'undo-2', onClick: () => { item.restore(value); focus() } },
        })
    }

    // -------------------------------------------------------------------------
    // Dot and reset buttons
    // -------------------------------------------------------------------------

    function createDot() {
        const dot = document.createElement('span')
        dot.className = 'persist-dot'
        dot.setAttribute('role', 'img')
        dot.setAttribute('aria-label', DOT_TEXT)
        dot.dataset.tooltip = DOT_TEXT
        return dot
    }

    function createActionButton(className, label, onClick) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = `persist-action ${className}`
        button.dataset.tooltip = label
        button.setAttribute('aria-label', label)
        button.addEventListener('click', onClick)
        return button
    }

    // A positioned box around a text field, to hold its dot and Clear
    function wrapField(el) {
        const wrap = document.createElement('span')
        wrap.className = `persist-field persist-field-${el.localName}`
        el.before(wrap)
        wrap.append(el)
        return wrap
    }

    // The dot and a Clear (✕) or Reset (↺) button, inside a wrapped field's corner
    function appendFieldActions(wrap, field, item, { action = 'clear', label = 'Clear answer', title = 'Answer cleared' } = {}) {
        const actions = document.createElement('span')
        actions.className = 'persist-actions'
        actions.append(createDot(), createActionButton(`persist-${action}`, label, () => resetWithUndo(item, title, () => field.focus())))
        wrap.append(actions)
    }

    function bindField(el, type) {
        if (el.dataset.persistBound) return
        el.dataset.persistBound = 'true'

        const isCheckbox = el.type === 'checkbox'
        const indicator = isCheckbox ? el : wrapField(el)
        const item = track({
            el,
            type,
            indicator,
            original: isCheckbox ? el.defaultChecked : el.defaultValue,
            read: () => isCheckbox ? el.checked : el.value,
            write: value => { isCheckbox ? (el.checked = value) : (el.value = value) },
        })

        el.addEventListener(isCheckbox ? 'change' : 'input', item.save)
        // no dot or Clear beside a tick box: too busy
        // shortcut: fields start empty (form-fields.js), so Clear; one with starting text would want Reset
        if (!isCheckbox) appendFieldActions(indicator, el, item)
    }

    // For a field inside a custom widget (bindCustom): its dot and button, shown while edited() is
    // true. item: { read, reset, restore }. Returns update(), to call when edited() may have changed.
    function addFieldActions(field, item, { edited, ...options }) {
        const wrap = wrapField(field)
        const update = () => wrap.classList.toggle(EDITED_CLASS, edited())
        appendFieldActions(wrap, field, {
            read: item.read,
            reset: () => { item.reset(); update() },
            restore: value => { item.restore(value); update() },
        }, options)
        field.addEventListener('input', update)
        update()
        return update
    }

    function bindEditor(cm, { el, type, sub, original = cm.getValue(), read, write }) {
        const host = cm.getWrapperElement()
        if (host.dataset.persistBound) return
        host.dataset.persistBound = 'true'

        const item = track({
            el,
            type,
            sub,
            original,
            indicator: host,
            kind: 'editor',
            read: read ?? (() => cm.getValue()),
            write: write ?? (value => {
                cm.setValue(value)
                cm.clearHistory()
            }),
        })

        cm.on('change', item.save)
        window.CodeCopy.actions(host).prepend(
            createDot(),
            createActionButton('persist-reset', 'Reset code', () => resetWithUndo(item, 'Editor reset', () => cm.focus())),
        )
    }

    // For widgets with their own state: returns { save, reset, restore } and calls write() to restore saved state.
    function bindCustom(options) {
        if (options.el.dataset.persistBound) return null
        options.el.dataset.persistBound = 'true'
        return track(options)
    }

    // -------------------------------------------------------------------------
    // Page reset
    // -------------------------------------------------------------------------

    function editedItems() {
        return [...registry].filter(item => {
            if (!item.indicator.isConnected) registry.delete(item)   // from a page since left
            return item.indicator.isConnected && item.indicator.classList.contains(EDITED_CLASS)
        })
    }

    function plural(count, word) {
        return `${count} ${word}${count === 1 ? '' : 's'}`
    }

    // e.g. "2 code editors and 3 answers"
    function describe(items) {
        const editors = items.filter(item => item.kind === 'editor').length
        const answers = items.length - editors
        return [editors && plural(editors, 'code editor'), answers && plural(answers, 'answer')].filter(Boolean).join(' and ')
    }

    // The pill only shows while something on the page is edited
    function updatePageButton() {
        const button = document.querySelector(`.${PAGE_BUTTON_CLASS}`)
        if (!button) return
        const edited = editedItems()
        button.hidden = !edited.length
        button.parentElement.toggleAttribute('data-persist-edited', !button.hidden)   // persist.css keeps the breadcrumb clear of it
        if (button.hidden) return

        const summary = describe(edited)
        button.querySelector('.persist-page-count').textContent = edited.length
        button.dataset.tooltip = `Saved on this device: ${summary}. Click to reset the page`
        button.setAttribute('aria-label', `Reset page: ${summary} saved on this device`)
    }

    function ensurePageButton(el) {
        const root = el.closest('.markdown-section')
        if (!root || root.querySelector(`:scope > .${PAGE_BUTTON_CLASS}`)) return

        const button = document.createElement('button')
        button.type = 'button'
        button.className = PAGE_BUTTON_CLASS
        button.hidden = true
        button.innerHTML = '<span class="persist-dot" aria-hidden="true"></span><span class="persist-page-count"></span><span class="persist-page-word">saved</span>'
        button.addEventListener('click', () => confirmPageReset(root))
        root.append(button)
    }

    function createDialog(root) {
        const dialog = document.createElement('dialog')
        dialog.className = 'persist-dialog'
        dialog.setAttribute('aria-labelledby', 'persist-dialog-title')
        dialog.innerHTML = `<form method="dialog">
                <p class="persist-dialog-title" id="persist-dialog-title">Reset everything on this page?</p>
                <p class="persist-dialog-text"></p>
                <div class="persist-dialog-buttons">
                    <button value="cancel" class="btn-bordered" autofocus>Cancel</button>
                    <button value="reset" class="btn-reset">Reset page</button>
                </div>
            </form>`
        dialog.addEventListener('close', () => {
            if (dialog.returnValue === 'reset') resetPage()
        })
        root.append(dialog)   // in the page, so buttons.css styles its buttons
        return dialog
    }

    function confirmPageReset(root) {
        const dialog = root.querySelector(':scope > .persist-dialog') ?? createDialog(root)
        dialog.querySelector('.persist-dialog-text').textContent =
            `Your ${describe(editedItems())} will go back to how they started. You can undo this straight after.`
        dialog.returnValue = ''   // Esc keeps the last one
        dialog.showModal()
    }

    function resetPage() {
        const edited = editedItems()
        const snapshot = edited.map(item => [item, item.read()])

        removeRecordsWithPrefix(`${STORAGE_PREFIX}${getRouteKey()}:`)
        registry.forEach(item => item.reset())

        const undo = () => {
            snapshot.forEach(([item, value]) => item.restore(value))
            document.querySelector(`.${PAGE_BUTTON_CLASS}`)?.focus()
        }
        const undoButton = window.DocsifyUtils?.toast({
            title: 'Page reset',
            message: `${describe(edited)} back to how they started`,
            icon: 'rotate-ccw',
            action: { label: 'Undo', icon: 'undo-2', onClick: undo },
        })
        undoButton?.focus()   // the pill it came from is gone: keyboard users land on Undo
    }

    window.DocsifyPersist = Object.freeze({ bindField, bindEditor, bindCustom, addFieldActions })
})()
