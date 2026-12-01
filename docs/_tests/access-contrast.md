# Colour Contrast Audit

Checks a page's text and background colours against WCAG AA / AAA.

## Contrast Audit Mode

<access-contrast header="true" theme="lowcontrast">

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
    <h2>Course Overview</h2>
    <p>Choose a pathway and check practical tasks for this week.</p>

    <section>
        <h3>Highlights</h3>
        <ul>
            <li><a href="#design">Design Studio</a></li>
            <li><a href="#code">Creative Coding</a></li>
            <li><a href="#media">Digital Media</a></li>
        </ul>
    </section>

    <form>
        <h3>Search Courses</h3>
        <label for="course-search">Name</label>
        <input id="course-search" type="text" placeholder="e.g. Digital Design">
        <button type="submit">Search</button>
    </form>
</main>
```

</access-contrast>


<access-contrast header="true" theme="colourful1">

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
    <h2>Course Overview</h2>
    <p>Choose a pathway and check practical tasks for this week.</p>

    <section>
        <h3>Highlights</h3>
        <ul>
            <li><a href="#design">Design Studio</a></li>
            <li><a href="#code">Creative Coding</a></li>
            <li><a href="#media">Digital Media</a></li>
        </ul>
    </section>

    <form>
        <h3>Search Courses</h3>
        <label for="course-search">Name</label>
        <input id="course-search" type="text" placeholder="e.g. Digital Design">
        <button type="submit">Search</button>
    </form>
</main>
```

</access-contrast>


<access-contrast header="true" theme="colourful2">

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
    <h2>Course Overview</h2>
    <p>Choose a pathway and check practical tasks for this week.</p>

    <section>
        <h3>Highlights</h3>
        <ul>
            <li><a href="#design">Design Studio</a></li>
            <li><a href="#code">Creative Coding</a></li>
            <li><a href="#media">Digital Media</a></li>
        </ul>
    </section>

    <form>
        <h3>Search Courses</h3>
        <label for="course-search">Name</label>
        <input id="course-search" type="text" placeholder="e.g. Digital Design">
        <button type="submit">Search</button>
    </form>
</main>
```

</access-contrast>


<access-contrast header="true" theme="grey">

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
    <h2>Course Overview</h2>
    <p>Choose a pathway and check practical tasks for this week.</p>

    <section>
        <h3>Highlights</h3>
        <ul>
            <li><a href="#design">Design Studio</a></li>
            <li><a href="#code">Creative Coding</a></li>
            <li><a href="#media">Digital Media</a></li>
        </ul>
    </section>

    <form>
        <h3>Search Courses</h3>
        <label for="course-search">Name</label>
        <input id="course-search" type="text" placeholder="e.g. Digital Design">
        <button type="submit">Search</button>
    </form>
</main>
```

</access-contrast>


<access-contrast header="true" theme="bw">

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
    <h2>Course Overview</h2>
    <p>Choose a pathway and check practical tasks for this week.</p>

    <section>
        <h3>Highlights</h3>
        <ul>
            <li><a href="#design">Design Studio</a></li>
            <li><a href="#code">Creative Coding</a></li>
            <li><a href="#media">Digital Media</a></li>
        </ul>
    </section>

    <form>
        <h3>Search Courses</h3>
        <label for="course-search">Name</label>
        <input id="course-search" type="text" placeholder="e.g. Digital Design">
        <button type="submit">Search</button>
    </form>
</main>
```

</access-contrast>


<access-contrast header="false" theme="blue">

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
    <h2>Course Overview</h2>
    <p>Choose a pathway and check practical tasks for this week.</p>

    <section>
        <h3>Highlights</h3>
        <ul>
            <li><a href="#design">Design Studio</a></li>
            <li><a href="#code">Creative Coding</a></li>
            <li><a href="#media">Digital Media</a></li>
        </ul>
    </section>

    <form>
        <h3>Search Courses</h3>
        <label for="course-search">Name</label>
        <input id="course-search" type="text" placeholder="e.g. Digital Design">
        <button type="submit">Search</button>
    </form>
</main>
```

</access-contrast>


### Contrast With Semi-Transparent Layers

<access-contrast header="true" theme="blue">

```html
<header style="background: rgba(24, 59, 94, 0.75);">
    <h1 style="color: rgba(255, 255, 255, 0.92);">Layered UI Demo</h1>
    <nav aria-label="Main navigation">
        <a href="#home" style="color: rgba(255, 255, 255, 0.88);">Home</a>
        <a href="#courses" style="color: rgba(255, 255, 255, 0.88);">Courses</a>
        <a href="#support" style="color: rgba(255, 255, 255, 0.88);">Support</a>
    </nav>
</header>

<main>
    <section style="background: rgba(255, 255, 255, 0.55);">
        <h2 style="color: rgba(20, 40, 70, 0.85);">Course Overview</h2>
        <p style="color: rgba(17, 17, 17, 0.72);">This paragraph sits on a translucent card so computed contrast depends on blended background colour.</p>
        <p>
            <a href="#design" style="color: rgba(0, 61, 123, 0.75);">Design pathway details</a>
        </p>
    </section>

    <section style="background: rgba(0, 61, 123, 0.28);">
        <h3 style="color: rgba(0, 20, 40, 0.82);">Quick Actions</h3>
        <button type="button" style="background: rgba(0, 61, 123, 0.65); color: rgba(255, 255, 255, 0.9);">Open Timetable</button>
    </section>
</main>
```

</access-contrast>

### No Header (contrast mode)

<access-contrast header="false" theme="lowcontrast">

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
    <p>Check your timetable and upcoming assignments.</p>
</main>
```

</access-contrast>
