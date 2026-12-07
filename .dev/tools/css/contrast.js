/**
 * contrast.js - Text contrast and page errors, before / after: loads docs/_tests pages with a committed
 * copy of docs/ and the working one (headless Chrome via puppeteer), in light and dark, and checks every
 * visible piece of text in the page content against the background it really sits on (WCAG: 4.5,
 * 3 for large text). Lists the failures and page errors the working tree adds.
 *
 *   node .dev/tools/css/contrast.js                      # pages whose CSS changed since HEAD
 *   node .dev/tools/css/contrast.js quiz calc            # these _tests pages
 *   node .dev/tools/css/contrast.js --all                # every _tests page (slow: ~15 min)
 *   node .dev/tools/css/contrast.js --ref c5bf9d5b --all --list --shots /tmp/shots
 *
 *   --list    every failure in the working tree, not only new ones
 *   --shots   also save a screenshot of each page's content per theme (working tree) to this folder
 *
 * Skipped: text in svg / canvas / code / slides, disabled controls, faded (opacity < 0.95) and hidden
 * text, and text over a gradient or image (its background can't be worked out).
 */

const fs = require('fs')
const path = require('path')
const { REPO, loadPuppeteer, serve, testPages, changedPages, exportDocs } = require('../shared')

const FREEZE = '*,*::before,*::after{animation:none!important;transition:none!important}'
function parseArgs(argv) {
  const opts = { ref: 'HEAD', themes: ['light', 'dark'], all: false, list: false, shots: null, pages: [] }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--ref') opts.ref = argv[++i]
    else if (argv[i] === '--themes') opts.themes = argv[++i].split(',')
    else if (argv[i] === '--all') opts.all = true
    else if (argv[i] === '--list') opts.list = true
    else if (argv[i] === '--shots') opts.shots = argv[++i]
    else opts.pages.push(argv[i])
  }
  return opts
}

// Runs in the page: each element with its own visible text whose colour, over its real background, fails
function contrastFailures() {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data] }
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const over = (top, bottom) => { const a = top[3] / 255; return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(255) }
  const backgroundOf = (el) => {
    const layers = []
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e)
      if (cs.backgroundImage !== 'none' && !e.matches('select')) return null   // a select's image is its chevron
      const c = rgba(cs.backgroundColor)
      if (c[3]) { layers.push(c); if (c[3] === 255) break }
    }
    let bg = rgba(getComputedStyle(document.documentElement).backgroundColor)
    if (!bg[3]) bg = [255, 255, 255, 255]
    for (const layer of layers.reverse()) bg = over(layer, bg)
    return bg
  }
  const failures = []
  const seen = new Set()
  const walker = document.createTreeWalker(document.querySelector('.markdown-section'), NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement
    if (!walker.currentNode.data.trim() || seen.has(el) || !el.offsetParent) continue
    seen.add(el)
    if (el.closest('svg, canvas, pre, code, .reveal, [aria-hidden="true"], .anim-source, .token, :disabled')) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden') continue
    let opacity = 1
    for (let e = el; e; e = e.parentElement) opacity *= +getComputedStyle(e).opacity
    if (opacity < 0.95) continue   // faded on purpose (inactive, placeholder): not judged
    const bg = backgroundOf(el)
    if (!bg) continue
    const fg = over(rgba(cs.color), bg)
    const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a)
    const ratio = (hi + 0.05) / (lo + 0.05)
    const size = parseFloat(cs.fontSize)
    const need = size >= 24 || (+cs.fontWeight >= 700 && size >= 18.66) ? 3 : 4.5
    if (ratio >= need) continue
    const cls = el.closest('[class]')?.className.toString().split(' ').slice(0, 2).join('.') || ''
    failures.push({ where: `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}`, text: walker.currentNode.data.trim().slice(0, 30), ratio: +ratio.toFixed(2), need })
  }
  return failures
}

async function capture(browser, base, pages, themes, label, shots) {
  const results = {}
  const errors = []
  for (const name of pages) {
    const page = await browser.newPage()
    await page.setViewport({ width: 1200, height: 6000 })
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message.split('\n')[0]}`))
    page.on('console', (m) => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(`${name}: ${m.text().slice(0, 150)}`) })
    try {
      await page.goto(`${base}/#/_tests/${name}`, { waitUntil: 'networkidle0', timeout: 45000 })
      await page.addStyleTag({ content: FREEZE })
      for (const theme of themes) {
        await page.evaluate((t) => { document.documentElement.dataset.theme = t }, theme)
        await new Promise((r) => setTimeout(r, 500))
        results[`${name} ${theme}`] = await page.evaluate(contrastFailures)
        const content = shots && await page.$('.markdown-section')
        if (content) await content.screenshot({ path: path.join(shots, `${name}-${theme}.png`) })
      }
    } catch (e) {
      errors.push(`${name}: ${e.message.split('\n')[0]}`)
    } finally {
      await page.close()
    }
    console.log(`PROGRESS ${label} ${name}`)
  }
  return { results, errors }
}

// The failures in `after` beyond those in `before`, matched by element and text
function added(before, after) {
  const left = new Map()
  for (const f of before) left.set(`${f.where}|${f.text}`, (left.get(`${f.where}|${f.text}`) || 0) + 1)
  return after.filter((f) => {
    const key = `${f.where}|${f.text}`
    if (!left.get(key)) return true
    left.set(key, left.get(key) - 1)
    return false
  })
}

function report(failures) {
  const tally = new Map()
  const example = new Map()
  for (const f of failures) {
    const key = `${f.where} ${f.ratio} / ${f.need}`
    tally.set(key, (tally.get(key) || 0) + 1)
    if (!example.has(key)) example.set(key, f.text)
  }
  return [...tally].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `    ${n}x ${k}  "${example.get(k)}"`).join('\n')
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  const pages = opts.all ? testPages().filter((p) => !p.startsWith('_') && p !== 'README') : opts.pages.length ? opts.pages : changedPages(opts.ref)
  if (!pages.length) return console.log('No pages: name some, or use --all')
  if (opts.shots) fs.mkdirSync(opts.shots, { recursive: true })
  console.log(`${pages.length} page(s) x ${opts.themes.length} theme(s), ${opts.ref} against the working tree`)

  const ref = exportDocs(opts.ref, 'css-contrast')
  const servers = []
  const browser = await loadPuppeteer().launch()
  try {
    const [refServer, workServer] = await Promise.all([serve(ref.docs), serve(path.join(REPO, 'docs'))])
    servers.push(refServer, workServer)
    const refPages = pages.filter((p) => fs.existsSync(path.join(ref.docs, '_tests', `${p}.md`)))
    const before = await capture(browser, `http://localhost:${refServer.address().port}`, refPages, opts.themes, 'before', null)
    const after = await capture(browser, `http://localhost:${workServer.address().port}`, pages, opts.themes, 'after', opts.shots)

    let totalBefore = 0, totalAfter = 0, newCount = 0
    for (const [key, failures] of Object.entries(after.results)) {
      const was = before.results[key] || []
      totalBefore += was.length
      totalAfter += failures.length
      const shown = opts.list ? failures : added(was, failures)
      newCount += added(was, failures).length
      if (shown.length) console.log(`\n${key}: ${shown.length} ${opts.list ? 'failing' : 'new'} (before ${was.length}, after ${failures.length})\n${report(shown)}`)
    }
    const newErrors = after.errors.filter((e) => !before.errors.includes(e))
    if (newErrors.length) console.log(`\nNew page errors:\n  ${newErrors.join('\n  ')}`)
    console.log(`\nContrast failures: ${totalBefore} before, ${totalAfter} after, ${newCount} new; ${newErrors.length} new page error(s)`)
    process.exitCode = newCount || newErrors.length ? 1 : 0
  } finally {
    await browser.close()
    for (const s of servers) s.close()
    ref.remove()
  }
}

main()
