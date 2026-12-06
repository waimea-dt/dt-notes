# Code Tests



## Python

```python
print("Hello, World!")

for i in range(10):
    print(f"Number: {i}...")
```

```css
h1 {
    color: hotpink;
    font-size: 2rem;
}

#hero {
    width: 100%;
    height: 20rem;
    background-color: #369;
}
```


## JS

```js
hook.doneEach(function () {
    const placeholders = document.querySelectorAll('.slides-placeholder')
    if (!placeholders.length) return

    placeholders.forEach((placeholder) => {
        const index = placeholder.getAttribute('data-index')
        placeholder.outerHTML = buildRevealHTML(index)
    })

    initDecks()
})
```

## JS with Highlights

Should render the `pre` with `data-line="2-3, 5, 10"`.

```js [2-3, 5, 10]
hook.doneEach(function () {
    const placeholders = document.querySelectorAll('.slides-placeholder')
    if (!placeholders.length) return

    placeholders.forEach((placeholder) => {
        const index = placeholder.getAttribute('data-index')
        placeholder.outerHTML = buildRevealHTML(index)
    })

    initDecks()
})
```

## Indent Guides

Should show coloured indent guides on leading whitespace.

```python show-indent
def greet(name):
    if name:
        message = f"Hello, {name}!"
        print(message)
        if name == "Bob":
            print("Yo!")
        else:
            for i in range(3):
                print("Beep!")
    else:
        print("Hello, world!")
```

```js show-indent
hook.doneEach(function () {
    const placeholders = document.querySelectorAll('.slides-placeholder')
    if (!placeholders.length) return

    placeholders.forEach((placeholder) => {
        const index = placeholder.getAttribute('data-index')
        placeholder.outerHTML = buildRevealHTML(index)
    })

    initDecks()
})
```

## Indent Guides with Line Highlights

Should show indent guides AND highlight lines 3-4 and 6.

```python show-indent [3-4, 6]
def greet(name):
    if name:
        message = f"Hello, {name}!"
        print(message)
    else:
        print("Hello, world!")
```


## Code in plugins

### Python runner

```python run
lives = 3
boss = "Dragon"
if lives > 0:
    print(f"Fighting the {boss}")  # cue boss music
```

### JavaScript runner

```js run
const loot = ["sword", "shield", null, true, 42]
console.log(`Found ${loot.length} items`)
```

### Kotlin runner

```kotlin run
val xp = 1337
println("Level ${xp / 100}")   // integer division
```

### PRIMM

<primm>

```python
scores = [10, 20, 30]
print(sum(scores) / len(scores))
```

</primm>

### Python test

```python test
def calculate_grade(score):
    if score >= 90:
        return "A"
    elif score >= 70:
        return "B"
    return "F"

# Tests
# Valid Values
95 -> "A"
75 -> "B"
# Boundary Values
90 -> "A"
```

### Trace table

```python trace
total = 0
for i in range(3):
    total = total + i
```

### Memory simulator

```memory-sim
// ClassDefs
class Player(val name: String, var hp: Int)

// Step: Create a player
val hero = Player("Pixel", 100)

// Step: Copy the reference
val copy = hero
```

### CPU simulator

```cpu-sim
.code
        LOAD  R0, 5
        LOAD  R1, 3
        ADD   R0, R1
        STORE R0, [result]
        HALT

.data
result: 0
```

### Web playground

<web-playground data-height="12em">

```html
<h1 class="title">Game over</h1>
```

```css
.title { color: crimson; font-family: monospace; }
```

```js
document.querySelector(".title").textContent += " - insert coin"
```

</web-playground>

### Slides

<slides name="Code on a slide">

## Accessing items

```js
const loot = ['sword', 'shield', 'potion']
console.log(loot[0]) // 'sword' - zero-indexed!
```

</slides>

### Callout

> [!TIP]
> Save often - the boss has a one-hit kill.
>
> ```python
> save_game(slot=1)  # just in case
> ```
