# Recommendations Test

<!-- recommendations media -->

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

Words after `recommendations` become classes on each list: use `<!-- recommendations media -->` for items with covers.

| Part of an item                                    | Shown as                                    |
|----------------------------------------------------|---------------------------------------------|
| Image before the title                             | Cover, on the left                          |
| Title link                                         | h3, with an icon if it leaves the site      |
| **Recommended**                                    | Pill by the title                           |
| Bold keywords, e.g. **Free**, **Online**, **Sci-Fi** | Tag pills (the full list is in the plugin) |
| Other details, e.g. author and year                | Muted line under the title                  |
| Paragraph                                          | Description                                 |
| List after the paragraph                           | Series links, on one line                   |

## Tools

- [Visual Studio Code](https://code.visualstudio.com/)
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

## Books and Films

- ![Cryptonomicon cover](../nerdery/_assets/books/cryptonomicon.webp)
    [Cryptonomicon](https://www.goodreads.com/book/show/816.Cryptonomicon)

    - **Recommended**
    - **Adventure**
    - **Thriller**
    - **History**
    - **Computing**
    - Neal Stephenson
    - 1999

    Two interconnected storylines, linked by code breaking, computers and gold... Lots of gold.

- ![The Baroque Cycle Trilogy cover](../nerdery/_assets/books/baroque-cycle.webp)
    [The Baroque Cycle Trilogy](https://www.goodreads.com/series/49317-the-baroque-cycle-3-volume)

    - **Adventure**
    - **History**
    - Neal Stephenson
    - 2003-2004

    Conspiracies, royalty, science, pirates, gold, battles and maths.

    1. [Quicksilver](https://www.goodreads.com/book/show/823.Quicksilver) (2003)
    1. [The Confusion](https://www.goodreads.com/book/show/822.The_Confusion) (2004)
    1. [The System of the World](https://www.goodreads.com/book/show/116257.The_System_of_the_World) (2004)
