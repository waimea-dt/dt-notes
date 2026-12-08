/**
 * lint.js - Checks the site CSS (docs/_css) against the conventions in .claude/CLAUDE.md and lists
 * each problem as file:line.
 *
 *   node .dev/tools/css/lint.js
 *
 * Checks:
 *   undefined    var(--x) with no fallback, defined nowhere (site CSS, Docsify core + search plugin,
 *                or set by JS / markdown)
 *   unused       a custom property nothing reads (CSS, JS, markdown, Docsify, reveal.js --r-*)
 *   colour       a hard-coded colour in a rule (named vars and var() fallbacks are fine)
 *   important    !important without a comment saying why
 *   alias        a plugin var that only copies a size token (--x-gap: var(--space-s))
 *   redefine     a theme.css scale or core colour token redefined elsewhere without a comment saying
 *                why (component settings like --button-* are meant to be overridden)
 *   em           a spacing var in em, in a file without the "em on purpose" note
 *   literal      a px / rem (or em, see above) padding, margin, gap, font-size or border-radius in a
 *                rule: use the --space-* / --font-size-* / --border-radius* tokens, or comment why not
 *   shadow       a blurred box-shadow (or *-shadow var) that isn't a --box-shadow-s/m/l token; focus rings
 *                and inset lines are fine. macintosh, speech and scratch-stage are hand-tuned: exempt
 *   header       missing standard header (/** Title ... Scope: ...)
 *   prefix       a var owned by this file that doesn't start with the file's prefix
 *
 * docs/_css/easter is exempt from the token and colour rules: its themes redefine tokens on purpose.
 * Docsify's CSS is fetched from the CDN (URLs from docs/index.html) and cached in the temp folder.
 */

const fs = require('fs')
const os = require('os')
const path = require('path')
const crypto = require('crypto')
const { execSync } = require('child_process')

const REPO = path.resolve(__dirname, '../../..')
const DOCS = path.join(REPO, 'docs')
const CSS_DIR = path.join(DOCS, '_css')
const THEME = 'core/theme.css'
const EXEMPT = /^easter\//
const SIZE_TOKEN = /^--(space-(xxxs|xxs|xs|s|m|l|xl|xxl|xxxl)|font-size-(xxs|xs|s|m|l|xl|xxl)|border-radius(-xs|-s)?)$/
// Files with more than one legitimate var prefix (sub-components of one plugin)
const EXTRA_PREFIXES = {
  'database/database.css': ['--schema-', '--db-'],
  'core/plugin-parts.css': ['--border-radius-', '--toast-'],
}
const CORE_TOKEN =/^--(space-|font-size-|border-radius|color-|theme-color|secondary-color|tertiary-color|palette-color|shadow-color)/
const COLOUR =/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch|oklab|lab|lch)\(|\b(white|black|red|green|blue|yellow|orange|purple|pink|grey|gray|navy|teal|lime|silver|maroon|olive|aqua|fuchsia)\b/i

// literal / shadow checks: properties the size scales cover, and files hand-tuned on purpose
const SCALED = /^(padding|margin|gap|row-gap|column-gap)(-[a-z-]+)?$|^font-size$|^border(-[a-z]+)*-radius$/
const LITERAL_EXEMPT = /^(easter\/|content\/(macintosh|speech)\.css$|coding\/scratch-stage\.css$)/
const stripVars = (value) => value.replace(/var\([^()]*(\([^()]*\)[^()]*)*\)/g, '')
// a px / rem length (0 aside), or em unless the file scales with its own font size
const lengthLiteral = (value, emOk) => {
  const v = stripVars(value).replace(/(^|[^\w.])0(px|rem|em)\b/g, '$1')
  return /(^|[^\w.-])(\d*\.)?\d+(px|rem)\b/.test(v) || (!emOk && /(^|[^\w.-])(\d*\.)?\d+em\b/.test(v))
}
// a shadow layer with a blur that isn't a token (focus rings and inset lines have no blur and are fine)
const literalElevation = (value) => stripVars(value).split(/,(?![^(]*\))/).some((layer) => {
  if (/inset|none/.test(layer)) return false
  const lengths = layer.match(/-?(\d*\.)?\d+(px|rem|em)?\b/g) || []
  return lengths.length >= 3 && parseFloat(lengths[2]) !== 0
})

const walk = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name), ext) : e.name.endsWith(ext) ? [path.join(dir, e.name)] : [])
const rel = (file) => path.relative(CSS_DIR, file).replace(/\\/g, '/')
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Comments blanked out (keeping line numbers), so code checks don't see them
const blankComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))

// Docsify core CSS + search plugin JS, from the URLs in index.html, cached by URL
function vendorText() {
  const html = fs.readFileSync(path.join(DOCS, 'index.html'), 'utf8')
  const urls = [...html.matchAll(/https:\/\/cdn\.jsdelivr\.net\/npm\/docsify@[^"']+?(?:themes\/core\.min\.css|plugins\/search\.min\.js)/g)].map((m) => m[0])
  return urls.map((url) => {
    const cache = path.join(os.tmpdir(), `dt-notes-css-${crypto.createHash('md5').update(url).digest('hex')}.txt`)
    if (!fs.existsSync(cache)) {
      try {
        fs.writeFileSync(cache, execSync(`node -e "fetch('${url}').then(r => r.text()).then(t => process.stdout.write(t))"`, { encoding: 'utf8', maxBuffer: 1 << 24 }))
      } catch {
        console.warn(`couldn't fetch ${url}: Docsify's vars are unknown, so undefined / unused results may be off`)
        return ''
      }
    }
    return fs.readFileSync(cache, 'utf8')
  }).join('\n')
}

const files = walk(CSS_DIR, '.css').map((file) => ({ file, rel: rel(file), text: fs.readFileSync(file, 'utf8') }))
for (const f of files) f.code = blankComments(f.text)
const allCode = files.map((f) => f.code).join('\n')
const outside = [...walk(path.join(DOCS, '_plugins'), '.js'), ...walk(DOCS, '.md'), path.join(DOCS, 'index.html')]
  .map((file) => fs.readFileSync(file, 'utf8')).join('\n')
const vendor = vendorText()

const defsIn = (code) => [...code.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1])
const definedSite = new Set(defsIn(allCode))
const vendorDefs = new Set(defsIn(vendor))
const reads = (v) => new RegExp(`var\\(\\s*${esc(v)}\\b`).test(allCode) || new RegExp(`var\\(\\s*${esc(v)}\\b`).test(vendor) || outside.includes(v) || v.startsWith('--r-')
const themeTokens = new Set(defsIn(files.find((f) => f.rel === THEME)?.code ?? ''))
const defCount = {}
for (const v of defsIn(allCode)) defCount[v] = (defCount[v] || 0) + 1
// Files defining each var. A var whose first word matches another file's name (--icon-size, icons.css)
// is that component's setting: other files may set it. Otherwise each file defining it owns its copy.
const definers = {}
for (const f of files) for (const v of defsIn(f.code)) (definers[v] ??= new Set()).add(f.rel)
// A var sharing a vendor family's first two words (--plugin-search-*) extends that vendor's namespace
const vendorFamily = (v) => { const fam = v.split('-').slice(0, 4).join('-') + '-'; return [...vendorDefs].some((d) => d.startsWith(fam)) }
const settingOf = (v, file) => [...(definers[v] ?? [])].some((d) => d !== file && path.basename(d, '.css').startsWith(v.slice(2).split('-')[0]))

const problems = []
const report = (f, index, kind, message) => {
  const line = f.text.slice(0, index).split('\n').length
  problems.push(`${f.rel}:${line}  ${kind.padEnd(9)} ${message}`)
}

for (const f of files) {
  const exempt = EXEMPT.test(f.rel)
  const lines = f.text.split('\n')
  const commentOn = (index) => /\/\*/.test(lines[f.text.slice(0, index).split('\n').length - 1])

  // header
  if (!/^\/\*\* \S[^\n]*\n \* \S/.test(f.text) || !/\n \* Scope: /.test(f.text.slice(0, 2000))) report(f, 0, 'header', 'missing standard header (title, purpose, Scope:)')

  // undefined
  for (const m of f.code.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
    const v = m[1]
    if (!definedSite.has(v) && !vendorDefs.has(v) && !outside.includes(v)) report(f, m.index, 'undefined', v)
  }

  if (exempt) continue

  // unused
  for (const m of f.code.matchAll(/(--[\w-]+)\s*:/g)) if (!reads(m[1])) report(f, m.index, 'unused', m[1])

  // important
  for (const m of f.code.matchAll(/!important/g)) if (!commentOn(m.index)) report(f, m.index, 'important', 'no comment saying why')

  // colour: rule declarations only (custom property definitions are the named vars)
  for (const m of f.code.matchAll(/(^|[;{])\s*([a-z][a-z-]*)\s*:([^;{}]*)/gm)) {
    const value = m[3].replace(/url\([^)]*\)/g, '').replace(/var\([^()]*(\([^()]*\)[^()]*)*\)/g, '')
    if (COLOUR.test(value) && f.rel !== THEME) report(f, m.index + m[0].indexOf(m[2]), 'colour', `${m[2]}:${m[3].trim().slice(0, 60)}`)
  }

  // literal / shadow: sizes the theme scales cover, and elevation shadows, use the tokens
  if (!LITERAL_EXEMPT.test(f.rel)) {
    const emOk = /em on purpose/.test(f.text)
    for (const m of f.code.matchAll(/(^|[;{])\s*([a-z][a-z-]*|--[\w-]*shadow[\w-]*)\s*:([^;{}]*)/gm)) {
      const [, , prop, value] = m
      const at = m.index + m[0].indexOf(prop)
      if (commentOn(at) || f.rel === THEME) continue
      const pill = /radius/.test(prop) && /^\s*(([5-9]\d|\d{3,})px|\d{2,}(\.\d+)?(r?em|vh))\s*$/.test(value)
      if (SCALED.test(prop) && !pill && lengthLiteral(value, emOk)) report(f, at, 'literal', `${prop}:${value.trim().slice(0, 60)} - use a size token`)
      if (/(^box-shadow$|shadow)/.test(prop) && prop !== 'text-shadow' && literalElevation(value)) report(f, at, 'shadow', `${prop}:${value.trim().slice(0, 60)} - use a --box-shadow-s/m/l token`)
    }
  }

  // alias / redefine / em / prefix: custom property definitions
  const ownVars = []
  for (const m of f.code.matchAll(/(--[\w-]+)\s*:\s*([^;{}]*)/g)) {
    const [, v, value] = m
    const at = m.index
    if (f.rel !== THEME && /^var\((--[\w-]+)\)$/.test(value.trim()) && SIZE_TOKEN.test(value.trim().slice(4, -1)) && !SIZE_TOKEN.test(v) && defCount[v] === 1 && !vendorDefs.has(v) && !v.startsWith('--r-'))
      report(f, at, 'alias', `${v}: ${value.trim()} - use the token directly`)
    // Scales and core colours are fixed; component settings (--button-*, --plugin-*, Docsify's vars) are meant to be overridden
    if (f.rel !== THEME && themeTokens.has(v) && CORE_TOKEN.test(v) && !commentOn(at)) report(f, at, 'redefine', `${v} is a theme.css token`)
    if (/(gap|padding|margin|space)/.test(v) && /\d(\.\d+)?em\b/.test(value) && !/em on purpose/.test(f.text)) report(f, at, 'em', `${v}: ${value.trim()}`)
    if (!settingOf(v, f.rel) && !themeTokens.has(v) && !vendorDefs.has(v) && !vendorFamily(v) && !v.startsWith('--r-')) ownVars.push({ v, at })
  }

  // prefix: the file's own vars share its main prefix (the most common first word, or the file name)
  if (ownVars.length) {
    const first = (v) => v.slice(2).split('-')[0]
    const unique = [...new Set(ownVars.map(({ v }) => v))]
    const counts = {}
    for (const v of unique) counts[first(v)] = (counts[first(v)] || 0) + 1
    const [top, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
    const name = path.basename(f.rel, '.css')
    const allowed = [n >= unique.length / 2 ? `--${top}-` : `--${name}-`, `--${name}-`, ...(EXTRA_PREFIXES[f.rel] ?? [])]
    const seen = new Set()
    for (const { v, at } of ownVars) {
      if (seen.has(v) || allowed.some((p) => v.startsWith(p))) continue
      seen.add(v)
      report(f, at, 'prefix', `${v} (expected ${allowed[0]}…)`)
    }
  }
}

for (const p of problems) console.log(p)
console.log(`${files.length} files, ${problems.length} problem${problems.length === 1 ? '' : 's'}`)
process.exitCode = problems.length ? 1 : 0
