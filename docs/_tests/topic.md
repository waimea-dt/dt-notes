# Topic Colours

Colours come from the order of the sidebar menus (`core/topic.js`): reorder `_sidebar.md` and the colours follow.

## Palette Slots

Topics take these in the order of the root `_sidebar.md` Menu list.

| Slot | Colour, with its ink |
|---|---|
| 1 | <span class="topic-test-swatch" style="background: var(--topic-1); color: var(--topic-1-ink)">Aa</span> |
| 2 | <span class="topic-test-swatch" style="background: var(--topic-2); color: var(--topic-fill-ink)">Aa</span> |
| 3 | <span class="topic-test-swatch" style="background: var(--topic-3); color: var(--topic-fill-ink)">Aa</span> |
| 4 | <span class="topic-test-swatch" style="background: var(--topic-4); color: var(--topic-fill-ink)">Aa</span> |
| 5 | <span class="topic-test-swatch" style="background: var(--topic-5); color: var(--topic-fill-ink)">Aa</span> |
| 6 | <span class="topic-test-swatch" style="background: var(--topic-6); color: var(--topic-fill-ink)">Aa</span> |
| 7 | <span class="topic-test-swatch" style="background: var(--topic-7); color: var(--topic-fill-ink)">Aa</span> |
| 8 | <span class="topic-test-swatch" style="background: var(--topic-8); color: var(--topic-fill-ink)">Aa</span> |
| 9 | <span class="topic-test-swatch" style="background: var(--topic-9); color: var(--topic-fill-ink)">Aa</span> |
| Neutral | <span class="topic-test-swatch" style="background: var(--topic-neutral); color: var(--color-text)">Aa</span> |

## This Page

A test page is not in the root menu, so both are neutral here. On a topic page they show the topic's colour, and the sub-topic's shade.

| `--topic-color` | `--topic-shade` |
|---|---|
| <span class="topic-test-swatch" style="background: var(--topic-color); color: var(--topic-ink)">Aa</span> | <span class="topic-test-swatch" style="background: var(--topic-shade); color: var(--topic-ink)">Aa</span> |

## Topic Links

Each link to a topic's root folder gets that topic's `--topic-color`. The extras after the menu's `---` are neutral.

<a href="#/courses/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> DT Courses</a><br>
<a href="#/cs/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> Computer Science</a><br>
<a href="#/programming/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> Programming</a><br>
<a href="#/games/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> Game Development</a><br>
<a href="#/web/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> Web Development</a><br>
<a href="#/ui/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> UI Design</a><br>
<a href="#/db/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> Databases</a><br>
<a href="#/media/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> Digital Media</a><br>
<a href="#/process/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> The Design Process</a><br>
<a href="#/history/"><span class="topic-test-swatch" style="background: var(--topic-color)"></span> Computing History (neutral)</a>

## Sub-topic Shades

Try these: each is a sub-topic of Computer Science, so the shade shifts across ±12° of orange.

- [Complexity & Tractability](/cs/complexity/)
- [Encryption](/cs/encryption/)
- [Data Representation](/cs/data-rep/)
- [Formal Languages](/cs/formal-langs/)

<style>
    .topic-test-swatch {
        display: inline-block;
        width: 4rem;
        height: 1.5rem;
        border-radius: var(--border-radius-xs);
        vertical-align: middle;
        text-align: center;
        font-weight: 700;
    }
</style>
