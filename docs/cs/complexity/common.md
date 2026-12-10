# Common Time Complexities

## The Complexity Hierarchy

Here's a practical guide to the time complexities you'll encounter most often, with real-world examples.

<cards size="full">

### **O(1)** - Constant Time

![O(1) curve](_assets/constant.webp)

**The best possible complexity** - the algorithm takes the same time regardless of input size.

#### Examples:
- Accessing the first element in an array: `arr[0]`
- Accessing an array element by index: `arr[5]`
- Checking if a number is even or odd
- Pushing/popping from a stack
- Looking up a value in a hash table (average case)


> [!NOTE]
> Constant doesn't mean "fast" - it means the time doesn't grow with N. **O(1)** could be 1 nanosecond or 1 hour, but it's the same for all input sizes.

---

### **O(log N)** - Logarithmic Time

![O(log N) curve](_assets/log.webp)

**Very efficient** - grows extremely slowly. Doubling N adds only one step.

#### Examples:
- Binary search in a sorted array
- Finding an element in a balanced binary search tree
- Operations on heaps (insert, extract-min)

**Growth pattern** - one extra operation for double the input:
- 1000 items = ~10 steps
- 1,000,000 items = ~20 steps

---

### **O(N)** - Linear Time

![O(N) curve](_assets/linear.webp)

**Proportional to input** - if you double the input, you double the time.

#### Examples:
- Linear search
- Finding the maximum value in an unsorted array
- Summing all elements in a list
- Traversing a linked list

**Growth pattern** - operations matches input size:
- 100 items = 100 ops
- 1000 items = 1000 ops

---

### **O(N log N)** - Log-Linear Time

![O(N log N) curve](_assets/log-linear.webp)

**The "sweet spot" for sorting** - much better than **O(N<sup>2</sup>)** but not as good as **O(N)**.

#### Examples:
- Merge sort
- Quick sort (average case)
- Heap sort

**Growth pattern** - operations rise quicker than input:
- 1000 items = ~10,000 ops
- 1,000,000 items = ~20,000,000 ops

---

### **O(N<sup>2</sup>)** - Quadratic Time

![O(N^2) curve](_assets/quadratic.webp)

**Gets slow quickly** - doubling input quadruples the time. Tolerable for small N, impractical for large N.

#### Examples:
- Bubble sort
- Selection sort
- Insertion sort
- Checking all pairs in a list (nested loops)

**Growth pattern** - operations are the square of the input:
- 100 items = 10,000 ops
- 1000 items = 1,000,000 ops

> [!WARNING]
> Be very careful with nested loops! Each additional nesting level adds another power of N.

---

### **O(N<sup>3</sup>)** - Cubic Time

![O(N^3) curve](_assets/cubic.webp)

**Very slow** - three nested loops. Only practical for small datasets.

#### Examples:
- Matrix multiplication (naive approach)
- Triple nested loops
- Some graph algorithms

**Growth pattern** - operations are cube of input:
- 100 items = 1,000,000 ops
- 1000 items = 1,000,000,000 ops

---

### **O(2<sup>N</sup>)** - Exponential Time

![O(2^N) curve](_assets/exponential.webp)

**Impractical for all but tiny inputs** - adding one item doubles the time!

#### Examples:
- Generating all subsets of a set
- Naive recursive Fibonacci

**Growth pattern** - operations rise very fast:
- 20 items = ~1,000,000 ops
- 30 items = ~1,000,000,000 ops
- 40 items = ~1,000,000,000,000 ops

> [!CAUTION]
> Exponential algorithms are **only usable for tiny inputs** (usually N < 25). Beyond that, they take longer than the age of the universe!

---

## **O(N!)** - Factorial Time

**The worst practical complexity** - used when checking all permutations. Becomes impossible almost immediately.

![O(N!) curve](_assets/factorial.webp)

### Examples:
- Brute-force Travelling Salesperson (checking all routes)
- Generating all permutations
- Some scheduling problems

**Growth pattern** - operations ride exceedingly quickly:
- 10 items = 3,628,800 ops
- 15 items = 1,307,674,368,000 ops
- 20 items = 2,432,902,008,176,640,000 ops

> [!CAUTION]
> Like exponential algorithms, factorial algorithms are **only usable for tiny inputs** (usually N < 20). Beyond that, they take longer than the age of the universe!

</cards>

## Quick Reference

<big-o-chart>


| Complexity           | Name        | Small N (100)     | Large N (10,000)    | Practical?        |
| -------------------- | ----------- | ----------------- | ------------------- | ----------------- |
| **O(1)**             | Constant    | 1                 | 1                   | ✅ Always         |
| **O(log N)**         | Logarithmic | ~7                | ~13                 | ✅ Always         |
| **O(N)**             | Linear      | 100               | 10,000              | ✅ Always         |
| **O(N log N)**       | Log-Linear  | ~700              | ~130,000            | ✅ Usually        |
| **O(N<sup>2</sup>)** | Quadratic   | 10,000            | 100,000,000         | ⚠️ Small N only |
| **O(N<sup>3</sup>)** | Cubic       | 1,000,000         | 1,000,000,000,000   | ⚠️ Tiny N only  |
| **O(2<sup>N</sup>)** | Exponential | ~10<sup>30</sup>  | ~10<sup>3000</sup>  | ❌ Almost never   |
| **O(N!)**            | Factorial   | ~10<sup>157</sup> | ~10<sup>35659</sup> | ❌ Never          |

> [!TIP]
> Aim for **O(N log N)** or better for any algorithm you expect to run on large datasets!

## Key Terms

<flashcards name="Common Complexities Terms">

- # O(1) - constant time

    ---

    Effort stays the **same** regardless of input size - the best possible complexity.

- # O(log N) - logarithmic time

    ---

    Effort grows **very slowly** - doubling N only adds one extra step.

- # O(N log N) - log-linear time

    ---

    The **"sweet spot"** for general-purpose sorting - better than quadratic, but not as fast as linear.

- # O(N<sup>2</sup>) - quadratic time

    ---

    Common in **nested loops** - doubling N quadruples the effort.

- # O(2<sup>N</sup>) and O(N!)

    ---

    **Exponential** and **factorial** time - practical only for tiny inputs (roughly N < 25 and N < 20).

</flashcards>

