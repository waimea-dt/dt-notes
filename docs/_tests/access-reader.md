# Screen Reader Simulation

What a screen reader announces for a page, with a semantic-structure checklist.

## Good Semantic Structure

<access-reader>

```html
<header>
    <h1>Riverside Art College</h1>
    <nav aria-label="Main navigation">
        <a href="#home">Home</a>
        <a href="#courses">Courses</a>
        <a href="#support">Support</a>
    </nav>
</header>

<main>
    <h2>Welcome</h2>
    <p>Access your timetable and check upcoming assignments</p>

    <form>
        <h3>Lookup Your Details</h3>
        <label for="student-id">Student ID</label>
        <input id="student-id" type="text" placeholder="e.g. S12345">
        <input type="submit" value="Lookup">
    </form>

    <nav area-label="Quick actions">
        <h3>Quick Actions</h3>
        <button type="button">Open Timetable</button>
        <a href="#assignments">View Assignment List</a>
    </nav>

    <img src="_assets/macs/macintosh-happy.svg" alt="Smiling computer">
</main>
```

</access-reader>

## Weak Semantic Structure

<access-reader>

```html
<div class="header">
    <div class="big-title">Riverside Art College</div>

    <nav class="menu">
        <a href="#home">Click here</a>
        <a href="#courses">More</a>
        <a href="#support">Link</a>
    </nav>
</div>

<div class="content">
    <h3 class="title">Welcome</h3>
    <p>Access your timetable and check upcoming assignments</p>

    <form>
        <div class="small-title">Lookup Your Details</div>
        <span>Student ID</span><input type="text">
        <input type="submit">
    </form>

    <nav>
        <h1 class="small-title">Actions</h1>
        <button type="button">Click</button> for timetable
        <a href="#assignments">Click Here</a> for assignments
    </nav>

    <img src="_assets/macs/macintosh-happy.svg">
</div>
```

</access-reader>


## Themes

<access-reader theme="red" audit="false" header="false">

```html
<div class="header">
    <div class="big-title">Riverside Art College</div>

    <nav class="menu">
        <a href="#home">Click here</a>
        <a href="#courses">More</a>
        <a href="#support">Link</a>
    </nav>
</div>

<div class="content">
    <h3 class="title">Welcome</h3>
    <p>Access your timetable and check upcoming assignments</p>

    <form>
        <div class="small-title">Lookup Your Details</div>
        <span>Student ID</span><input type="text">
        <input type="submit" value="Submit">
    </form>

    <nav>
        <h1 class="small-title">Actions</h1>
        <button type="button">Open Timetable</button>
        <a href="#assignments">Click Here</a>
    </nav>

    <img src="_assets/macs/macintosh-happy.svg">
</div>
```

</access-reader>



<access-reader theme="lowcontrast" audit="false" header="false">

```html
<div class="header">
    <div class="big-title">Riverside Art College</div>

    <nav class="menu">
        <a href="#home">Click here</a>
        <a href="#courses">More</a>
        <a href="#support">Link</a>
    </nav>
</div>

<div class="content">
    <h3 class="title">Welcome</h3>
    <p>Access your timetable and check upcoming assignments</p>

    <form>
        <div class="small-title">Lookup Your Details</div>
        <span>Student ID</span><input type="text">
        <input type="submit" value="Submit">
    </form>

    <nav>
        <h1 class="small-title">Actions</h1>
        <button type="button">Open Timetable</button>
        <a href="#assignments">Click Here</a>
    </nav>

    <img src="_assets/macs/macintosh-happy.svg">
</div>
```

</access-reader>

## Header Customisation

### Custom Title

<access-reader title="Screen Reader Simulation">

```html
<header>
    <h1>Riverside Art College</h1>
    <nav aria-label="Main navigation">
        <a href="#home">Home</a>
        <a href="#courses">Courses</a>
    </nav>
</header>
<main>
    <h2>Welcome</h2>
    <p>Access your timetable below.</p>
</main>
```

</access-reader>

### Custom Title and Subtitle

<access-reader title="Semantic HTML Checker" sub-title="Compare how a screen reader navigates each version">

```html
<div class="header">
    <div class="big-title">Riverside Art College</div>
</div>
<div class="content">
    <div class="title">Welcome</div>
    <p>Access your timetable below.</p>
</div>
```

</access-reader>

---

## Syntax

````html
<access-reader>

```html
<header>
    <h1>Site title</h1>
</header>
<main>
    ...
</main>
```

</access-reader>
````
