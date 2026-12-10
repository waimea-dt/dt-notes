/**
 * search-pages.js - Docsify's search index from one file instead of a request per page.
 *
 * When its index has expired (search.maxAge), Docsify's search plugin fetches every page in
 * _search/paths.js, before the page's own content loads, so a first visit waits for all of them.
 * The deploy builds _search/pages.json (every page's markdown, .github/scripts/build-search-paths.py);
 * this answers the search plugin's page requests from it, fetched once after the first page has
 * rendered. Search still builds the index itself (and search-titles.js still applies).
 *
 * It wraps window.Docsify.get, which only plugins call: Docsify core loads pages with its own copy.
 * Without the file (local testing, or a failed fetch) requests go to the network as before.
 * shortcut: Docsify.get's interface is Docsify's own; recheck this when upgrading Docsify.
 */
(function () {
    const docsify = window.Docsify
    if (!docsify?.get) return

    const networkGet = docsify.get
    const fileUrl = path => new URL(path, document.baseURI).pathname

    let markFirstRender
    const firstRender = new Promise(resolve => { markFirstRender = resolve })
    let pages = null   // Map of file URL -> markdown, fetched on the first request

    function loadPages() {
        pages ??= firstRender
            .then(() => fetch('_search/pages.json'))
            .then(response => response.ok ? response.json() : {})
            .then(files => new Map(Object.entries(files).map(([path, text]) => [fileUrl(path), text])))
            .catch(error => {
                console.warn('search-pages: fetching pages one by one', error)
                return new Map()
            })
        return pages
    }

    // Same shape as Docsify's get: then(success, error) and abort
    docsify.get = function (url, hasBar, headers) {
        let request = null
        return {
            then(success, error) {
                loadPages().then(files => {
                    const text = files.get(fileUrl(url))
                    if (text !== undefined) return success(text, {}, { ok: true, status: 200, statusText: 'OK' })
                    request = networkGet(url, hasBar, headers)
                    request.then(success, error)
                })
            },
            abort() {
                request?.abort()
            },
        }
    }

    window.DocsifyUtils.registerPlugin(function (hook) {
        hook.doneEach(markFirstRender)
    })
})()
