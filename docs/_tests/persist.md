# Saved Work

Everything that saves a student's work on this device (core/persist.js), and how each one resets.

- **Saved:** edit anything below, then refresh: it comes back, marked with an amber dot (hover it for its tooltip).
- **Single reset / clear:** acts at once, then a toast offers **Undo**.
- **Page reset:** the pill at the top right ("N saved") opens a confirm dialog; a toast then offers **Undo**.
- **Not saved:** values the same as the page's are never stored, so undoing your edits by hand clears the dot too.

## Read-only code

Not saved: just the language label and Copy (on hover or focus).

```python
for i in range(3):
    print(f"Number: {i}")
```

## Code editors

Once edited, the dot and Reset (↺) take the label's place; Copy stays right-most.

### Python runner

```python run
for i in range(3):
    print(f"Number: {i}")
```

### JavaScript runner

```js run
console.log("Hello, player one!")
```

### Kotlin runner

```kotlin run
println("Hello, world!")
```

### SQL editor

```sql run
CREATE TABLE authors (
    id   INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);
```

### Python tests

The tests editor is saved; the code above it is not.

<div style="display: none;">

```python run
print("Coverage engine ready")
```

</div>

```python test
def double(n):
    return n * 2

# Tests -------------------------------------

2 -> 4
5 -> 10
```

### Web playground

Each of its editors is saved and reset on its own.

<web-playground show-html show-css data-height="15em"></web-playground>

### ERD

<erd>

```sql
CREATE TABLE players (
    id   INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);
```
</erd>

## Answer fields

Fields start empty, so once answered they get the dot and Clear (✕).

### Textarea

What do you predict this code will do?

<response placeholder="Type your prediction...">

### Text input

Encrypt `HELLO` with a shift of 3: <value>

### Checkbox

Saved and counted in the page pill, but no dot or Clear: too busy beside a tick box.

<check> I've tried the code

## PRIMM

Saved as one record. The saved prediction's Reset (↺) resets the whole widget (the observations belong to it); the observations' Clear (✕) clears only them. Its runner's editor is saved as a code editor.

<primm language="js">
const lives = 3
const hasShield = true
console.log(hasShield ? lives + 1 : lives)
</primm>
