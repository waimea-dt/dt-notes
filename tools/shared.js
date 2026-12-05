/**
 * shared.js - Helpers for the check tools (tools/css, tools/anim): the repo path, puppeteer, a static
 * server for a docs/ folder, the _tests page list and a committed copy of docs/ to compare against.
 *
 *   const { REPO, loadPuppeteer, serve, testPages, changedPages, exportDocs } = require('../shared')
 */

const fs = require('fs')
const os = require('os')
const path = require('path')
const http = require('http')
const { execSync } = require('child_process')

const REPO = path.resolve(__dirname, '..')

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.md': 'text/markdown', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.json': 'application/json' }

// puppeteer is installed globally (NODE_PATH on Fedora; npm root -g otherwise)
function loadPuppeteer() {
  try { return require('puppeteer') } catch {
    return require(path.join(execSync('npm root -g', { encoding: 'utf8' }).trim(), 'puppeteer'))
  }
}

// A static server for a docs/ folder on a free port; resolves once listening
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

// Every docs/_tests page name (README and the _smoke / _components pages included)
const testPages = () => fs.readdirSync(path.join(REPO, 'docs/_tests'))
  .filter((f) => f.endsWith('.md') && f !== '_sidebar.md').map((f) => f.replace(/\.md$/, ''))

// The _tests pages named like a CSS file changed since ref
function changedPages(ref) {
  const changed = execSync(`git diff --name-only ${ref} -- docs/_css`, { cwd: REPO, encoding: 'utf8' })
    .split('\n').filter(Boolean).map((f) => path.basename(f, '.css'))
  const available = new Set(testPages())
  return [...new Set(changed.filter((n) => available.has(n)))]
}

// docs/ as committed at ref, in a temp folder: { docs, remove }. Call remove() in a finally.
function exportDocs(ref, label) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `${label}-`))
  const remove = () => fs.rmSync(dir, { recursive: true, force: true })
  try {
    execSync(`git archive ${ref} docs | tar -x -C "${dir}"`, { cwd: REPO, stdio: ['ignore', 'ignore', 'inherit'] })
  } catch (e) {
    remove()
    throw e
  }
  return { docs: path.join(dir, 'docs'), remove }
}

module.exports = { REPO, loadPuppeteer, serve, testPages, changedPages, exportDocs }
