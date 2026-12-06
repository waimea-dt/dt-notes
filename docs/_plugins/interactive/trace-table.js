/**
 * docsify-trace-table.js - Python variable trace visualiser for Docsify pages.
 *
 * What this plugin does
 * - Finds fenced code blocks marked as Python trace blocks in rendered Docsify HTML.
 * - Executes a safe, limited in-browser interpreter over a teaching subset of Python.
 * - Renders an interactive view with:
 *   - syntax-highlighted code (Prism, if available)
 *   - step-by-step variable trace table
 *   - optional per-step output column for print statements
 *   - play-pause toggle / next / reset controls
 *
 * Fence usage
 * - Supported fence languages: python, kotlin, and js/javascript (e.g. ```js trace)
 * - Basic trace block:
 *     ```python trace
 *     x = 0
 *     for i in range(3):
 *         x = x + i
 *     ```
 * - Rows are invisible until revealed while stepping (default). To show all rows up front:
 *     ```python trace show
 *     ...
 *     ```
 * - Blank worksheet mode (editable table, no controls or execution):
 *     ```python trace blank
 *     ...
 *     ```
 * - Header customisation:
 *     ```python trace header="false"
 *     ...
 *     ```
 *     ```python trace title="My Trace" sub-title="Custom subtitle"
 *     ...
 *     ```
 * - Hovering a code line lights its rows in the table (once they show), and hovering a row lights
 *   that row and its code line, in the current step's yellow (hidden meanwhile). Not in blank worksheets.
 * - Simulated input directive on input assignments:
 *     name = input("Name: ")    # INPUT: Bob
 *
 * Supported Python subset (intentional and limited)
 * - Assignments: x = expr, input assignment via directive, augmented assignment (+=, -=, *=, /=, %=)
 * - Branching: if / elif / else
 * - Loops: for var in range(...), for var in iterable (list/string), while condition
 * - Loop control: break, continue
 * - Output: print(...) / println(...) / console.log(...)
 * - JavaScript subset: let/const/var, ++/--, compound assignment, if / else if / else (braces),
 *   while, for (init; test; update), for...of, arr.push(x), arr[i] = x, template literals.
 *   Function bodies are skipped; input directives are not supported.
 * - Expression features: arithmetic/boolean expressions, True/False/None, and/or/not, len(...)
 * - String interpolation in print via basic f-string replacement
 *
 * Runtime/trace behaviour
 * - Variables are snapshotted after each executable step.
 * - Control lines (if/elif/else/while checks) are traced and can be styled as pass/fail.
 * - Changed or touched variable cells are highlighted on the active step.
 * - Output appears only on the print step row (non-print rows show empty output).
 * - Final row is an END snapshot (no code line highlight) with final variable state.
 *
 * Safety and constraints
 * - While loops are guarded by a configurable max iteration count.
 * - break/continue outside loop scope produce explicit trace errors.
 * - This is not a full Python runtime and intentionally skips unsupported statements.
 *
 * Integration notes
 * - Plugin lifecycle: Docsify hook.afterEach (block tagging) + hook.doneEach (hydration/render).
 * - CSS and behaviour options are centralised in TRACE_TABLE_CONFIG.
 */

;(function () {

    const { escapeHtml } = window.DocsifyUtils
    const { renderErrorBox } = window.DocsifyUtils
    const TRACE_TABLE_CONFIG = {
        maxWhileIterations: 1000,
        autoplayDelayMs: 900,
        blockAttributes: {
            show: 'show',
            blank: 'blank'
        },
        cssClasses: {
            hideUntilRun: 'trace-table--hide-until-run'
        },
        uiText: {
            title: 'Variable Trace',
            subtitle: 'Track how variables change as the code runs',
            lineHeader: 'Line',
            outputHeader: 'Out',
            doneLabel: 'END',
            buttons: {
                play: 'Play',
                pause: 'Pause',
                next: 'Next',
                reset: 'Reset'
            },
            errors: {
                invalidRange: 'Invalid range(...) arguments',
                invalidForIterable: 'for loop iterable must be a list or string',
                whileLimit: 'While loop exceeded safety limit',
                breakOutsideLoop: 'break used outside loop',
                continueOutsideLoop: 'continue used outside loop'
            }
        }
    }

    function countIndent(line) {
        const m = line.match(/^\s*/)
        return m ? m[0].length : 0
    }

    function findChildIndent(lines, fromIndex, parentIndent) {
        for (let i = fromIndex; i < lines.length; i++) {
            const t = lines[i].trim()
            if (!t || t.startsWith('#')) continue
            const ind = countIndent(lines[i])
            if (ind > parentIndent) return ind
            return parentIndent + 4
        }
        return parentIndent + 4
    }

    function splitTopLevelArgs(text) {
        const out = []
        let cur = ''
        let depth = 0
        let quote = null
        for (let i = 0; i < text.length; i++) {
            const ch = text[i]
            if (quote) {
                cur += ch
                if (ch === quote && text[i - 1] !== '\\') quote = null
                continue
            }
            if (ch === '\'' || ch === '"' || ch === '`') {
                quote = ch
                cur += ch
                continue
            }
            if (ch === '(' || ch === '[' || ch === '{') depth++
            if (ch === ')' || ch === ']' || ch === '}') depth--
            if (ch === ',' && depth === 0) {
                out.push(cur.trim())
                cur = ''
                continue
            }
            cur += ch
        }
        if (cur.trim()) out.push(cur.trim())
        return out
    }

    function parseInputValues(text) {
        if (!text) return []
        const values = splitTopLevelArgs(text)
        return values.map(value => {
            const trimmed = value.trim()
            const quoted = trimmed.match(/^(["'])([\s\S]*)\1$/)
            return quoted ? quoted[2] : trimmed
        })
    }

    function parseInputDirective(line) {
        const m = line.match(/^(.*\b(?:input|readln|readlnOrNull)\s*\([^)]*\).*)\s*(?:#|\/\/)\s*INPUT:\s*(.*)$/)
        if (!m) {
            return { codeLine: line, inputText: null, inputValues: null }
        }
        const inputValues = parseInputValues(m[2].trim())
        return {
            codeLine: m[1].replace(/\s+$/, ''),
            inputText: inputValues.length > 0 ? inputValues[0] : '',
            inputValues
        }
    }

    class TraceLanguageAdapter {
        constructor(language) {
            this.language = language
        }

        parseProgram(_source) {
            throw new Error('parseProgram not implemented')
        }

        toJsExpr(expr) {
            return expr
                .replace(/\bTrue\b/g, 'true')
                .replace(/\bFalse\b/g, 'false')
                .replace(/\bNone\b/g, 'null')
                .replace(/\band\b/g, '&&')
                .replace(/\bor\b/g, '||')
                .replace(/\bnot\b/g, '!')
                .replace(/!!/g, '')
                .replace(/\.size\b/g, '.length')
        }

        formatNullLiteral() {
            return 'None'
        }

        formatBoolean(value) {
            return value ? 'True' : 'False'
        }

        get prismLanguage() {
            return this.language
        }

        tryEvaluatePrintInterpolation(_trimmed, _env, _evalExpr, _formatOutputValue) {
            return null
        }
    }

    class PythonTraceLanguageAdapter extends TraceLanguageAdapter {
        constructor() {
            super('python')
        }

        parseProgram(source) {
            const sourceLines = source.split('\n')
            const lineMeta = sourceLines.map(parseInputDirective)
            const lines = lineMeta.map(entry => entry.codeLine)

            function parseBlock(start, indentLevel) {
                const statements = []
                let i = start

                while (i < lines.length) {
                    const raw = lines[i]
                    const trimmed = raw.trim()

                    if (!trimmed || trimmed.startsWith('#')) {
                        i++
                        continue
                    }

                    const indent = countIndent(raw)
                    if (indent < indentLevel) break
                    if (indent > indentLevel) {
                        i++
                        continue
                    }

                    if (/^(elif\s+|else:)/.test(trimmed)) break

                    const ifMatch = trimmed.match(/^if\s+(.+):$/)
                    if (ifMatch) {
                        const branches = []
                        const childIndent = findChildIndent(lines, i + 1, indent)
                        const ifBody = parseBlock(i + 1, childIndent)
                        branches.push({ kind: 'if', test: ifMatch[1], body: ifBody.statements, lineIndex: i })
                        i = ifBody.nextIndex

                        while (i < lines.length) {
                            const nxtRaw = lines[i]
                            const nxtTrim = nxtRaw.trim()
                            if (!nxtTrim || nxtTrim.startsWith('#')) {
                                i++
                                continue
                            }
                            const nxtIndent = countIndent(nxtRaw)
                            if (nxtIndent !== indent) break

                            const elifMatch = nxtTrim.match(/^elif\s+(.+):$/)
                            if (elifMatch) {
                                const elifChildIndent = findChildIndent(lines, i + 1, indent)
                                const elifBody = parseBlock(i + 1, elifChildIndent)
                                branches.push({ kind: 'elif', test: elifMatch[1], body: elifBody.statements, lineIndex: i })
                                i = elifBody.nextIndex
                                continue
                            }

                            if (nxtTrim === 'else:') {
                                const elseChildIndent = findChildIndent(lines, i + 1, indent)
                                const elseBody = parseBlock(i + 1, elseChildIndent)
                                branches.push({ kind: 'else', body: elseBody.statements, lineIndex: i })
                                i = elseBody.nextIndex
                            }
                            break
                        }

                        statements.push({ type: 'ifchain', branches, lineIndex: i })
                        continue
                    }

                    const forMatch = trimmed.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\((.*)\):$/)
                    if (forMatch) {
                        const childIndent = findChildIndent(lines, i + 1, indent)
                        const body = parseBlock(i + 1, childIndent)
                        statements.push({
                            type: 'for',
                            varName: forMatch[1],
                            iterableType: 'range',
                            rangeExpr: forMatch[2],
                            body: body.statements,
                            lineIndex: i
                        })
                        i = body.nextIndex
                        continue
                    }

                    const forEachMatch = trimmed.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/)
                    if (forEachMatch) {
                        const childIndent = findChildIndent(lines, i + 1, indent)
                        const body = parseBlock(i + 1, childIndent)
                        statements.push({
                            type: 'for',
                            varName: forEachMatch[1],
                            iterableType: 'iterable',
                            iterableExpr: forEachMatch[2].trim(),
                            body: body.statements,
                            lineIndex: i
                        })
                        i = body.nextIndex
                        continue
                    }

                    const whileMatch = trimmed.match(/^while\s+(.+):$/)
                    if (whileMatch) {
                        const childIndent = findChildIndent(lines, i + 1, indent)
                        const body = parseBlock(i + 1, childIndent)
                        statements.push({
                            type: 'while',
                            test: whileMatch[1],
                            body: body.statements,
                            lineIndex: i
                        })
                        i = body.nextIndex
                        continue
                    }

                    const assignMatch = trimmed.match(/^(?:(?:val|var)\s+)?([A-Za-z_]\w*)(?:\s*:\s*[^=]+)?\s*=\s*(.+)$/)
                    if (assignMatch) {
                        const inputText = lineMeta[i].inputText
                        const inputValues = lineMeta[i].inputValues
                        const isInputAssign = inputText !== null && /^(?:input|readln|readlnOrNull)\s*\(/.test(assignMatch[2].trim())
                        if (isInputAssign) {
                            statements.push({
                                type: 'assign_input',
                                varName: assignMatch[1],
                                inputValue: inputText,
                                inputValues,
                                lineIndex: i
                            })
                            i++
                            continue
                        }

                        const isInputExprAssign = inputText !== null && /\binput\s*\(/.test(assignMatch[2])
                        if (isInputExprAssign) {
                            statements.push({
                                type: 'assign_input_expr',
                                varName: assignMatch[1],
                                expr: assignMatch[2],
                                inputValue: inputText,
                                inputValues,
                                lineIndex: i
                            })
                            i++
                            continue
                        }

                        statements.push({
                            type: 'assign',
                            varName: assignMatch[1],
                            expr: assignMatch[2],
                            lineIndex: i
                        })
                        i++
                        continue
                    }

                    const indexAssignMatch = trimmed.match(/^([A-Za-z_]\w*)\s*\[(.+)\]\s*=\s*(.+)$/)
                    if (indexAssignMatch) {
                        statements.push({
                            type: 'list_set',
                            varName: indexAssignMatch[1],
                            indexExpr: indexAssignMatch[2].trim(),
                            expr: indexAssignMatch[3],
                            lineIndex: i
                        })
                        i++
                        continue
                    }

                    const appendMatch = trimmed.match(/^([A-Za-z_]\w*)\.(?:append|add)\((.*)\)$/)
                    if (appendMatch) {
                        statements.push({
                            type: 'list_append',
                            varName: appendMatch[1],
                            expr: appendMatch[2],
                            lineIndex: i
                        })
                        i++
                        continue
                    }

                    const augAssignMatch = trimmed.match(/^([A-Za-z_]\w*)\s*([+\-*/%])=\s*(.+)$/)
                    if (augAssignMatch) {
                        statements.push({
                            type: 'assign',
                            varName: augAssignMatch[1],
                            expr: `${augAssignMatch[1]} ${augAssignMatch[2]} (${augAssignMatch[3]})`,
                            lineIndex: i
                        })
                        i++
                        continue
                    }

                    const postfixIncMatch = trimmed.match(/^([A-Za-z_]\w*)(\+\+|--)$/)
                    if (postfixIncMatch) {
                        const op = postfixIncMatch[2] === '++' ? '+' : '-'
                        statements.push({
                            type: 'assign',
                            varName: postfixIncMatch[1],
                            expr: `${postfixIncMatch[1]} ${op} 1`,
                            lineIndex: i
                        })
                        i++
                        continue
                    }

                    const prefixIncMatch = trimmed.match(/^(\+\+|--)([A-Za-z_]\w*)$/)
                    if (prefixIncMatch) {
                        const op = prefixIncMatch[1] === '++' ? '+' : '-'
                        statements.push({
                            type: 'assign',
                            varName: prefixIncMatch[2],
                            expr: `${prefixIncMatch[2]} ${op} 1`,
                            lineIndex: i
                        })
                        i++
                        continue
                    }

                    if (trimmed === 'break') {
                        statements.push({ type: 'break', lineIndex: i })
                        i++
                        continue
                    }

                    if (trimmed === 'continue') {
                        statements.push({ type: 'continue', lineIndex: i })
                        i++
                        continue
                    }

                    const printMatch = trimmed.match(/^(?:print|println)\((.*)\)$/)
                    if (printMatch) {
                        statements.push({
                            type: 'print',
                            argsText: printMatch[1],
                            lineIndex: i
                        })
                        i++
                        continue
                    }

                    // Unsupported statement: skip.
                    i++
                }

                return { statements, nextIndex: i }
            }

            return { lines, statements: parseBlock(0, 0).statements }
        }

        tryEvaluatePrintInterpolation(trimmed, env, evalExprImpl) {
            const fStringMatch = trimmed.match(/^f(["'])([\s\S]*)\1$/)
            if (!fStringMatch) return null
            return fStringMatch[2].replace(/\{([^}]+)\}/g, (_, expr) => {
                const value = evalExprImpl(expr.trim(), env)
                return value === null || value === undefined ? this.formatNullLiteral() : String(value)
            })
        }
    }

    class KotlinTraceLanguageAdapter extends TraceLanguageAdapter {
        constructor() {
            super('kotlin')
        }

        normalizeExpr(expr) {
            return expr
                .replace(/mutableListOf(?:<[^>]+>)?\s*\(\s*\)/g, '[]')
                .replace(/\breadlnOrNull\s*\(\s*\)/g, 'input()')
                .replace(/\breadln\s*\(\s*\)/g, 'input()')
                .replace(/input\(\)\?\.toIntOrNull\s*\(\s*\)/g, 'toInt(input())')
                .replace(/input\(\)\.toIntOrNull\s*\(\s*\)/g, 'toInt(input())')
                .replace(/input\(\)\.toInt\s*\(\s*\)/g, 'toInt(input())')
                .replace(/([A-Za-z_]\w*|\([^()]+\))\?\.toIntOrNull\s*\(\s*\)/g, 'toInt($1)')
                .replace(/([A-Za-z_]\w*|\([^()]+\))\.toIntOrNull\s*\(\s*\)/g, 'toInt($1)')
                .replace(/([A-Za-z_]\w*|\([^()]+\))\.toInt\s*\(\s*\)/g, 'toInt($1)')
        }

        parseInlineStatement(text, lineIndex, inputText = null, inputValues = null) {
            const trimmed = text.trim()
            if (!trimmed || trimmed === '{' || trimmed === '}') return null

            if (trimmed === 'break') return { type: 'break', lineIndex }
            if (trimmed === 'continue') return { type: 'continue', lineIndex }

            const printMatch = trimmed.match(/^(?:print|println)\((.*)\)$/)
            if (printMatch) {
                return { type: 'print', argsText: printMatch[1], lineIndex }
            }

            const indexAssignMatch = trimmed.match(/^([A-Za-z_]\w*)\s*\[(.+)\]\s*=\s*(.+)$/)
            if (indexAssignMatch) {
                return {
                    type: 'list_set',
                    varName: indexAssignMatch[1],
                    indexExpr: this.normalizeExpr(indexAssignMatch[2].trim()),
                    expr: this.normalizeExpr(indexAssignMatch[3]),
                    lineIndex
                }
            }

            const appendMatch = trimmed.match(/^([A-Za-z_]\w*)\.(?:add|append)\((.*)\)$/)
            if (appendMatch) {
                return {
                    type: 'list_append',
                    varName: appendMatch[1],
                    expr: this.normalizeExpr(appendMatch[2]),
                    lineIndex
                }
            }

            const augAssignMatch = trimmed.match(/^([A-Za-z_]\w*)\s*([+\-*/%])=\s*(.+)$/)
            if (augAssignMatch) {
                return {
                    type: 'assign',
                    varName: augAssignMatch[1],
                    expr: `${augAssignMatch[1]} ${augAssignMatch[2]} (${this.normalizeExpr(augAssignMatch[3])})`,
                    lineIndex
                }
            }

            const postfixIncMatch = trimmed.match(/^([A-Za-z_]\w*)(\+\+|--)$/)
            if (postfixIncMatch) {
                const op = postfixIncMatch[2] === '++' ? '+' : '-'
                return {
                    type: 'assign',
                    varName: postfixIncMatch[1],
                    expr: `${postfixIncMatch[1]} ${op} 1`,
                    lineIndex
                }
            }

            const prefixIncMatch = trimmed.match(/^(\+\+|--)([A-Za-z_]\w*)$/)
            if (prefixIncMatch) {
                const op = prefixIncMatch[1] === '++' ? '+' : '-'
                return {
                    type: 'assign',
                    varName: prefixIncMatch[2],
                    expr: `${prefixIncMatch[2]} ${op} 1`,
                    lineIndex
                }
            }

            const declareMatch = trimmed.match(/^(?:val|var)\s+([A-Za-z_]\w*)(?:\s*:\s*[^=]+)?$/)
            if (declareMatch) {
                return {
                    type: 'declare',
                    varName: declareMatch[1],
                    lineIndex
                }
            }

            const assignMatch = trimmed.match(/^(?:(?:val|var)\s+)?([A-Za-z_]\w*)(?:\s*:\s*[^=]+)?\s*=\s*(.+)$/)
            if (assignMatch) {
                const exprText = this.normalizeExpr(assignMatch[2])
                const isInputAssign = inputText !== null && /^input\s*\(\s*\)$/.test(exprText)
                if (isInputAssign) {
                    return {
                        type: 'assign_input',
                        varName: assignMatch[1],
                        inputValue: inputText,
                        inputValues,
                        lineIndex
                    }
                }
                const isInputExprAssign = inputText !== null && /\binput\s*\(\s*\)/.test(exprText)
                if (isInputExprAssign) {
                    return {
                        type: 'assign_input_expr',
                        varName: assignMatch[1],
                        expr: exprText,
                        inputValue: inputText,
                        inputValues,
                        lineIndex
                    }
                }
                return {
                    type: 'assign',
                    varName: assignMatch[1],
                    expr: exprText,
                    lineIndex
                }
            }

            return null
        }

        parseProgram(source) {
            const adapter = this
            const sourceLines = source.split('\n')
            const lineMeta = sourceLines.map(parseInputDirective)
            const lines = lineMeta.map(entry => entry.codeLine)

            function skipIgnorable(fromIndex) {
                let i = fromIndex
                while (i < lines.length) {
                    const t = lines[i].trim()
                    if (!t || t.startsWith('//') || t.startsWith('#')) {
                        i++
                        continue
                    }
                    break
                }
                return i
            }

            function parseForIterable(exprText) {
                const text = adapter.normalizeExpr(exprText.trim())
                const exclusive = text.match(/^(.*)\.\.<\s*(.*)$/)
                if (exclusive) {
                    return {
                        iterableType: 'range',
                        rangeExpr: `${exclusive[1].trim()}, ${exclusive[2].trim()}`
                    }
                }
                const inclusive = text.match(/^(.*)\.\.\s*(.*)$/)
                if (inclusive) {
                    return {
                        iterableType: 'range',
                        rangeExpr: `${inclusive[1].trim()}, (${inclusive[2].trim()}) + 1`
                    }
                }
                return {
                    iterableType: 'iterable',
                    iterableExpr: text
                }
            }

            function parseWhenBlock(startIndex, indentLevel, subjectExpr = null, assignTargetVar = null) {
                const branches = []
                let i = startIndex
                while (i < lines.length) {
                    i = skipIgnorable(i)
                    if (i >= lines.length) break
                    const trimmed = lines[i].trim()
                    if (trimmed.startsWith('}')) {
                        return { branches, nextIndex: i + 1 }
                    }

                    const caseMatch = trimmed.match(/^(.+?)\s*->\s*(.*)$/)
                    if (!caseMatch) {
                        i++
                        continue
                    }

                    const caseExpr = caseMatch[1].trim()
                    const rhs = caseMatch[2].trim()
                    const caseLineIndex = i
                    const isElse = caseExpr === 'else'
                    const branchKind = isElse ? 'else' : (branches.length === 0 ? 'if' : 'elif')
                    const branchTest = isElse
                        ? null
                        : (subjectExpr === null
                            ? adapter.normalizeExpr(caseExpr)
                            : `(${adapter.normalizeExpr(subjectExpr)}) == (${adapter.normalizeExpr(caseExpr)})`)

                    let body = []
                    if (rhs === '{') {
                        const bodyRes = parseKotlinBlock(i + 1, indentLevel + 1)
                        body = bodyRes.statements
                        i = bodyRes.nextIndex
                    } else if (rhs) {
                        if (assignTargetVar) {
                            body = [{
                                type: 'assign',
                                varName: assignTargetVar,
                                expr: adapter.normalizeExpr(rhs),
                                lineIndex: i
                            }]
                        } else {
                            const inlineStmt = adapter.parseInlineStatement(rhs, i, lineMeta[i].inputText, lineMeta[i].inputValues)
                            body = inlineStmt ? [inlineStmt] : []
                        }
                        i += 1
                    } else {
                        i += 1
                    }

                    const branch = { kind: branchKind, body, lineIndex: caseLineIndex }
                    if (branchTest !== null) branch.test = branchTest
                    branches.push(branch)
                }

                return { branches, nextIndex: i }
            }

            function parseKotlinBlock(startIndex, indentLevel) {
                const statements = []
                let i = startIndex

                while (i < lines.length) {
                    i = skipIgnorable(i)
                    if (i >= lines.length) break

                    const raw = lines[i]
                    const trimmed = raw.trim()
                    if (trimmed === '{') {
                        i++
                        continue
                    }
                    if (trimmed.startsWith('}')) {
                        return { statements, nextIndex: i + 1 }
                    }

                    const ifMatch = trimmed.match(/^if\s*\((.+)\)\s*\{$/)
                    if (ifMatch) {
                        const branches = []
                        const ifBody = parseKotlinBlock(i + 1, indentLevel + 1)
                        branches.push({ kind: 'if', test: adapter.normalizeExpr(ifMatch[1]), body: ifBody.statements, lineIndex: i })
                        i = ifBody.nextIndex

                        while (i < lines.length) {
                            const nextIndex = skipIgnorable(i)
                            if (nextIndex >= lines.length) {
                                i = nextIndex
                                break
                            }
                            const nextTrimmed = lines[nextIndex].trim()
                            const elifMatch = nextTrimmed.match(/^else\s+if\s*\((.+)\)\s*\{$/)
                            if (elifMatch) {
                                const elifBody = parseKotlinBlock(nextIndex + 1, indentLevel + 1)
                                branches.push({ kind: 'elif', test: adapter.normalizeExpr(elifMatch[1]), body: elifBody.statements, lineIndex: nextIndex })
                                i = elifBody.nextIndex
                                continue
                            }
                            if (/^else\s*\{$/.test(nextTrimmed)) {
                                const elseBody = parseKotlinBlock(nextIndex + 1, indentLevel + 1)
                                branches.push({ kind: 'else', body: elseBody.statements, lineIndex: nextIndex })
                                i = elseBody.nextIndex
                            }
                            break
                        }

                        statements.push({ type: 'ifchain', branches, lineIndex: i })
                        continue
                    }

                    const whileMatch = trimmed.match(/^while\s*\((.+)\)\s*\{$/)
                    if (whileMatch) {
                        const body = parseKotlinBlock(i + 1, indentLevel + 1)
                        statements.push({
                            type: 'while',
                            test: adapter.normalizeExpr(whileMatch[1]),
                            body: body.statements,
                            lineIndex: i
                        })
                        i = body.nextIndex
                        continue
                    }

                    const forMatch = trimmed.match(/^for\s*\(\s*([A-Za-z_]\w*)\s+in\s+(.+)\)\s*\{$/)
                    if (forMatch) {
                        const iterable = parseForIterable(forMatch[2])
                        const body = parseKotlinBlock(i + 1, indentLevel + 1)
                        statements.push({
                            type: 'for',
                            varName: forMatch[1],
                            iterableType: iterable.iterableType,
                            rangeExpr: iterable.rangeExpr,
                            iterableExpr: iterable.iterableExpr,
                            body: body.statements,
                            lineIndex: i
                        })
                        i = body.nextIndex
                        continue
                    }

                    const whenAssignSubjectMatch = trimmed.match(/^(?:val|var)\s+([A-Za-z_]\w*)(?:\s*:\s*[^=]+)?\s*=\s*when\s*\((.+)\)\s*\{$/)
                    if (whenAssignSubjectMatch) {
                        const whenRes = parseWhenBlock(i + 1, indentLevel + 1, whenAssignSubjectMatch[2], whenAssignSubjectMatch[1])
                        statements.push({ type: 'ifchain', branches: whenRes.branches, lineIndex: i })
                        i = whenRes.nextIndex
                        continue
                    }

                    const whenAssignNoSubjectMatch = trimmed.match(/^(?:val|var)\s+([A-Za-z_]\w*)(?:\s*:\s*[^=]+)?\s*=\s*when\s*\{$/)
                    if (whenAssignNoSubjectMatch) {
                        const whenRes = parseWhenBlock(i + 1, indentLevel + 1, null, whenAssignNoSubjectMatch[1])
                        statements.push({ type: 'ifchain', branches: whenRes.branches, lineIndex: i })
                        i = whenRes.nextIndex
                        continue
                    }

                    const whenSubjectMatch = trimmed.match(/^when\s*\((.+)\)\s*\{$/)
                    if (whenSubjectMatch) {
                        const whenRes = parseWhenBlock(i + 1, indentLevel + 1, whenSubjectMatch[1])
                        statements.push({ type: 'ifchain', branches: whenRes.branches, lineIndex: i })
                        i = whenRes.nextIndex
                        continue
                    }

                    if (/^when\s*\{$/.test(trimmed)) {
                        const whenRes = parseWhenBlock(i + 1, indentLevel + 1, null)
                        statements.push({ type: 'ifchain', branches: whenRes.branches, lineIndex: i })
                        i = whenRes.nextIndex
                        continue
                    }

                    const inlineStmt = adapter.parseInlineStatement(trimmed, i, lineMeta[i].inputText, lineMeta[i].inputValues)
                    if (inlineStmt) {
                        statements.push(inlineStmt)
                    }
                    i++
                }

                return { statements, nextIndex: i }
            }

            return { lines, statements: parseKotlinBlock(0, 0).statements }
        }

        formatNullLiteral() {
            return 'null'
        }

        tryEvaluatePrintInterpolation(trimmed, env, evalExprImpl, formatOutputValueImpl) {
            const kotlinStringMatch = trimmed.match(/^"([\s\S]*)"$/)
            if (!kotlinStringMatch || !/\$/.test(kotlinStringMatch[1])) return null
            return kotlinStringMatch[1]
                .replace(/\$\{([^}]+)\}/g, (_, expr) => formatOutputValueImpl(evalExprImpl(expr.trim(), env)))
                .replace(/\$([A-Za-z_]\w*)/g, (_, name) => formatOutputValueImpl(evalExprImpl(name, env)))
        }
    }

    class JavaScriptTraceLanguageAdapter extends TraceLanguageAdapter {
        constructor() {
            super('javascript')
        }

        // Expressions are already valid JS, so skip the Python-to-JS rewrites.
        toJsExpr(expr) {
            return expr
        }

        formatNullLiteral() {
            return 'null'
        }

        formatBoolean(value) {
            return value ? 'true' : 'false'
        }

        parseSimpleStatement(text, lineIndex) {
            const trimmed = text.trim().replace(/;$/, '').trim()
            if (!trimmed) return null

            if (trimmed === 'break') return { type: 'break', lineIndex }
            if (trimmed === 'continue') return { type: 'continue', lineIndex }

            const printMatch = trimmed.match(/^console\.(?:log|info)\((.*)\)$/)
            if (printMatch) return { type: 'print', argsText: printMatch[1], lineIndex }

            const pushMatch = trimmed.match(/^([A-Za-z_$][\w$]*)\.push\((.*)\)$/)
            if (pushMatch) return { type: 'list_append', varName: pushMatch[1], expr: pushMatch[2], lineIndex }

            const indexAssignMatch = trimmed.match(/^([A-Za-z_$][\w$]*)\s*\[(.+)\]\s*=(?!=)\s*(.+)$/)
            if (indexAssignMatch) {
                return {
                    type: 'list_set',
                    varName: indexAssignMatch[1],
                    indexExpr: indexAssignMatch[2].trim(),
                    expr: indexAssignMatch[3],
                    lineIndex
                }
            }

            const augAssignMatch = trimmed.match(/^([A-Za-z_$][\w$]*)\s*(\*\*|[+\-*/%])=\s*(.+)$/)
            if (augAssignMatch) {
                const [, name, op, rhs] = augAssignMatch
                return { type: 'assign', varName: name, expr: `${name} ${op} (${rhs})`, lineIndex }
            }

            const incMatch = trimmed.match(/^([A-Za-z_$][\w$]*)(\+\+|--)$/) || trimmed.match(/^(\+\+|--)([A-Za-z_$][\w$]*)$/)
            if (incMatch) {
                const isPostfix = /^[A-Za-z_$]/.test(incMatch[1])
                const name = isPostfix ? incMatch[1] : incMatch[2]
                const op = (isPostfix ? incMatch[2] : incMatch[1]) === '++' ? '+' : '-'
                return { type: 'assign', varName: name, expr: `${name} ${op} 1`, lineIndex }
            }

            const declareMatch = trimmed.match(/^(?:let|var)\s+([A-Za-z_$][\w$]*)$/)
            if (declareMatch) return { type: 'declare', varName: declareMatch[1], lineIndex }

            const assignMatch = trimmed.match(/^(?:(?:let|const|var)\s+)?([A-Za-z_$][\w$]*)\s*=(?!=)\s*(.+)$/)
            if (assignMatch) return { type: 'assign', varName: assignMatch[1], expr: assignMatch[2], lineIndex }

            return null
        }

        parseProgram(source) {
            const adapter = this
            const lines = source.split('\n').map(line => line.replace(/\s+$/, ''))
            const NAME = '[A-Za-z_$][\\w$]*'
            const ELSE_IF = /^else\s+if\s*\((.+)\)\s*\{$/
            const ELSE = /^else\s*\{$/

            function isIgnorable(index) {
                const t = lines[index].trim()
                return !t || t.startsWith('//')
            }

            function skipIgnorable(fromIndex) {
                let i = fromIndex
                while (i < lines.length && isIgnorable(i)) i++
                return i
            }

            // Skips an unsupported block (e.g. a function body) so its contents are not traced.
            function skipBlock(startIndex) {
                let depth = 0
                for (let i = startIndex; i < lines.length; i++) {
                    for (const ch of lines[i]) {
                        if (ch === '{') depth++
                        if (ch === '}') depth--
                    }
                    if (depth <= 0) return i + 1
                }
                return lines.length
            }

            // Returns the else/else-if header on a closing line (`} else {`) or on the next line, if any.
            function findElseHeader(closeIndex) {
                const closing = lines[closeIndex].trim()
                const sameLine = closing.replace(/^\}\s*/, '')
                if (sameLine) return { text: sameLine, lineIndex: closeIndex }
                const nextIndex = skipIgnorable(closeIndex + 1)
                if (nextIndex >= lines.length) return null
                const nextText = lines[nextIndex].trim()
                return ELSE_IF.test(nextText) || ELSE.test(nextText) ? { text: nextText, lineIndex: nextIndex } : null
            }

            function parseIfChain(startIndex, firstTest) {
                const branches = []
                let body = parseBlock(startIndex + 1)
                branches.push({ kind: 'if', test: firstTest, body: body.statements, lineIndex: startIndex })

                while (body.closeIndex < lines.length) {
                    const header = findElseHeader(body.closeIndex)
                    const elifMatch = header && header.text.match(ELSE_IF)
                    if (elifMatch) {
                        body = parseBlock(header.lineIndex + 1)
                        branches.push({ kind: 'elif', test: elifMatch[1], body: body.statements, lineIndex: header.lineIndex })
                        continue
                    }
                    if (header && ELSE.test(header.text)) {
                        body = parseBlock(header.lineIndex + 1)
                        branches.push({ kind: 'else', body: body.statements, lineIndex: header.lineIndex })
                    }
                    break
                }
                return { statement: { type: 'ifchain', branches, lineIndex: startIndex }, nextIndex: body.closeIndex + 1 }
            }

            function parseBlock(startIndex) {
                const statements = []
                let i = startIndex

                while (i < lines.length) {
                    i = skipIgnorable(i)
                    if (i >= lines.length) break
                    const trimmed = lines[i].trim()
                    if (trimmed.startsWith('}')) return { statements, closeIndex: i }

                    const ifMatch = trimmed.match(/^if\s*\((.+)\)\s*\{$/)
                    if (ifMatch) {
                        const chain = parseIfChain(i, ifMatch[1])
                        statements.push(chain.statement)
                        i = chain.nextIndex
                        continue
                    }

                    const whileMatch = trimmed.match(/^while\s*\((.+)\)\s*\{$/)
                    if (whileMatch) {
                        const body = parseBlock(i + 1)
                        statements.push({ type: 'while', test: whileMatch[1], body: body.statements, lineIndex: i })
                        i = body.closeIndex + 1
                        continue
                    }

                    const forOfMatch = trimmed.match(new RegExp(`^for\\s*\\(\\s*(?:const|let|var)?\\s*(${NAME})\\s+of\\s+(.+)\\)\\s*\\{$`))
                    if (forOfMatch) {
                        const body = parseBlock(i + 1)
                        statements.push({
                            type: 'for',
                            varName: forOfMatch[1],
                            iterableType: 'iterable',
                            iterableExpr: forOfMatch[2].trim(),
                            body: body.statements,
                            lineIndex: i
                        })
                        i = body.closeIndex + 1
                        continue
                    }

                    const forMatch = trimmed.match(/^for\s*\((.*?);(.*?);(.*?)\)\s*\{$/)
                    if (forMatch) {
                        const body = parseBlock(i + 1)
                        statements.push({
                            type: 'cfor',
                            init: adapter.parseSimpleStatement(forMatch[1], i),
                            test: forMatch[2].trim() || 'true',
                            update: adapter.parseSimpleStatement(forMatch[3], i),
                            body: body.statements,
                            lineIndex: i
                        })
                        i = body.closeIndex + 1
                        continue
                    }

                    if (trimmed.endsWith('{')) {
                        i = skipBlock(i)
                        continue
                    }

                    const simple = adapter.parseSimpleStatement(trimmed, i)
                    if (simple) statements.push(simple)
                    i++
                }

                return { statements, closeIndex: lines.length }
            }

            // A stray closing brace at the top level must not end parsing early.
            const statements = []
            let i = 0
            while (i < lines.length) {
                const block = parseBlock(i)
                statements.push(...block.statements)
                i = block.closeIndex + 1
            }

            return { lines, statements }
        }
    }

    const TRACE_LANGUAGE_ADAPTERS = {
        python: new PythonTraceLanguageAdapter(),
        kotlin: new KotlinTraceLanguageAdapter(),
        javascript: new JavaScriptTraceLanguageAdapter()
    }

    function getLanguageAdapter(sourceLanguage) {
        return TRACE_LANGUAGE_ADAPTERS[sourceLanguage] || TRACE_LANGUAGE_ADAPTERS.python
    }

    function evalPrintArg(expr, env, adapter) {
        const trimmed = expr.trim()
        const interpolated = adapter.tryEvaluatePrintInterpolation(
            trimmed,
            env,
            (innerExpr, innerEnv) => evalExpr(innerExpr, innerEnv, adapter),
            value => formatOutputValue(value, adapter)
        )
        if (interpolated !== null) {
            return interpolated
        }
        return evalExpr(trimmed, env, adapter)
    }

    function formatOutputValue(value, adapter) {
        if (Array.isArray(value)) {
            return `[${value.map(item => formatOutputValue(item, adapter)).join(', ')}]`
        }
        if (value === null || value === undefined) return adapter.formatNullLiteral()
        if (typeof value === 'boolean') return adapter.formatBoolean(value)
        return String(value)
    }

    function evalExpr(expr, env, adapter) {
        const jsExpr = adapter.toJsExpr(expr)
        const scope = Object.create(env)

        const castToInt = value => {
            if (typeof value === 'number' && Number.isFinite(value)) {
                return Math.trunc(value)
            }
            const parsed = Number.parseInt(String(value), 10)
            if (Number.isNaN(parsed)) {
                throw new Error('int conversion failed')
            }
            return parsed
        }

        // Provide minimal Python-like builtins used in teaching examples.
        if (typeof scope.input !== 'function') {
            scope.input = () => ''
        }
        if (typeof scope.print !== 'function') {
            scope.print = () => null
        }
        if (!Object.prototype.hasOwnProperty.call(env, 'len')) {
            scope.len = value => {
                if (Array.isArray(value) || typeof value === 'string') {
                    return value.length
                }
                throw new Error('len() expects a list or string')
            }
        }
        if (!Object.prototype.hasOwnProperty.call(env, 'int')) {
            scope.int = castToInt
        }
        if (!Object.prototype.hasOwnProperty.call(env, 'toInt')) {
            scope.toInt = castToInt
        }

        const fn = new Function('env', `with (env) { return (${jsExpr}); }`)
        return fn(scope)
    }

    function evalRangeArgs(argText, env, adapter) {
        const args = splitTopLevelArgs(argText).map(arg => evalExpr(arg, env, adapter))
        let start = 0
        let stop = 0
        let step = 1

        if (args.length === 1) {
            stop = Number(args[0])
        } else if (args.length === 2) {
            start = Number(args[0])
            stop = Number(args[1])
        } else if (args.length >= 3) {
            start = Number(args[0])
            stop = Number(args[1])
            step = Number(args[2])
        }

        if (!Number.isFinite(start) || !Number.isFinite(stop) || !Number.isFinite(step) || step === 0) {
            throw new Error(TRACE_TABLE_CONFIG.uiText.errors.invalidRange)
        }

        const values = []
        if (step > 0) {
            for (let v = start; v < stop; v += step) values.push(v)
        } else {
            for (let v = start; v > stop; v += step) values.push(v)
        }
        return values
    }

    function ensureListTarget(value, varName) {
        if (!Array.isArray(value)) {
            throw new Error(`${varName} is not a list`)
        }
        return value
    }

    function toValidListIndex(rawIndex, listLength, varName) {
        const index = Number(rawIndex)
        if (!Number.isInteger(index)) {
            throw new Error(`List index for ${varName} must be an integer`)
        }

        const normalized = index < 0 ? listLength + index : index
        if (normalized < 0 || normalized >= listLength) {
            throw new Error(`List index out of range for ${varName}`)
        }
        return normalized
    }

    function runTrace(program, adapter) {
        const env = Object.create(null)
        const traces = []
        const inputCounters = new Map()
        const maxWhileIterations = TRACE_TABLE_CONFIG.maxWhileIterations
        const CONTROL_FLOW = {
            BREAK: 'break',
            CONTINUE: 'continue'
        }

        function nextInputValue(stmt) {
            const values = Array.isArray(stmt.inputValues) && stmt.inputValues.length > 0
                ? stmt.inputValues
                : [stmt.inputValue]
            if (!values.length) return ''
            const idx = inputCounters.get(stmt) || 0
            const value = idx < values.length ? values[idx] : values[values.length - 1]
            inputCounters.set(stmt, idx + 1)
            return value === undefined || value === null ? '' : String(value)
        }

        function snapshot(lineIndex, options = {}) {
            traces.push({
                lineIndex,
                vars: JSON.parse(JSON.stringify(env)),
                kind: options.kind || 'state',
                output: options.output !== undefined ? options.output : '',
                conditionResult: options.conditionResult,
                branchKind: options.branchKind || null,
                touchedVars: Array.isArray(options.touchedVars) ? options.touchedVars : []
            })
        }

        function execBlock(statements) {
            for (const stmt of statements) {
                const flow = execStmt(stmt)
                if (flow) return flow
            }
            return null
        }

        function execStmt(stmt) {
            if (stmt.type === 'declare') {
                snapshot(stmt.lineIndex)
                return
            }

            if (stmt.type === 'assign_input') {
                env[stmt.varName] = nextInputValue(stmt)
                snapshot(stmt.lineIndex, { touchedVars: [stmt.varName] })
                return
            }

            if (stmt.type === 'assign_input_expr') {
                const evalEnv = Object.create(env)
                evalEnv.input = () => nextInputValue(stmt)
                env[stmt.varName] = evalExpr(stmt.expr, evalEnv, adapter)
                snapshot(stmt.lineIndex, { touchedVars: [stmt.varName] })
                return
            }

            if (stmt.type === 'assign') {
                env[stmt.varName] = evalExpr(stmt.expr, env, adapter)
                snapshot(stmt.lineIndex, { touchedVars: [stmt.varName] })
                return
            }

            if (stmt.type === 'list_append') {
                const target = ensureListTarget(env[stmt.varName], stmt.varName)
                target.push(evalExpr(stmt.expr, env, adapter))
                snapshot(stmt.lineIndex, { touchedVars: [stmt.varName] })
                return
            }

            if (stmt.type === 'list_set') {
                const target = ensureListTarget(env[stmt.varName], stmt.varName)
                const index = toValidListIndex(evalExpr(stmt.indexExpr, env, adapter), target.length, stmt.varName)
                target[index] = evalExpr(stmt.expr, env, adapter)
                snapshot(stmt.lineIndex, { touchedVars: [stmt.varName] })
                return
            }

            if (stmt.type === 'break') {
                snapshot(stmt.lineIndex, { kind: 'control' })
                return CONTROL_FLOW.BREAK
            }

            if (stmt.type === 'continue') {
                snapshot(stmt.lineIndex, { kind: 'control' })
                return CONTROL_FLOW.CONTINUE
            }

            if (stmt.type === 'print') {
                const args = splitTopLevelArgs(stmt.argsText).map(arg => evalPrintArg(arg, env, adapter))
                const lineOutput = args
                    .map(value => formatOutputValue(value, adapter))
                    .join(' ')
                snapshot(stmt.lineIndex, { kind: 'print', output: lineOutput })
                return
            }

            if (stmt.type === 'ifchain') {
                for (const branch of stmt.branches) {
                    if (branch.kind === 'else') {
                        snapshot(branch.lineIndex, { kind: 'control', conditionResult: true, branchKind: 'else' })
                        return execBlock(branch.body)
                    }
                    const passed = Boolean(evalExpr(branch.test, env, adapter))
                    snapshot(branch.lineIndex, { kind: 'control', conditionResult: passed, branchKind: branch.kind })
                    if (passed) {
                        return execBlock(branch.body)
                    }
                }
                return
            }

            if (stmt.type === 'for') {
                let values
                if (stmt.iterableType === 'range') {
                    values = evalRangeArgs(stmt.rangeExpr, env, adapter)
                } else {
                    const iterable = evalExpr(stmt.iterableExpr, env, adapter)
                    if (Array.isArray(iterable) || typeof iterable === 'string') {
                        values = Array.from(iterable)
                    } else {
                        throw new Error(TRACE_TABLE_CONFIG.uiText.errors.invalidForIterable)
                    }
                }

                for (const v of values) {
                    env[stmt.varName] = v
                    snapshot(stmt.lineIndex, { touchedVars: [stmt.varName] })
                    const flow = execBlock(stmt.body)
                    if (flow === CONTROL_FLOW.BREAK) break
                    if (flow === CONTROL_FLOW.CONTINUE) continue
                    if (flow) return flow
                }
                return
            }

            if (stmt.type === 'cfor') {
                let guard = 0
                if (stmt.init) execStmt(stmt.init)
                while (true) {
                    const passed = Boolean(evalExpr(stmt.test, env, adapter))
                    snapshot(stmt.lineIndex, { kind: 'control', conditionResult: passed })
                    if (!passed) break
                    guard += 1
                    if (guard > maxWhileIterations) {
                        throw new Error(`${TRACE_TABLE_CONFIG.uiText.errors.whileLimit} (${maxWhileIterations} iterations)`)
                    }
                    const flow = execBlock(stmt.body)
                    if (flow === CONTROL_FLOW.BREAK) break
                    if (flow && flow !== CONTROL_FLOW.CONTINUE) return flow
                    if (stmt.update) execStmt(stmt.update)
                }
                return
            }

            if (stmt.type === 'while') {
                let guard = 0
                while (true) {
                    const passed = Boolean(evalExpr(stmt.test, env, adapter))
                    snapshot(stmt.lineIndex, { kind: 'control', conditionResult: passed })
                    if (!passed) {
                        break
                    }
                    guard += 1
                    if (guard > maxWhileIterations) {
                        throw new Error(`${TRACE_TABLE_CONFIG.uiText.errors.whileLimit} (${maxWhileIterations} iterations)`)
                    }
                    const flow = execBlock(stmt.body)
                    if (flow === CONTROL_FLOW.BREAK) break
                    if (flow === CONTROL_FLOW.CONTINUE) continue
                    if (flow) return flow
                }
            }
        }

        const flow = execBlock(program.statements)
        if (flow === CONTROL_FLOW.BREAK) {
            throw new Error(TRACE_TABLE_CONFIG.uiText.errors.breakOutsideLoop)
        }
        if (flow === CONTROL_FLOW.CONTINUE) {
            throw new Error(TRACE_TABLE_CONFIG.uiText.errors.continueOutsideLoop)
        }
        return traces
    }

    function buildTraceTable(traces) {
        const variableOrder = []
        const tableRows = traces.map((t, idx) => {
            Object.keys(t.vars).forEach(name => {
                if (!variableOrder.includes(name)) variableOrder.push(name)
            })
            const prevVars = idx > 0 ? traces[idx - 1].vars : {}
            const touchedVars = new Set(Array.isArray(t.touchedVars) ? t.touchedVars : [])
            const changedVars = new Set()
            Object.keys(t.vars).forEach(name => {
                if (!Object.prototype.hasOwnProperty.call(prevVars, name) ||
                    JSON.stringify(prevVars[name]) !== JSON.stringify(t.vars[name])) {
                    changedVars.add(name)
                }
            })
            touchedVars.forEach(name => changedVars.add(name))
            return {
                lineNumber: t.lineIndex + 1,
                lineIndex: t.lineIndex,
                variables: t.vars,
                changedVars,
                kind: t.kind || 'state',
                output: t.output || '',
                conditionResult: typeof t.conditionResult === 'boolean' ? t.conditionResult : null,
                branchKind: t.branchKind || null
            }
        })

        const finalVars = tableRows.length > 0 ? tableRows[tableRows.length - 1].variables : {}
        tableRows.push({
            lineNumber: TRACE_TABLE_CONFIG.uiText.doneLabel,
            lineIndex: null,
            variables: JSON.parse(JSON.stringify(finalVars)),
            changedVars: new Set(),
            kind: 'done',
            output: '',
            conditionResult: null,
            branchKind: null
        })

        return { variableOrder, tableRows }
    }

    function collectVariableOrder(statements) {
        const order = []
        const seen = new Set()

        function pushVar(name) {
            if (!name || seen.has(name)) return
            seen.add(name)
            order.push(name)
        }

        function walk(block) {
            block.forEach(stmt => {
                if (stmt.type === 'assign' ||
                    stmt.type === 'assign_input' ||
                    stmt.type === 'assign_input_expr' ||
                    stmt.type === 'declare' ||
                    stmt.type === 'list_append' ||
                    stmt.type === 'list_set') {
                    pushVar(stmt.varName)
                    return
                }

                if (stmt.type === 'for') {
                    pushVar(stmt.varName)
                    walk(stmt.body)
                    return
                }

                if (stmt.type === 'cfor') {
                    walk([stmt.init, stmt.update].filter(Boolean))
                    walk(stmt.body)
                    return
                }

                if (stmt.type === 'while') {
                    walk(stmt.body)
                    return
                }

                if (stmt.type === 'ifchain') {
                    stmt.branches.forEach(branch => walk(branch.body))
                }
            })
        }

        walk(statements)
        return order
    }

    function collectTemplateLineIndexes(statements) {
        const lineIndexes = []

        function pushLine(index) {
            if (typeof index !== 'number') return
            lineIndexes.push(index)
        }

        function walk(block) {
            block.forEach(stmt => {
                if (stmt.type === 'ifchain') {
                    stmt.branches.forEach(branch => {
                        pushLine(branch.lineIndex)
                        walk(branch.body)
                    })
                    return
                }

                if (stmt.type === 'for' || stmt.type === 'while' || stmt.type === 'cfor') {
                    pushLine(stmt.lineIndex)
                    walk(stmt.body)
                    return
                }

                pushLine(stmt.lineIndex)
            })
        }

        walk(statements)
        return lineIndexes
    }

    function buildBlankTemplateTable(program, adapter) {
        const variableOrder = collectVariableOrder(program.statements)
        let traceStepCount = 0
        try {
            traceStepCount = runTrace(program, adapter).length
        } catch (_err) {
            // Fallback to static statement-derived count if runtime trace fails.
            traceStepCount = collectTemplateLineIndexes(program.statements).length
        }

        const blankRowCount = traceStepCount + 2
        const tableRows = Array.from({ length: blankRowCount }, () => ({
            lineNumber: null,
            lineIndex: null,
            variables: Object.create(null),
            changedVars: new Set(),
            kind: 'blank',
            output: '',
            conditionResult: null,
            branchKind: null
        }))

        tableRows.push({
            lineNumber: TRACE_TABLE_CONFIG.uiText.doneLabel,
            lineIndex: null,
            variables: Object.create(null),
            changedVars: new Set(),
            kind: 'done',
            output: '',
            conditionResult: null,
            branchKind: null
        })

        return { variableOrder, tableRows }
    }

    function formatValueHtml(value, adapter) {
        if (Array.isArray(value)) {
            const items = value.map(item => formatValueHtml(item, adapter))
            const joiner = '<span class="token punctuation">, </span>'
            return `<span class="trace-table-list"><span class="token punctuation">[</span>${items.join(joiner)}<span class="token punctuation">]</span></span>`
        }
        if (value === null || value === undefined) return `<span class="token constant">${adapter.formatNullLiteral()}</span>`
        if (typeof value === 'string') return `<span class="token string">'${escapeHtml(value)}'</span>`
        if (typeof value === 'boolean') return `<span class="token boolean">${adapter.formatBoolean(value)}</span>`
        if (typeof value === 'number') return `<span class="token number">${escapeHtml(String(value))}</span>`
        return escapeHtml(String(value))
    }

    function parseFenceHeaderConfig(preEl) {
        const dataLang = preEl.getAttribute('data-lang') || ''
        const show = !/\bheader=["']?false["']?\b/.test(dataLang)
        const titleMatch = dataLang.match(/\btitle="([^"]*)"/) || dataLang.match(/\btitle='([^']*)'/)
        const subtitleMatch = dataLang.match(/\bsub-title="([^"]*)"/) || dataLang.match(/\bsub-title='([^']*)'/) ||
                              dataLang.match(/\bsubtitle="([^"]*)"/) || dataLang.match(/\bsubtitle='([^']*)'/)
        return {
            show,
            title: titleMatch ? titleMatch[1] : null,
            subtitle: subtitleMatch ? subtitleMatch[1] : null
        }
    }

    function getTraceRenderOptions(preEl, codeEl) {
        const showClass = TRACE_TABLE_CONFIG.blockAttributes.show
        const blankClass = TRACE_TABLE_CONFIG.blockAttributes.blank
        const codeClass = codeEl.className || ''
        const sourceLanguage = /language-(?:javascript|js)\b/.test(codeClass) ? 'javascript'
            : /language-kotlin/.test(codeClass) ? 'kotlin' : 'python'
        const blankTemplate = preEl.classList.contains(blankClass) || codeEl.classList.contains(blankClass)
        const showAll = preEl.classList.contains(showClass) || codeEl.classList.contains(showClass)
        return {
            hideUntilRun: !blankTemplate && !showAll,
            blankTemplate,
            sourceLanguage,
            headerConfig: parseFenceHeaderConfig(preEl)
        }
    }

    function applyValueCellTypeClasses(td, value) {
        if (Array.isArray(value)) td.classList.add('trace-table-cell-list')
        if (typeof value === 'number') td.classList.add('trace-table-cell-number')
        if (typeof value === 'string') td.classList.add('trace-table-cell-string')
        if (typeof value === 'boolean' || value === null || value === undefined) td.classList.add('trace-table-cell-boolean')
    }

    // Blank-worksheet input. data-input marks the cell for CSS: :has(input) restyles the whole page
    function appendCellInput(cell, placeholder, ariaLabel) {
        const input = document.createElement('input')
        input.type = 'text'
        input.className = 'trace-table-cell-input'
        input.placeholder = placeholder
        input.setAttribute('aria-label', ariaLabel)
        cell.appendChild(input)
        cell.toggleAttribute('data-input', true)
        return input
    }

    function createTraceButton(className, text, disabled = false) {
        const button = document.createElement('button')
        button.className = className
        button.textContent = text
        button.disabled = disabled
        return button
    }

    function clearStepVisualState(codeList, table) {
        codeList.querySelectorAll('.trace-table-code-line.active').forEach(el => el.classList.remove('active'))
        codeList.querySelectorAll('.trace-table-code-line.trace-table-condition-true').forEach(el => el.classList.remove('trace-table-condition-true'))
        codeList.querySelectorAll('.trace-table-code-line.trace-table-condition-false').forEach(el => el.classList.remove('trace-table-condition-false'))
        table.querySelectorAll('tbody tr.active').forEach(el => el.classList.remove('active'))
        table.querySelectorAll('td.trace-table-cell-changed').forEach(td => td.classList.remove('trace-table-cell-changed'))
        table.querySelectorAll('td.trace-table-output-active').forEach(td => td.classList.remove('trace-table-output-active'))
    }

    function updateRevealedRows(tbody, step) {
        Array.from(tbody.querySelectorAll('tr')).forEach((tr, idx) => {
            if (idx <= step) {
                tr.classList.add('trace-table-row-revealed')
            } else {
                tr.classList.remove('trace-table-row-revealed')
            }
        })
    }

    // Hovering a code line lights it and its rows in the table; hovering a row lights that row and its
    // code line. A row only counts once it shows: revealed, or every row shows (no hiding, not stepping).
    // While anything is lit, the wrapper's linking class hides the current step's highlight (CSS).
    function linkLinesAndRows(wrapper, content, codeList, tbody) {
        const rowShows = tr => tr.classList.contains('trace-table-row-revealed') ||
            !wrapper.matches('.trace-table--hide-until-run, .trace-table--stepping')

        function light(lineEl, rows) {
            content.querySelectorAll('.trace-table-linked').forEach(el => el.classList.remove('trace-table-linked'))
            lineEl?.classList.add('trace-table-linked')
            rows.forEach(tr => tr.classList.add('trace-table-linked'))
            wrapper.classList.toggle('trace-table--linking', !!lineEl || rows.length > 0)
        }

        content.addEventListener('mouseover', event => {
            const lineEl = event.target.closest('.trace-table-code-line')
            if (lineEl) {
                const rows = tbody.querySelectorAll(`tr[data-line-index="${lineEl.dataset.lineIndex}"]`)
                return light(lineEl, Array.from(rows).filter(rowShows))
            }
            const tr = event.target.closest('tbody tr')
            if (!tr || !rowShows(tr) || !tr.dataset.lineIndex) return light(null, [])
            light(codeList.querySelector(`[data-line-index="${tr.dataset.lineIndex}"]`), [tr])
        })
        content.addEventListener('mouseleave', () => light(null, []))
    }

    function applyConditionClass(lineEl, row) {
        if (row.kind === 'control' && (row.conditionResult === true || row.branchKind === 'else')) {
            lineEl.classList.add('trace-table-condition-true')
        }
        if (row.kind === 'control' && row.conditionResult === false) {
            lineEl.classList.add('trace-table-condition-false')
        }
    }

    function renderTraceTable(container, originalLines, variableOrder, tableRows, options = {}) {
        const adapter = options.adapter || getLanguageAdapter(options.sourceLanguage)
        const wrapper = document.createElement('div')
        wrapper.className = 'plugin-wrapper trace-table-wrapper'
        if (options.hideUntilRun) {
            wrapper.classList.add(TRACE_TABLE_CONFIG.cssClasses.hideUntilRun)
        }
        if (options.blankTemplate) {
            wrapper.classList.add('trace-table--blank')
        }

        const header = document.createElement('div')
        header.className = 'plugin-header trace-table-header'
        const headerConfig = options.headerConfig || { show: true, title: null, subtitle: null }
        if (headerConfig.show) {
            const titleText = headerConfig.title ?? TRACE_TABLE_CONFIG.uiText.title
            const subtitleText = headerConfig.subtitle !== null ? headerConfig.subtitle : TRACE_TABLE_CONFIG.uiText.subtitle
            const subtitleHtml = subtitleText ? `<p class="plugin-subtitle trace-table-subtitle">${escapeHtml(subtitleText)}</p>` : ''
            header.innerHTML = `<h3 class="plugin-title trace-table-title">${escapeHtml(titleText)}</h3>${subtitleHtml}`
            wrapper.appendChild(header)
        }

        const content = document.createElement('div')
        content.className = 'trace-table-content'

        const codePanel = document.createElement('div')
        codePanel.className = 'trace-table-code-panel'
        const codeList = document.createElement('div')
        codeList.className = 'trace-table-code-list'

        originalLines.forEach((line, idx) => {
            const lineEl = document.createElement('div')
            lineEl.className = 'trace-table-code-line'
            lineEl.dataset.lineIndex = String(idx)
            const prismLanguage = options.sourceLanguage || 'python'
            const prismGrammar = window.Prism && Prism.languages[prismLanguage]
            const highlighted = prismGrammar
                ? Prism.highlight(line || '', prismGrammar, prismLanguage)
                : escapeHtml(line || '')
            lineEl.innerHTML = `<span class="trace-table-code-number">${idx + 1}</span><code class="language-${prismLanguage}">${highlighted}</code>`
            codeList.appendChild(lineEl)
        })

        codePanel.appendChild(codeList)
        content.appendChild(codePanel)

        const tablePanel = document.createElement('div')
        tablePanel.className = 'trace-table-panel'
        const table = document.createElement('table')
        table.className = 'trace-table'

        const thead = document.createElement('thead')
        const headerRow = document.createElement('tr')
        const lineTh = document.createElement('th')
        lineTh.textContent = TRACE_TABLE_CONFIG.uiText.lineHeader
        headerRow.appendChild(lineTh)
        variableOrder.forEach(name => {
            const th = document.createElement('th')
            if (options.blankTemplate) {
                appendCellInput(th, '?', `Variable name ${name}`)
            } else {
                th.textContent = name
            }
            headerRow.appendChild(th)
        })
        const outputTh = document.createElement('th')
        outputTh.textContent = TRACE_TABLE_CONFIG.uiText.outputHeader
        headerRow.appendChild(outputTh)
        thead.appendChild(headerRow)
        table.appendChild(thead)

        const tbody = document.createElement('tbody')
        tableRows.forEach((row, idx) => {
            const tr = document.createElement('tr')
            tr.dataset.stepIndex = String(idx)
            tr.dataset.lineIndex = row.lineIndex === null ? '' : String(row.lineIndex)
            if (row.kind === 'done') tr.classList.add('trace-table-row-done')

            const lineTd = document.createElement('td')
            lineTd.className = 'trace-table-line-number'
            if (options.blankTemplate && row.kind !== 'done') {
                appendCellInput(lineTd, '—', `Line number for row ${idx + 1}`)
            } else {
                lineTd.textContent = String(row.lineNumber)
            }
            tr.appendChild(lineTd)

            variableOrder.forEach(name => {
                const td = document.createElement('td')
                td.dataset.varName = name
                if (options.blankTemplate) {
                    appendCellInput(td, '—', `Row ${idx + 1}, variable ${name}`)
                } else if (Object.prototype.hasOwnProperty.call(row.variables, name)) {
                    const value = row.variables[name]
                    td.innerHTML = formatValueHtml(value, adapter)
                    applyValueCellTypeClasses(td, value)
                } else {
                    td.textContent = '—'
                    td.className = 'trace-table-cell-empty'
                }
                tr.appendChild(td)
            })

            const outputTd = document.createElement('td')
            outputTd.className = 'trace-table-output'
            if (options.blankTemplate) {
                appendCellInput(outputTd, '—', `Row ${idx + 1}, output`)
            } else {
                outputTd.textContent = row.output ? row.output : '—'
                if (!row.output) outputTd.classList.add('trace-table-cell-empty')
            }
            tr.appendChild(outputTd)

            tbody.appendChild(tr)
        })

        table.appendChild(tbody)
        tablePanel.appendChild(table)
        content.appendChild(tablePanel)
        wrapper.appendChild(content)

        if (options.blankTemplate) {
            // Auto-size inputs as user types, accounting for 1rem horizontal padding
            const inputs = wrapper.querySelectorAll('.trace-table-cell-input')
            inputs.forEach(input => {
                function resizeInput() {
                    input.style.width = '3rem'
                    const scrollWidth = input.scrollWidth
                    // Account for 1rem (16px) padding on each side = 32px total, plus safety margin
                    input.style.width = Math.max(scrollWidth + 24, 48) + 'px'
                }
                input.addEventListener('input', resizeInput)
                resizeInput()
            })

            container.appendChild(wrapper)
            return
        }

        const controls = document.createElement('div')
        controls.className = 'trace-table-controls'

        const group = document.createElement('div')
        group.className = 'trace-table-button-group'

        const playBtn = createTraceButton('trace-table-btn trace-table-btn-play btn-go', TRACE_TABLE_CONFIG.uiText.buttons.play)
        const nextBtn = createTraceButton('trace-table-btn trace-table-btn-step btn-next', TRACE_TABLE_CONFIG.uiText.buttons.next)
        const resetBtn = createTraceButton('trace-table-btn trace-table-btn-reset btn-reset', TRACE_TABLE_CONFIG.uiText.buttons.reset)

        group.appendChild(playBtn)
        group.appendChild(nextBtn)
        group.appendChild(resetBtn)
        controls.appendChild(group)
        wrapper.appendChild(controls)

        container.appendChild(wrapper)

        let step = -1
        let timer = null
        let stepping = false

        function stopAutoPlay() {
            if (timer) {
                clearTimeout(timer)
                timer = null
            }
            playBtn.textContent = TRACE_TABLE_CONFIG.uiText.buttons.play
            playBtn.classList.remove('running')
        }

        function startAutoPlay() {
            playBtn.textContent = TRACE_TABLE_CONFIG.uiText.buttons.pause
            playBtn.classList.add('running')
            nextBtn.disabled = true

            function loop() {
                if (step < tableRows.length - 1) {
                    nextStep()
                    timer = setTimeout(loop, TRACE_TABLE_CONFIG.autoplayDelayMs)
                } else {
                    pause()
                }
            }

            loop()
        }

        function setStep(newStep) {
            if (newStep < -1 || newStep >= tableRows.length) {
                return
            }

            step = newStep

            clearStepVisualState(codeList, table)

            if (stepping) {
                updateRevealedRows(tbody, step)
            }

            if (step >= 0 && step < tableRows.length) {
                const row = tableRows[step]
                const rowEl = table.querySelector(`tbody tr[data-step-index="${step}"]`)

                if (row.lineIndex !== null) {
                    const lineEl = codeList.querySelector(`[data-line-index="${row.lineIndex}"]`)
                    if (lineEl) {
                        lineEl.classList.add('active')
                        applyConditionClass(lineEl, row)
                    }
                }

                if (rowEl) {
                    rowEl.classList.add('active')
                    row.changedVars.forEach(name => {
                        const td = rowEl.querySelector(`td[data-var-name="${name}"]`)
                        if (td) td.classList.add('trace-table-cell-changed')
                    })
                    if (row.kind === 'print') {
                        const outputTd = rowEl.querySelector('td.trace-table-output')
                        if (outputTd) outputTd.classList.add('trace-table-output-active')
                    }
                }
            }

            const atEnd = step >= tableRows.length - 1
            playBtn.disabled = atEnd
            nextBtn.disabled = atEnd || !!timer
        }

        function nextStep() {
            if (!stepping) {
                stepping = true
                wrapper.classList.add('trace-table--stepping')
            }
            if (step < tableRows.length - 1) setStep(step + 1)
        }

        function play() {
            if (timer) {
                pause()
                return
            }

            if (!stepping) {
                stepping = true
                wrapper.classList.add('trace-table--stepping')
            }

            startAutoPlay()
        }

        function pause() {
            stopAutoPlay()
            playBtn.disabled = step >= tableRows.length - 1
            nextBtn.disabled = step >= tableRows.length - 1
        }

        function reset() {
            pause()
            stepping = false
            wrapper.classList.remove('trace-table--stepping')
            tbody.querySelectorAll('tr').forEach(tr => tr.classList.remove('trace-table-row-revealed'))
            setStep(-1)
        }

        linkLinesAndRows(wrapper, content, codeList, tbody)
        playBtn.addEventListener('click', play)
        nextBtn.addEventListener('click', nextStep)
        resetBtn.addEventListener('click', reset)

        if (tableRows.length > 0) {
            setStep(-1)
        } else {
            playBtn.disabled = true
            nextBtn.disabled = true
        }
    }

    function renderError(container, message) {
        renderErrorBox(container, message, 'trace-table-error')
    }

    const docsifyTraceTable = function (hook) {
        hook.afterEach(function (html) {
            return html.replace(
                /<pre\b[^>]*\blanguage-(?:python|kotlin|javascript|js)\s+trace\b[^>]*>[\s\S]*?<\/pre>/g,
                (preBlock) => `<div class="trace-table-block">${preBlock}</div>`
            )
        })

        hook.doneEach(function () {
            window.DocsifyUtils.processBlocks('trace-table', codeEl => {
                const sourceCode = codeEl.textContent
                const container = document.createElement('div')
                container.className = 'trace-table-container'

                const pre = codeEl.parentElement
                const renderOptions = getTraceRenderOptions(pre, codeEl)
                const wrapper = pre.parentElement
                wrapper.parentElement.replaceChild(container, wrapper)

                try {
                    const adapter = getLanguageAdapter(renderOptions.sourceLanguage)
                    const parsed = adapter.parseProgram(sourceCode)
                    const traceProgram = {
                        lines: parsed.lines,
                        statements: parsed.statements
                    }
                    const { variableOrder, tableRows } = renderOptions.blankTemplate
                        ? buildBlankTemplateTable(traceProgram, adapter)
                        : buildTraceTable(runTrace(traceProgram, adapter))
                    renderTraceTable(container, parsed.lines, variableOrder, tableRows, { ...renderOptions, adapter })
                } catch (err) {
                    renderError(container, `Trace Error: ${err.message}`)
                }
            }, { selector: '.trace-table-block pre code' })
        })
    }

    window.DocsifyUtils.registerPlugin(docsifyTraceTable)
})()
