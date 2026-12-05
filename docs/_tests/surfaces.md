# Widget Surfaces

A trial of the neutral levels every plugin will share: the **widget** box steps towards the text from the page, a **panel** inside it a step further, and **wells** (inputs, code editors, output) step away. Darker in light, lighter in dark. The widgets below mimic the structure of real ones - a solver, a code runner, a simulator - with inputs, buttons, toggles and editors at each level.

The options switch what isn't settled yet. Use the rail's theme toggle to compare both themes.

<style>
    /* Trial only: the shared plugin tokens pointed at the proposed tier 2 levels, scoped to this page */
    .markdown-section .sf {
        --plugin-wrapper-bg:     var(--bg-widget);
        --plugin-wrapper-border: var(--border-widget);
        --plugin-panel-bg:       var(--bg-panel);
        --plugin-panel-border:   var(--border-widget);
        --plugin-stat-bg:        var(--sf-inner-bg);
        --plugin-muted:          var(--text);         /* panel titles, stat labels: their size and caps set them apart */
        --plugin-label-color:    var(--text-muted);   /* a stat's status line: secondary */

        --sf-well:          var(--bg-well);
        --sf-code-bg:       var(--code-color-back);
        --sf-code-border:   var(--code-color-border);
        --sf-panel-border:  transparent;
        --sf-inner-bg:      color-mix(in oklab, var(--bg-panel), var(--text) 4%);   /* "a further step" */
        --sf-inner-border:  transparent;

        --form-element-bg:           var(--sf-well);
        --form-element-border-color: var(--border);
        --form-element-color:        var(--text);

        /* The options */
        &[data-wells="darker"] { --sf-well: color-mix(in oklab, var(--bg-panel), var(--text) 6%); }
        &[data-panel-borders="hairline"] { --sf-panel-border: var(--border-widget); }
        &[data-inner="hairline"] { --sf-inner-bg: var(--bg-panel); --sf-inner-border: var(--border-widget); }
        &[data-inner="widget"] { --sf-inner-bg: var(--bg-widget); --sf-inner-border: var(--sf-panel-border); }
        &[data-code="wells"] { --sf-code-bg: var(--sf-well); --sf-code-border: var(--border); }

        .sf-options {
            display: flex;
            flex-wrap: wrap;
            gap: var(--space-m) var(--space-l);
            align-items: center;
            margin-bottom: var(--space-l);
            font-size: var(--font-size-s);
            color: var(--text-muted);

            label { display: flex; align-items: center; gap: var(--space-xs); }
        }

        .plugin-wrapper { margin-block: var(--space-l); }
        .sf-body { display: grid; gap: var(--space-m); padding: var(--space-m); }
        .sf-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-s); }
        .sf-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: var(--space-m); }
        .sf-label { font-size: var(--font-size-s); color: var(--text); }
        .sf-hint { font-size: var(--font-size-s); color: var(--text-muted); }   /* units, notes: secondary */

        .sf-panel {
            display: grid;
            gap: var(--space-s);
            align-content: start;
            padding: var(--space-m);
            background: var(--plugin-panel-bg);
            border: 1px solid var(--sf-panel-border);
            border-radius: var(--border-radius);
        }

        .sf-panel .sf-panel {
            background: var(--sf-inner-bg);
            border-color: var(--sf-inner-border);
        }

        .plugin-panel-title { margin: 0; }

        input:not([type="checkbox"]), select, textarea {
            padding: var(--space-xxs) var(--space-xs);
            font-size: var(--font-size-s);
        }
        select { padding-right: var(--space-xl); }   /* room for the chevron (base.css) */
        input[type="number"] { width: 5em; }

        .sf-code, .sf-output {
            display: block;
            width: 100%;
            box-sizing: border-box;
            margin: 0;
            padding: var(--space-s);
            font-family: var(--font-family-mono, monospace);
            font-size: var(--font-size-s);
            line-height: 1.5;
            white-space: pre;
            color: var(--text);
            background: var(--sf-well);
            border: 1px solid var(--border);
            border-radius: var(--border-radius-xs);
        }
        .sf-code { field-sizing: content; resize: vertical; background: var(--sf-code-bg); border-color: var(--sf-code-border); }
        .sf-output { min-height: 3em; }

        .table-scroll { margin: 0; }
        table { font-size: var(--font-size-s); }
        .btn-segments { font-size: var(--font-size-s); }
    }
</style>

<div class="sf" data-wells="page" data-panel-borders="hairline" data-inner="widget" data-code="code">

<div class="sf-options">
    <label>Wells (light only) <span class="btn-segments" role="group" aria-label="Wells" data-option="wells"><button aria-pressed="true" data-value="page">Page white</button><button aria-pressed="false" data-value="darker">Darker</button></span></label>
    <label>Panel borders <span class="btn-segments" role="group" aria-label="Panel borders" data-option="panel-borders"><button aria-pressed="false" data-value="none">None</button><button aria-pressed="true" data-value="hairline">Hairline</button></span></label>
    <label>Panels in panels <span class="btn-segments" role="group" aria-label="Panels in panels" data-option="inner"><button aria-pressed="false" data-value="step">A further step</button><button aria-pressed="false" data-value="hairline">Same + hairline</button><button aria-pressed="true" data-value="widget">Back to widget</button></span></label>
    <label>Code editors <span class="btn-segments" role="group" aria-label="Code editors" data-option="code"><button aria-pressed="true" data-value="code">Code colours</button><button aria-pressed="false" data-value="wells">Wells</button></span></label>
</div>

<div class="plugin-wrapper">
    <div class="plugin-header plugin-header-row">
        <div class="plugin-header-text"><h3 class="plugin-title">Loot Optimiser</h3><p class="plugin-subtitle">A solver: controls on the widget, two panels, cards and stats inside them, a log well</p></div>
        <div class="btn-segments" role="group" aria-label="Algorithm"><button aria-pressed="true">Greedy</button><button aria-pressed="false">Dynamic</button><button aria-pressed="false">Brute force</button></div>
    </div>
    <div class="sf-body">
        <div class="sf-row">
            <span class="sf-label">Capacity</span><input type="number" value="15">
            <span class="sf-label">Preset</span><select><option>Dungeon crawl</option><option>Space salvage</option></select>
            <label class="sf-label"><input type="checkbox" checked> Show steps</label>
            <button class="btn-go">Solve</button><button class="btn-reset">Reset</button><button class="btn-shuffle">Shuffle</button>
        </div>
        <div class="sf-cols">
            <div class="sf-panel">
                <div class="plugin-panel-title">Items</div>
                <table>
                    <thead><tr><th>Item</th><th>Weight</th><th>Value</th></tr></thead>
                    <tbody>
                        <tr><td>Plasma sword</td><td><input type="number" value="4"></td><td>40</td></tr>
                        <tr><td>Health potion</td><td><input type="number" value="1"></td><td>15</td></tr>
                        <tr><td>Dragon egg</td><td><input type="number" value="9"></td><td>90</td></tr>
                    </tbody>
                </table>
                <div class="sf-row"><button>Add item</button><button disabled>Remove</button></div>
            </div>
            <div class="sf-panel">
                <div class="plugin-panel-title">Backpack</div>
                <div class="plugin-stats">
                    <div class="plugin-stat"><span class="plugin-stat-label">Weight</span><span class="plugin-stat-value">14 / 15</span></div>
                    <div class="plugin-stat"><span class="plugin-stat-label">Value</span><span class="plugin-stat-value">145</span><span class="plugin-stat-status">Best found so far</span></div>
                </div>
                <div class="sf-panel">
                    <div class="sf-row"><b>Plasma sword</b><span class="sf-hint">4 kg</span></div>
                    <div class="sf-row"><input type="number" value="1"><button>Drop</button><span class="btn-segments" role="group" aria-label="Slot"><button aria-pressed="true">Hand</button><button aria-pressed="false">Bag</button></span></div>
                </div>
                <div class="sf-panel">
                    <div class="sf-row"><b>Dragon egg</b><span class="sf-hint">9 kg</span></div>
                    <div class="sf-row"><input type="number" value="1"><button>Drop</button></div>
                </div>
            </div>
        </div>
        <div class="sf-output">Step 1: take Dragon egg (9 kg, 90)
Step 2: take Plasma sword (4 kg, 40)</div>
    </div>
</div>

<div class="plugin-wrapper">
    <div class="plugin-header plugin-header-row">
        <div class="plugin-header-text"><h3 class="plugin-title">Code Runner</h3><p class="plugin-subtitle">An editor and output on the widget; a tests panel with a nested test holding its own wells</p></div>
        <div class="btn-segments" role="group" aria-label="Language"><button aria-pressed="true">Python</button><button aria-pressed="false">JavaScript</button></div>
    </div>
    <div class="sf-body">
        <textarea class="sf-code" spellcheck="false">def level_up(xp):
    while xp >= 100:
        xp -= 100
        print("Ding!")
    return xp</textarea>
        <div class="sf-row"><button class="btn-go">Run</button><button class="btn-reset">Reset</button><button class="btn-stop" disabled>Stop</button><button class="btn-copy">Copy</button></div>
        <div class="sf-output">Ding!
Ding!
→ 42</div>
        <div class="sf-panel">
            <div class="plugin-panel-title">Tests</div>
            <div class="sf-row"><span>✔ level_up(250) returns 50</span></div>
            <div class="sf-row"><span>✔ level_up(99) prints nothing</span></div>
            <div class="sf-panel">
                <div class="sf-row"><b>✘ level_up(-5)</b><span class="sf-hint">expected an error</span></div>
                <span class="sf-label">Input</span><input value="-5">
                <span class="sf-label">Output</span><div class="sf-output">→ -5</div>
                <div class="sf-row"><button class="btn-go">Re-run</button><button>Show hint</button></div>
            </div>
        </div>
    </div>
</div>

<div class="plugin-wrapper">
    <div class="plugin-header">
        <h3 class="plugin-title">CPU Simulator</h3><p class="plugin-subtitle">Panels side by side: registers in wells, a nested ALU panel, memory, controls</p>
    </div>
    <div class="sf-body">
        <div class="sf-cols">
            <div class="sf-panel">
                <div class="plugin-panel-title">Registers</div>
                <div class="sf-row"><span class="sf-label">PC</span><input value="0x04" size="5"><span class="sf-label">ACC</span><input value="42" size="5"></div>
                <div class="sf-panel">
                    <div class="plugin-panel-title">ALU</div>
                    <div class="sf-row"><input value="40" size="4"><select><option>ADD</option><option>SUB</option></select><input value="2" size="4"></div>
                    <div class="sf-row"><button>Compute</button></div>
                </div>
            </div>
            <div class="sf-panel">
                <div class="plugin-panel-title">Memory</div>
                <table>
                    <thead><tr><th>Addr</th><th>Value</th></tr></thead>
                    <tbody><tr><td>0x00</td><td>LDA 7</td></tr><tr><td>0x01</td><td>ADD 8</td></tr><tr><td>0x02</td><td>STA 9</td></tr></tbody>
                </table>
            </div>
            <div class="sf-panel">
                <div class="plugin-panel-title">Controls</div>
                <div class="sf-row"><button class="btn-step">Step</button><button class="btn-go">Run</button><button class="btn-reset">Reset</button></div>
                <span class="btn-segments" role="group" aria-label="Speed"><button aria-pressed="false">Slow</button><button aria-pressed="true">Normal</button><button aria-pressed="false">Fast</button></span>
                <label class="sf-label"><input type="checkbox"> Show binary</label>
            </div>
        </div>
    </div>
</div>

</div>

<script>
(function () {
    const root = document.querySelector('.sf')

    // Toggles: pick one; the option toggles also switch the trial's data attributes
    root.querySelectorAll('.btn-segments > button').forEach(button => button.addEventListener('click', () => {
        DocsifyUtils.selectSegment(button)
        const option = button.parentElement.dataset.option
        if (option) root.dataset[option.replace(/-(\w)/g, (m, c) => c.toUpperCase())] = button.dataset.value
    }))
})()
</script>
