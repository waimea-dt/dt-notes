# Toast

`DocsifyUtils.toast({ title, message, icon, type, action })` (core/utils.js): bottom centre for 4 seconds, a new one replaces the last. Styles in core/plugin-parts.css.

## Plain

<div class="toast-demo">
    <button type="button" data-title="Saved">Title only</button>
    <button type="button" data-message="Your code has been copied to the clipboard">Message only</button>
    <button type="button" data-title="Secret unlocked" data-message="Barrel roll" data-icon="rotate-cw">Title, message, icon</button>
    <button type="button" data-title="Achievement" data-message="You have read every page on recursion. To understand this achievement, see: Achievement" data-icon="trophy">Long message</button>
</div>

## Types

The type's ink is the background; with no icon, each type has its own.

<div class="toast-demo">
    <button type="button" data-type="good" data-title="Tests passed" data-message="All 42 tests passed - the answer to everything">Good</button>
    <button type="button" data-type="error" data-title="Syntax error" data-message="Line 7: missing a closing bracket )">Error</button>
    <button type="button" data-type="warning" data-title="Low battery" data-message="Controller at 5% - save your game">Warning</button>
    <button type="button" data-type="good" data-title="Secret unlocked" data-message="Barrel roll" data-icon="rotate-cw">Good, own icon</button>
</div>

## Actions

`action: { label, icon, onClick }` adds a button. The toast stays 8 seconds, and holds while hovered or focused; Esc closes it. Each one here answers with a second toast.

<div class="toast-demo">
    <button type="button" data-title="Editor reset" data-icon="rotate-ccw" data-action-label="Undo" data-action-icon="undo-2">Undo (as persist.js)</button>
    <button type="button" data-title="Answer cleared" data-action-label="Undo">Text only, no icons</button>
    <button type="button" data-title="Page reset" data-message="2 code editors and 3 answers back to how they started" data-icon="rotate-ccw" data-action-label="Undo" data-action-icon="undo-2">With a message</button>
    <button type="button" data-type="error" data-title="Run failed" data-message="The sandbox didn't answer" data-action-label="Retry" data-action-icon="refresh-cw">Error, Retry</button>
    <button type="button" data-type="good" data-title="Level complete" data-message="3 stars - nice" data-icon="trophy" data-action-label="Next level" data-action-icon="arrow-right">Good, long label</button>
</div>

<script>
document.querySelectorAll('.toast-demo button').forEach((button) => {
    const { actionLabel, actionIcon, ...options } = button.dataset
    const action = actionLabel && {
        label: actionLabel,
        icon: actionIcon,
        onClick: () => window.DocsifyUtils.toast({ title: actionLabel, message: 'The action ran', type: 'good' }),
    }
    button.addEventListener('click', () => window.DocsifyUtils.toast({ ...options, action }))
})
</script>
