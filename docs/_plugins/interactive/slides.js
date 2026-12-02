/**
 * docsify-slides.js - Renders <slides>...</slides> blocks as embedded reveal.js presentations.
 * Requires reveal.js (no markdown plugin), loaded on demand only on pages that contain slides.
 *
 * How it works: slides are a layout over the page, not a separate document. In beforeEach the
 * slide markers are rewritten into plain HTML wrappers (<section>, <aside>, fragment divs) with
 * the slide markdown left in place, so Docsify compiles the whole page in ONE pass. Every other
 * plugin's beforeEach / afterEach / doneEach therefore treats slide content like page content.
 * This plugin is registered last so those hooks have already run when it finishes the markup
 * (afterEach) and starts reveal.js (doneEach).
 *
 * Usage in markdown (markers must be alone on their line; ignored inside code fences):
 *   <slides>
 *   # Slide One
 *   ---                 start a new slide
 *   # Slide Two
 *   +++ [effect]        start a reveal step, e.g. `+++ fade-up` (`+++ list` steps through list items)
 *   ||| [widths]        three or more lines make columns, e.g. `||| 1fr 2fr` (content before the
 *                       first and after the last marker spans the full width)
 *
 *   Note:               speaker notes (markdown) - everything after it to the end of the slide
 *   Click the deck for focus, then press `s` to open the speaker view.
 *   </slides>
 *
 * Attributes (playback as on <animation>):
 *   name="..." - the deck's name in the VS Code preview pane's block list (not used on the page)
 *   hold="s"   - seconds each slide or step shows while playing (default 5)
 *   autoplay   - plays while on screen (A, the play button, or stepping stops it)
 *   loop       - after the last slide, plays on from the first
 * Every deck can play: A (or reveal.js's play button) plays / pauses (reveal.js's auto-slide).
 *
 * Touch swipes are reveal.js's own (`touch`, on by default); they don't also go back / forward in
 * the browser (DocsifyUtils.preventSwipeNavigation). A double click doesn't select text
 * (DocsifyUtils.preventDoubleClickSelect), except in editors and inputs. While the deck is focused,
 * scrolling steps through it (addDeckWheelStepping); reveal.js's own `mouseWheel` stays off.
 *
 * The VS Code extension (vscode/dt-notes-syntax, preview-pane.js) previews a deck with this file,
 * moving it with `preview-show` events and following its `preview-position` ones (followPreview).
 */

;(function () {
  const deckCleanup = new WeakMap()

  function registerDeckCleanup(deck, cleanupFn) {
    if (typeof cleanupFn !== 'function') return
    const list = deckCleanup.get(deck) || []
    list.push(cleanupFn)
    deckCleanup.set(deck, list)
  }

  const FENCE = /^[ \t]*(`{3,}|~{3,})(.*)$/
  const MARKERS = {
    slide: /^---[ \t]*$/,
    note: /^Note:[ \t]*$/,
    step: /^\+\+\+[ \t]*(.*?)[ \t]*$/,
    column: /^\|\|\|[ \t]*(.*?)[ \t]*$/,
  }
  const DECK_END = '<!-- /slides-deck -->'
  const HOLD_SECONDS = 5 // each step's time while playing, unless hold="s"
  const DECK_BLOCK = /<div class="reveal docsify-slide-deck"[\s\S]*?<!-- \/slides-deck -->/g
  const HEADING_ANCHOR = /<(h[1-6]) id="[^"]*" tabindex="-1"><a href="[^"]*" data-id="[^"]*" class="anchor">([\s\S]*?)<\/a><\/\1>/g

  // Calls visit(line, inCode) for each line; fence lines and lines inside a fenced block are code.
  function scanLines(markdown, visit) {
    let fence = null
    markdown.split('\n').forEach((line) => {
      const match = line.match(FENCE)
      const wasInFence = Boolean(fence)
      if (match && !fence) fence = match[1]
      else if (match && match[1][0] === fence[0] && match[1].length >= fence.length && !match[2].trim()) fence = null
      visit(line, wasInFence || Boolean(match))
    })
  }

  // Splits at whole-line markers outside code: n markers give n + 1 trimmed chunks, and `args`
  // holds each marker's argument (capture group 1).
  function splitAtMarkers(markdown, marker) {
    const chunks = [[]]
    const args = []
    scanLines(markdown, (line, inCode) => {
      const match = inCode ? null : line.match(marker)
      if (!match) return chunks[chunks.length - 1].push(line)
      args.push(match[1] || '')
      chunks.push([])
    })
    return { chunks: chunks.map((lines) => lines.join('\n').trim()), args }
  }

  // HTML wrappers need blank lines around the markdown so Docsify still compiles what is inside.
  function wrapBlock(open, body, close) {
    return `${open}\n\n${body}\n\n${close}`
  }

  const joinBlocks = (blocks) => blocks.filter(Boolean).join('\n\n')

  // Slide headings are not page headings: keep them out of the sidebar's sub-menu.
  function excludeHeadingsFromToc(markdown) {
    const lines = []
    scanLines(markdown, (line, inCode) => {
      lines.push(!inCode && /^#{1,6}[ \t]+\S/.test(line) ? `${line.trimEnd()} {docsify-ignore}` : line)
    })
    return lines.join('\n')
  }

  // `+++ [effect]` starts a reveal step; `+++ list` reveals each top-level list item separately.
  function applyStepMarkers(markdown) {
    const { chunks, args } = splitAtMarkers(markdown, MARKERS.step)
    return joinBlocks(
      chunks.map((chunk, i) => {
        if (i === 0) return chunk
        const classes = args[i - 1] === 'list' ? 'slides-incremental' : `fragment ${args[i - 1]}`.trim()
        return wrapBlock(`<div class="${classes}">`, chunk, '</div>')
      })
    )
  }

  function applyIncrementalLists(deck) {
    deck.querySelectorAll('.slides-incremental > :is(ul, ol) > li').forEach((li) => li.classList.add('fragment'))
  }

  // `|||` lines split the slide into pre-content, equal-width columns and post-content;
  // the first marker may carry widths, e.g. `||| 1fr 2fr`.
  function applyColumnMarkers(markdown) {
    const { chunks, args } = splitAtMarkers(markdown, MARKERS.column)
    if (args.length < 3) return applyStepMarkers(markdown)

    const [pre, ...rest] = chunks
    const post = rest.pop()
    const style = /^[\w.%\s()-]+$/.test(args[0]) ? ` style="--cols: ${args[0]}"` : ''
    const cells = rest.map((column) => wrapBlock('<div>', applyStepMarkers(column), '</div>'))

    return joinBlocks([
      applyStepMarkers(pre),
      wrapBlock(`<div class="slides-columns"${style}>`, joinBlocks(cells), '</div>'),
      applyStepMarkers(post),
    ])
  }

  function buildSlide(slideMarkdown) {
    const [content, ...notes] = splitAtMarkers(slideMarkdown, MARKERS.note).chunks
    const notesBlock = joinBlocks(notes)
    return joinBlocks([
      '<section>',
      excludeHeadingsFromToc(applyColumnMarkers(content)),
      notesBlock && wrapBlock('<aside class="notes">', notesBlock, '</aside>'),
      '</section>',
    ])
  }

  // attrs: the <slides> tag's attributes, kept on the deck (playback reads them)
  function buildDeck(markdown, index, attrs) {
    const slides = splitAtMarkers(markdown, MARKERS.slide).chunks.map(buildSlide)
    return `\n\n<div class="reveal docsify-slide-deck" id="slide-deck-${index}"${attrs}>\n<div class="slides">\n\n${joinBlocks(slides)}\n\n</div>\n</div>\n${DECK_END}\n\n`
  }

  // Slide headings are not page anchors: drop the ids/anchor links Docsify adds, otherwise
  // they collide with page headings of the same text.
  function stripDeckHeadingAnchors(html) {
    return html.replace(DECK_BLOCK, (deck) => deck.replace(HEADING_ANCHOR, '<$1>$2</$1>'))
  }

  // Re-centres slides when their size changes: late content (images, editors and widgets that
  // other plugins build once their libraries load) or a resized deck. Sizes, not DOM changes, are
  // watched, so a running animation or sim inside a slide doesn't re-layout the deck every frame.
  function watchDeckLayout(deck, reveal) {
    const slidesRoot = deck.querySelector('.slides')
    if (!slidesRoot || typeof reveal?.layout !== 'function') return

    let rafId = 0
    const resizeObserver = new ResizeObserver(function () {
      if (rafId) return
      rafId = requestAnimationFrame(function () {
        rafId = 0
        reveal.layout()
      })
    })
    resizeObserver.observe(slidesRoot)
    slidesRoot.querySelectorAll('section').forEach((section) => resizeObserver.observe(section))

    registerDeckCleanup(deck, function () {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
    })
  }

  function cleanupDeckWatchers() {
    document.querySelectorAll('.reveal.docsify-slide-deck[data-initialized]').forEach((deck) => {
      const cleanups = deckCleanup.get(deck)
      if (!cleanups || !cleanups.length) return
      cleanups.forEach((cleanup) => cleanup())
      deckCleanup.delete(deck)
    })
  }

  // Reveal's notes plugin keeps one speaker window (and one deck) per plugin instance, and every
  // instance answers the window's remote-control messages. So all decks share a single instance,
  // which is re-pointed at whichever deck asks for the speaker view (`s`).
  const NOTES_WINDOW_NAME = 'reveal.js - Notes'
  let sharedNotes = null // created once reveal.js has loaded (see initDecks)
  let notesDeck = null

  function openSpeakerView(reveal) {
    if (notesDeck && notesDeck !== reveal) window.open('', NOTES_WINDOW_NAME)?.close()
    notesDeck = reveal
    sharedNotes.init(reveal)
    sharedNotes.open()
  }

  // The speaker window syncs navigation back with bare `{method: 'setState'}` messages, which every
  // deck's own Reveal message listener would act on. Decks disable that listener (`postMessage: false`)
  // and this one forwards the messages to the connected deck only.
  function onSpeakerViewMessage(event) {
    if (event.origin !== window.location.origin) return
    if (!notesDeck || typeof event.data !== 'string' || !event.data.startsWith('{"method":"setState"')) return
    try {
      const { args } = JSON.parse(event.data)
      notesDeck.setState(args[0])
    } catch (_error) {}
  }

  window.addEventListener('message', onSpeakerViewMessage)

  const speakerViewPlugin = {
    id: 'docsify-slides-notes',
    init: (reveal) => reveal.addKeyBinding({ keyCode: 83, key: 'S', description: 'Speaker notes' }, () => openSpeakerView(reveal)),
  }

  // The speaker view loads `config.url` in preview iframes (with `receiver` appended). That URL
  // reopens this page and shows only the one deck, full-window (see slides.css).
  const receiverParams = new URLSearchParams(window.location.search)
  const isReceiver = receiverParams.has('receiver')
  const receiverDeckId = `slide-deck-${receiverParams.get('slides-deck')}`

  function getReceiverUrl(deck) {
    const params = new URLSearchParams({
      'slides-page': window.location.hash,
      'slides-deck': deck.id.replace('slide-deck-', ''),
    })
    return `${window.location.origin}${window.location.pathname}?${params}`
  }

  // CodeMirror editors built while their slide was display:none render blank until refreshed.
  function refreshEditors(slide) {
    slide?.querySelectorAll('.CodeMirror').forEach((el) => el.CodeMirror?.refresh())
  }

  function initDecks() {
    if (isReceiver) document.documentElement.classList.add('slides-receiver')

    const decks = window.DocsifyUtils.processBlocks('slide-deck', () => {}, { selector: '.reveal.docsify-slide-deck' })
      .filter((deck) => !isReceiver || deck.id === receiverDeckId)
    if (!decks.length) return

    // data-initialized marks the decks that start: the speaker preview shows only those, and cleanup finds them
    decks.forEach((deck) => {
      deck.setAttribute('data-initialized', 'true')
      followPreview(deck)
    })

    window.DocsifyUtils.withLibraries(['reveal'], decks, startDeck)
  }

  // While the deck is focused (reveal.js's own focus: clicked into), scrolling steps through
  // slides and fragments. Scroll view (narrow screens) keeps reveal.js's own scrolling.
  function addDeckWheelStepping(deck, reveal) {
    const stepping = () => reveal.isFocused() && !reveal.isScrollView()
    window.DocsifyUtils.addWheelStepping(deck, {
      next: () => reveal.next(),
      prev: () => reveal.prev(),
      canNext: () => !reveal.isLastSlide() || reveal.availableFragments().next,
      canPrev: () => !reveal.isFirstSlide() || reveal.availableFragments().prev,
      isFocused: stepping,
    })
  }

  // Playing, as an <animation> plays: reveal.js's auto-slide (every step held hold="s"), paused
  // until played with A or its play button, or on screen with autoplay. Pausing or stepping turns
  // autoplay off (reveal.js pauses on the viewer's input itself), and playing at the end (not
  // looping) starts again from the first slide. data-playing is set while it plays.
  function addPlayback(deck, reveal, { autoplay, loop }) {
    let ours = false // a pause or resume made here, not by the viewer
    const ourselves = (fn) => { ours = true; fn(); ours = false }
    const watcher = autoplay ? window.DocsifyUtils.playWhileOnScreen(deck, {
      play: () => ourselves(() => reveal.toggleAutoSlide(true)),
      pause: () => ourselves(() => reveal.toggleAutoSlide(false)),
    }) : null
    const changed = (playing) => {
      deck.toggleAttribute('data-playing', playing)
      if (!ours && watcher) watcher.cancel()
    }
    reveal.on('autoslideresumed', () => {
      changed(true)
      if (!loop && reveal.isLastSlide() && !reveal.availableFragments().next) reveal.slide(0)
    })
    reveal.on('autoslidepaused', () => changed(false))
    ourselves(() => reveal.toggleAutoSlide(false))
    registerDeckCleanup(deck, () => watcher?.cancel())
  }

  function startDeck(deck) {
    if (!sharedNotes && typeof RevealNotes !== 'undefined') sharedNotes = RevealNotes()
    window.DocsifyUtils.preventDoubleClickSelect(deck)
    window.DocsifyUtils.preventSwipeNavigation(deck)
    const playback = window.DocsifyUtils.playbackOptions(deck, HOLD_SECONDS)
    const reveal = new Reveal(deck, {
      autoSlide: playback.holdMs, // paused until played (addPlayback)
      loop: playback.loop,
      embedded: true,
      url: getReceiverUrl(deck),
      postMessage: isReceiver,
      plugins: sharedNotes ? [speakerViewPlugin] : [],
      keyboardCondition: 'focused',
      controls: true,
      progress: true,
      center: true,
      transition: 'slide',
      backgroundTransition: 'fade',
      margin: 0.04,
      width: 1280,
      height: 720,
      mouseWheel: false,
      // view: 'scroll',
    })

    reveal.initialize().then(function () {
      applyIncrementalLists(deck)
      reveal.sync()
      addPlayback(deck, reveal, playback) // after sync, which would set auto-slide playing again
      watchDeckLayout(deck, reveal)
      deck.setAttribute('data-slides-ready', 'true')
      refreshEditors(reveal.getCurrentSlide())
      reveal.on('slidechanged', (event) => refreshEditors(event.currentSlide))
      addDeckWheelStepping(deck, reveal)
      previewStarts.get(deck)?.(reveal)
    })
  }

  // The VS Code preview pane (vscode/dt-notes-syntax, preview-pane.js): a `preview-show` event
  // ({ position: a slide's index }) stops playing and goes to that slide with all its steps shown
  // (staying put when it's already there and was playing), and moving to another slide (stepping
  // or playing) sends a `preview-position` event. A show that comes before reveal.js has started
  // waits for it.
  const previewStarts = new WeakMap() // deck -> connect(reveal), once it's started
  function followPreview(deck) {
    let reveal = null
    let pending = null
    const show = (slide) => {
      reveal.slide(slide, 0)
      const steps = reveal.getCurrentSlide()?.querySelectorAll('.fragment').length || 0
      if (steps) reveal.slide(slide, 0, steps - 1)
    }
    deck.addEventListener('preview-show', ({ detail }) => {
      if (!reveal) {
        pending = detail.position
        return
      }
      const wasPlaying = deck.hasAttribute('data-playing')
      reveal.toggleAutoSlide(false)
      if (!(wasPlaying && reveal.getIndices().h === detail.position)) show(detail.position)
    })
    previewStarts.set(deck, (started) => {
      reveal = started
      if (pending != null) show(pending)
      reveal.on('slidechanged', ({ indexh }) => deck.dispatchEvent(new CustomEvent('preview-position', { bubbles: true, detail: { position: indexh } })))
    })
  }

  const docsifySlides = function (hook) {
    hook.beforeEach(function (content) {
      cleanupDeckWatchers()

      let index = 0
      return content.replace(/<slides\b([^>]*)>([\s\S]*?)<\/slides>/g, (_match, attrs, markdown) => buildDeck(markdown, index++, attrs))
    })

    hook.afterEach(stripDeckHeadingAnchors)

    hook.doneEach(initDecks)
  }

  // Appended (not prepended) so every other plugin's hooks run before this one's: their
  // beforeEach rewrites (e.g. ```js run fences) are in place before the markup is built, and
  // their afterEach transforms have already processed the slide HTML.
  window.DocsifyUtils.registerPlugin(docsifySlides, false)
})()

