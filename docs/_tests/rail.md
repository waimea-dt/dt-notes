# Topic Rail

`core/rail.js` builds the rail down the left from the root `_sidebar.md`: the mascot (home), search, a tile per topic, plain icons for the other menu links, and the theme toggle at the foot. Test pages aren't in the root menu, so no tile has a ring here. Try these:

- [The home page](/) - the panel closes; tiles go to each topic's home page
- [A topic page](/cs/) - the panel opens again, a pip beside the Computer Science tile; its menu lists CS's sub-topics
- [A sub-topic page](/cs/encryption/) - the panel shows Encryption's own menu, with "‹ Computer Science" above its name, back to the CS page
- [A lesson page](/programming/python/basics/blocks) - the hide button (`«`) in the panel's header, or `\`, hides the panel and the page widens; the rail stays in front as it slides away
- Any tile, even the current topic's, goes to its topic's home page and opens the panel
- [Useful Tools](/tools/) - a plain icon, marked as current
- The search button opens the panel and puts the cursor in the search box
- Phones (640px and below): the rail shows only with the open menu, beside the panel
