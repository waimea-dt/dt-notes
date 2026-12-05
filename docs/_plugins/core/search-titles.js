/**
 * search-titles.js - Plain heading titles in Docsify's search index.
 *
 * Docsify 5.1's search plugin indexes each heading's raw markdown (token.text), so results show
 * `**`, `*` and backticks, and mid-word bold (`## **P**redict`) doesn't match "predict".
 * The plugin reads window.marked.lexer as it indexes; Docsify core keeps its own reference to
 * marked. So search gets a window.marked whose lexer gives headings their plain text, and page
 * rendering is untouched.
 *
 * Anchors still match: search slugs the same text, and Docsify's slugify drops `*` and backticks.
 * shortcut: `_emphasis_` in a heading would lose its underscores, so the result's anchor would
 * differ from the page's (none in the notes); keep raw text for it if that changes.
 *
 * The index is cached for a day (search.maxAge), so old titles last until it expires.
 */
(function () {
    const marked = window.marked
    if (!marked) return

    // Inline tokens to text: emphasis and code lose their markers, HTML stays as written
    function plainText(tokens) {
        return tokens.map(token => {
            if (token.type === 'html') return token.raw
            if (token.tokens) return plainText(token.tokens)
            return token.text ?? token.raw
        }).join('')
    }

    function lexer(src, options) {
        const tokens = marked.lexer(src, options)
        for (const token of tokens) {
            if (token.type === 'heading' && token.tokens) token.text = plainText(token.tokens)
        }
        return tokens
    }

    window.marked = Object.create(marked, { lexer: { value: lexer } })
})()
