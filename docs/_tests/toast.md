# Toast

`DocsifyUtils.toast({ title, message, icon, type })` (core/utils.js): bottom centre for 4 seconds, a new one replaces the last. Styles in core/plugin-parts.css.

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

<script>
document.querySelectorAll('.toast-demo button').forEach((button) => {
    button.addEventListener('click', () => window.DocsifyUtils.toast({ ...button.dataset }))
})
</script>
