# Recommendations Test

<!-- recommendations -->

Test page for the recommendations plugin: lists of tools, books, films, etc. shown as rows.

## Usage

Add `<!-- recommendations -->` under the page's h1. The list after every h2 becomes a recommendation list:

```markdown
# Python Tools
<!-- recommendations -->

## Python IDEs

- [Thonny](https://thonny.org/)
    - **Recommended**
    - **Free**

    Perfect for learning Python.
```

The filter pills under the h1 come from the tags: Recommended, then the most common first. More than seven, and the rest go in a "More" menu (try it on the [movies page](/nerdery/movies.md)). Scroll down and the filter becomes a bar at the top.

Words after `recommendations` become classes on each list: use `<!-- recommendations media -->` for items with covers ([test page](/_tests/recommendations-media.md)).

| Part of an item                                    | Shown as                                    |
|----------------------------------------------------|---------------------------------------------|
| Image before the title                             | Logo on a tile, or a cover on a `media` list |
| No image                                           | First letter on a tile (not on a `media` list) |
| Title link                                         | h3, with an icon if it leaves the site      |
| **Recommended**                                    | Pill by the title                           |
| Bold keywords, e.g. **Free**, **Online**, **Sci-Fi** | Tag pills (the full list is in the plugin) |
| **R18**                                            | Label in the warning colour, not a filter   |
| Other details, e.g. author and year                | Muted line under the title                  |
| Paragraph                                          | Description                                 |
| List after the paragraph                           | Series links, on one line                   |

## Tools

- ![Visual Studio Code logo](../tools/_assets/code.svg)
    [Visual Studio Code](https://code.visualstudio.com/)
    - **Recommended**
    - **Desktop**
    - **Free**

    Very popular and powerful. Has thousands of extensions, at least three of which you need.

- [Internal link: no icon](/ui/colour-pick.md)
    - **Online**
    - **Open source**

    Links to a page on this site, so there's no external link icon.

- No link at all
    - **Paid**

    Just a title.

- [A tool with a very long name that has to wrap on to a second line, at least on a phone *(video)*](https://example.com/)
    - **Recommended**
    - **Online**
    - **Not a keyword**

    Bold text that isn't a keyword stays on the info line.
