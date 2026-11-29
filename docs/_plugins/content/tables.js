/**
 * tables.js - Post-processes all tables to add data attributes for interactive row/column hover effects.
 * Adds data-row-num to all rows and data-col-num to all cells.
 *
 * Column numbering is based on TH index (not physical column position):
 * - Each TH gets a data-col-num based on its index (1, 2, 3, ...)
 * - If a TH has colspan="3", ALL cells beneath it get the SAME data-col-num as that TH
 * - This allows column highlighting to work correctly with colspan headers
 *
 * Example:
 *   <th data-col-num="1">N</th>
 *   <th data-col-num="2" colspan="3">Algorithm</th>
 *   <th data-col-num="3">Time</th>
 *
 *   <td data-col-num="1">10</td>
 *   <td data-col-num="2">Best</td>   <!-- All 3 cells get -->
 *   <td data-col-num="2">Avg</td>    <!-- the same col num -->
 *   <td data-col-num="2">Worst</td>  <!-- as their TH -->
 *   <td data-col-num="3">100ms</td>
 *
 * Detects !!! suffix in headers to mark columns for highlighting.
 * Detects !! suffix in cells to mark individual cells for highlighting.
 * Detects !!! suffix in first cell to mark entire row for highlighting.
 * Wraps tables in a scroll container for horizontal overflow.
 *
 * Usage in markdown:
 *   | Name !!! | Score |
 *   |----------|-------|
 *   | Ada !!!  | 98 !! |
 *
 * This enables CSS :has() selectors to highlight entire columns on hover.
 *
 * Processed tables get:
 *   <div class="table-scroll">
 *     <table>
 *       <tr data-row-num="0" class="highlight-row">
 *         <td data-col-num="1" class="highlight-cell">...</td>
 *         <td data-col-num="2" class="highlight-col">...</td>
 *       </tr>
 *     </table>
 *   </div>
 */

;(function () {
    const TABLE_MARKERS = {
        HIGHLIGHT: '!!!',
        ITEM_HIGHLIGHT: '!!'
    }

    const { extractTrailingMarker } = window.DocsifyUtils

    // Marker classes and row numbers for one table; false when the table belongs to another plugin or is empty
    function applyTableAttributes(table) {
        // Skip database plugin source blocks before they are transformed
        if (table.closest('db-data') || table.closest('db-schema')) {
            return false
        }

        // Skip tables already processed by database plugin
        if (table.closest('.database-scroll') || table.classList.contains('db-schema')) {
            return false
        }

        // Skip logic tables (they're wrapped by the logic plugin)
        if (table.classList.contains('logic-table') || table.closest('.display-logic')) {
            return false
        }

        const rows = table.querySelectorAll('tr')
        if (rows.length === 0) return false

        // Track which columns should be highlighted (by TH index)
        const highlightColumns = new Set()

        // Build a mapping from physical column position to TH index
        const colPositionToThIndex = new Map()

        // First pass: process header row
        if (rows.length > 0) {
            const headerCells = rows[0].querySelectorAll('th')
            let physicalCol = 1 // Track physical column position

            headerCells.forEach((cell, thIndex) => {
                const text = cell.textContent.trim()
                const colspan = parseInt(cell.getAttribute('colspan')) || 1
                const thNum = thIndex + 1 // TH index (1-based)
                const colHighlight = extractTrailingMarker(text, TABLE_MARKERS.HIGHLIGHT)

                // Map all physical columns this TH spans to its index
                for (let i = 0; i < colspan; i++) {
                    colPositionToThIndex.set(physicalCol + i, thNum)
                }

                // Set data-col-num on the TH itself
                cell.dataset.colNum = thNum

                if (colHighlight.hasMarker) {
                    // Mark this TH index for highlighting
                    highlightColumns.add(thNum)
                    // Remove the !!! suffix from the header text
                    cell.textContent = colHighlight.cleanText
                    // Add highlight-col class to the TH itself
                    cell.classList.add('highlight-col')
                }

                physicalCol += colspan
            })
        }

        // Second pass: add data attributes to body rows
        for (let y = 1; y < rows.length; y++) {
            rows[y].dataset.rowNum = y

            const cells = rows[y].querySelectorAll('td, th')
            if (cells.length === 0) continue

            let physicalCol = 1 // Track physical column position
            for (let x = 0; x < cells.length; x++) {
                const colspan = parseInt(cells[x].getAttribute('colspan')) || 1

                // Get the TH index this cell belongs to
                const thIndex = colPositionToThIndex.get(physicalCol) || physicalCol
                cells[x].dataset.colNum = thIndex

                const cellText = cells[x].textContent.trim()
                const rowHighlight = extractTrailingMarker(cellText, TABLE_MARKERS.HIGHLIGHT)
                const cellHighlight = extractTrailingMarker(cellText, TABLE_MARKERS.ITEM_HIGHLIGHT)

                // Check if first cell has !!! marker for row highlighting
                if (physicalCol === 1 && rowHighlight.hasMarker) {
                    // Remove the !!! suffix and add highlight-row class to the row
                    cells[x].textContent = rowHighlight.cleanText
                    rows[y].classList.add('highlight-row')
                }
                // Check if this individual cell has !! marker
                else if (cellHighlight.hasMarker) {
                    // Remove the !! suffix and add highlight-cell class
                    cells[x].textContent = cellHighlight.cleanText
                    cells[x].classList.add('highlight-cell')
                }

                // Add highlight-col class if this TH was marked
                if (highlightColumns.has(thIndex)) {
                    cells[x].classList.add('highlight-col')
                }

                physicalCol += colspan
            }
        }

        // Also set data-row-num on header row
        if (rows.length > 0) {
            rows[0].dataset.rowNum = 0
        }

        return true
    }

    function processTables() {
        window.DocsifyUtils.processBlocks('table', (table) => {
            if (!applyTableAttributes(table)) return

            // Wrap table in scroll container
            const scrollWrapper = document.createElement('div')
            scrollWrapper.classList.add('table-scroll')
            table.parentNode.insertBefore(scrollWrapper, table)
            scrollWrapper.appendChild(table)
        }, { selector: '.markdown-section table' })
    }

    var docsifyTables = function (hook) {
        hook.doneEach(processTables)
    }

    // For widgets that build tables after the page renders (e.g. big-o.js)
    window.processTableAttributes = applyTableAttributes

    window.DocsifyUtils.registerPlugin(docsifyTables)
})()

