# Impairment Simulations

How a page might look or feel with low vision, colour blindness or a motor impairment. `type` picks the simulation.

## Low Vision Mode

<access-sim type="low-vision" header="true" theme="blue">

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

    <section>
        <h3>Quick Actions</h3>
        <button type="button">Open Timetable</button>
        <a href="#assignments">View Assignment List</a>
    </section>

    <img src="_assets/macs/macintosh-happy.svg" alt="Smiling computer">
</main>
```

</access-sim>


## Colour Blind Mode

<access-sim type="colour-blind" header="true" theme="colourful1">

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

    <img src="web/accessibility/_assets/spectrum.webp" alt="Spectrum">
</main>
```

</access-sim>


---

<access-sim type="colour-blind" header="true" theme="colourful2">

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

    <img src="web/accessibility/_assets/spectrum.webp" alt="Spectrum">
</main>
```

</access-sim>

---

<access-sim type="colour-blind" header="false" theme="blue">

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

    <img src="web/accessibility/_assets/spectrum.webp" alt="Spectrum">
</main>
```

</access-sim>

## Motor Impairment Mode

<access-sim type="motor-impairment" header="true" theme="blue">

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
    <h2>Student Dashboard</h2>
    <p>Use larger controls below to navigate common tasks.</p>

    <section>
        <h3>Quick Actions</h3>
        <button type="button">Open Timetable</button>
        <button type="button">Submit Assignment</button>
        <a href="#support">Contact Support</a>
    </section>

    <form>
        <h3>Search Courses</h3>
        <label for="course-search">Name</label>
        <input id="course-search" type="text" placeholder="e.g. Digital Design">
        <button type="submit">Search</button>
    </form>
</main>
```

</access-sim>
