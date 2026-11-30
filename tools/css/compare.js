/**
 * compare.js - Before / after check for CSS changes: loads docs/_tests pages with a committed copy of
 * docs/ and the working one (headless Chrome via puppeteer), records the computed styles of every
 * element in the page content, and lists what changed, per page and property.
 *
 *   node tools/css/compare.js                       # pages whose CSS changed since HEAD, light + dark
 *   node tools/css/compare.js code tables quiz      # these _tests pages
 *   node tools/css/compare.js @mac @                # site routes too (@mac = #/mac, @ = home)
 *   node tools/css/compare.js --all                 # every _tests page (slow)
 *   node tools/css/compare.js --ref 1044238 --themes light code
 *
 * A refactor should change nothing. Widgets with random or animated content (algo-race, bin-packing,
 * calc, drag-drop, knapsack...) differ run to run, so judge those by which properties moved.
 * Each capture starts with saved plugin state cleared; the HTTP cache is shared so libraries load.
 */

const fs = require('fs')
const os = require('os')
const path = require('path')
const http = require('http')
const { execSync } = require('child_process')

const REPO = path.resolve(__dirname, '../..')
const PROPS = ['color', 'background-color', 'background-image', 'border-color', 'border-width', 'border-radius',
  'padding', 'margin', 'gap', 'font-family', 'font-size', 'font-weight', 'line-height', 'box-shadow', 'width', 'height', 'opacity', 'display']
const FREEZE = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.md': 'text/markdown', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.json': 'application/json' }

// puppeteer is installed globally (NODE_PATH on Fedora; npm root -g otherwise)
function loadPuppeteer() {
  try { return require('puppeteer') } catch {
    return require(path.join(execSync('npm root -g', { encoding: 'utf8' }).trim(), 'puppeteer'))
  }
}

function parseArgs(argv) {
  const opts = { ref: 'HEAD', themes: ['light', 'dark'], all: false, detail: false, pages: [] }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--ref') opts.ref = argv[++i]
    else if (argv[i] === '--themes') opts.themes = argv[++i].split(',')
    else if (argv[i] === '--all') opts.all = true
    else if (argv[i] === '--detail') opts.detail = true
    else opts.pages.push(argv[i])
  }
  return opts
}

const testPages = () => fs.readdirSync(path.join(REPO, 'docs/_tests'))
  .filter((f) => f.endsWith('.md') && f !== '_sidebar.md').map((f) => f.replace(/\.md$/, ''))

// Default pages: _tests pages named like a changed CSS file, plus README (sidebar + theme)
function changedPages(ref) {
  const changed = execSync(`git diff --name-only ${ref} -- docs/_css`, { cwd: REPO, encoding: 'utf8' })
    .split('\n').filter(Boolean).map((f) => path.basename(f, '.css'))
  const available = new Set(testPages())
  return [...new Set(['README', ...changed.filter((n) => available.has(n))])]
}

function serve(root) {
  const server = http.createServer((req, res) => {
    const p = path.join(root, decodeURIComponent(req.url.split('?')[0]))
    const file = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end() }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' })
      res.end(data)
    })
  })
  return new Promise((resolve) => server.listen(0, () => resolve(server)))
}

// Runs in the page: computed styles of the content (and sidebar on README), keyed by DOM path.
// Keys use tag and position only, so a change to an element's classes still compares it to itself.
function fingerprint(props, withSidebar) {
  const roots = [document.querySelector('.markdown-section'), withSidebar && document.querySelector('.sidebar')].filter(Boolean)
  const keyOf = (el) => {
    const parts = []
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0
      parts.unshift(`${n.tagName.toLowerCase()}:${i}`)
    }
    return parts.join('>')
  }
  const out = {}
  for (const root of roots) {
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue
      const cs = getComputedStyle(el)
      out[keyOf(el)] = props.map((p) => cs.getPropertyValue(p))
    }
  }
  return out
}

async function captureAll(browser, base, pages, themes, label, progress) {
  const context = await browser.createBrowserContext()
  const results = {}, errors = []
  try {
    for (const name of pages) {
      for (const theme of themes) {
        const key = `${name} [${theme}]`
        const page = await context.newPage()
        try {
          await page.setViewport({ width: 1280, height: 900 })
          const cdp = await page.createCDPSession()
          await cdp.send('Storage.clearDataForOrigin', { origin: base, storageTypes: 'local_storage,session_storage,indexeddb,cookies' })
          page.on('pageerror', (e) => errors.push(`${key}: ${e.message.split('\n')[0]}`))
          const route = name.startsWith('@') ? `#/${name.slice(1)}` : `#/_tests/${name}`
          await page.goto(`${base}/${route}`, { waitUntil: 'networkidle2', timeout: 30000 })
          await page.addStyleTag({ content: FREEZE })
          await page.evaluate((t) => window.DocsifyUtils.applyTheme(t), theme)
          await new Promise((r) => setTimeout(r, 800))
          results[key] = await page.evaluate(fingerprint, PROPS, name === 'README')
        } catch (e) {
          errors.push(`${key}: CAPTURE FAILED ${e.message.split('\n')[0]}`)
        } finally {
          await page.close()
        }
        progress(label, key)
      }
    }
  } finally {
    await context.close()
  }
  return { results, errors }
}

// Per page: each changed property with its two most common before -> after values
// (with detail, also the first few elements behind each property's change)
function summarise(before, after, detail) {
  const short = (v) => (v.length > 44 ? v.slice(0, 44) + '…' : v)
  const where = {}
  let changedPages = 0
  for (const key of Object.keys(after)) {
    const a = before[key], b = after[key]
    if (!a) continue
    const tally = {}
    let added = 0, removed = 0
    for (const el of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(el in a)) { added++; continue }
      if (!(el in b)) { removed++; continue }
      PROPS.forEach((p, i) => {
        if (a[el][i] === b[el][i]) return
        const t = `${short(a[el][i])} -> ${short(b[el][i])}`
        tally[p] ??= {}
        tally[p][t] = (tally[p][t] || 0) + 1
        ;(where[p] ??= []).push(el.split('>').slice(-3).join('>'))
      })
    }
    if (!Object.keys(tally).length && !added && !removed) continue
    changedPages++
    console.log(`\n${key}${added || removed ? `  (+${added} / -${removed} elements)` : ''}`)
    for (const [p, ts] of Object.entries(tally)) {
      const top = Object.entries(ts).sort((x, y) => y[1] - x[1]).slice(0, 2)
      console.log(`  ${p.padEnd(17)} ${top.map(([t, n]) => `${n}x ${t}`).join('  |  ')}`)
      if (detail) console.log(`  ${' '.repeat(17)} at ${[...new Set(where[p])].slice(0, 4).join(', ')}`)
    }
    for (const p in where) delete where[p]
  }
  return changedPages
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  const pages = opts.all ? testPages() : opts.pages.length ? opts.pages : changedPages(opts.ref)
  const total = pages.length * opts.themes.length * 2
  console.log(`${pages.length} page(s) x ${opts.themes.length} theme(s), ${opts.ref} against the working tree: ${pages.join(', ')}`)

  const refDir = fs.mkdtempSync(path.join(os.tmpdir(), 'css-compare-'))
  const servers = []
  const puppeteer = loadPuppeteer()
  const browser = await puppeteer.launch()
  try {
    execSync(`git archive ${opts.ref} docs | tar -x -C "${refDir}"`, { cwd: REPO, stdio: ['ignore', 'ignore', 'inherit'] })
    const [refServer, workServer] = await Promise.all([serve(path.join(refDir, 'docs')), serve(path.join(REPO, 'docs'))])
    servers.push(refServer, workServer)
    let done = 0
    const progress = (label, key) => console.log(`PROGRESS ${++done}/${total} (${Math.round(100 * done / total)}%) ${label} ${key}`)
    const before = await captureAll(browser, `http://localhost:${refServer.address().port}`, pages, opts.themes, 'before', progress)
    const after = await captureAll(browser, `http://localhost:${workServer.address().port}`, pages, opts.themes, 'after', progress)

    const changed = summarise(before.results, after.results, opts.detail)
    const newErrors = after.errors.filter((e) => !before.errors.includes(e))
    if (newErrors.length) console.log(`\nNew page errors:\n  ${newErrors.join('\n  ')}`)
    console.log(`\n${changed} of ${Object.keys(after.results).length} page/theme captures changed${newErrors.length ? `, ${newErrors.length} new error(s)` : ''}`)
    process.exitCode = changed || newErrors.length ? 1 : 0
  } finally {
    await browser.close()
    for (const s of servers) s.close()
    fs.rmSync(refDir, { recursive: true, force: true })
  }
}

main()
