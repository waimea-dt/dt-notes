/**
 * easter.js - Secret codes that unlock themes, sounds and visual effects.
 *
 * Usage:
 *   No markdown syntax. Type a secret's key code anywhere on the page, or its command
 *   in the secret console (tap the trophy 5 times quickly to open it). See SECRETS.
 *   Unlocked secrets are saved in localStorage and listed on the achievements panel: a popover
 *   opened by the trophy at the foot of the rail (core/rail.js), above the theme toggle.
 *   Exposes window.DocsifyEasterEggs.hasEffect(name) for effect plugins (matrix.js, mouse-trail.js).
 */
(function () {
    // code: keys typed on the page. command: text typed into the secret console.
    // Spaces in either are optional: 'red pill' and 'redpill' both match.
    // isBusy (optional): while it returns true, re-triggering the secret is ignored entirely.
    // Callbacks are function declarations further down; hoisting makes them available here.
    const SECRETS = {
        light: {
            name: 'Light Theme',
            locked: 'Switch to the light theme without the mouse',
            unlocked: 'You found the secret way to switch to the light theme',
            code: ['l', 'i', 'g', 'h', 't'],
            command: 'light',
            message: `Theme applied\nArrrrrrgh, my eyes!`,
            theme: 'light',
            effect: null,
            sound: 'ding.wav',
            icon: 'sun',
            callback: null,
            visible: true,
        },
        dark: {
            name: 'Dark Theme',
            locked: 'Switch to the dark theme without the mouse',
            unlocked: 'You found the secret way to switch to the dark theme',
            code: ['d', 'a', 'r', 'k'],
            command: 'dark',
            message: `Theme applied\nWelcome to the dark side!`,
            theme: 'dark',
            effect: null,
            sound: 'ding.wav',
            icon: 'moon',
            callback: null,
            visible: true,
        },
        candy: {
            name: 'Candy Theme',
            locked: `You'll ♥ this, if you can find it!`,
            unlocked: 'You found the secret candy theme',
            code: ['<', '3'],
            command: '<3',
            message: `Theme applied\nSo soft and squishy!`,
            theme: 'candy',
            effect: null,
            sound: 'tada.wav',
            icon: 'party-popper',
            callback: null,
            visible: true,
        },
        nineties: {
            name: '90s Theme',
            locked: `Getting online used to be sloooow`,
            unlocked: 'You found the secret 90s theme',
            code: ['d', 'i', 'a', 'l', 'u', 'p'],
            command: 'dialup',
            message: `Theme applied\nYou are visitor number 000042\nSign my guestbook!`,
            theme: '90s',
            effect: null,
            sound: 'dial-up.wav',
            icon: 'phone',
            callback: null,
            visible: true,
        },
        retro: {
            name: 'Retro Theme',
            locked: 'Only elite haxx0rs will find this',
            unlocked: 'You found the secret retro theme',
            code: ['1', '3', '3', '7'],
            command: '1337',
            message: `Theme applied\nWelcome to the 1980s!`,
            theme: 'retro',
            effect: null,
            sound: 'terminal.wav',
            icon: 'computer',
            callback: null,
            visible: true,
        },
        konami: {
            name: 'Mouse Trails',
            locked: `One for the gamer cheats...`,
            unlocked: 'You triggered the secret mouse trails',
            code: ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'],
            command: 'konami',
            message: `Trails enabled!`,
            theme: null,
            effect: 'mouse-trails',
            sound: 'bonus.wav',
            icon: 'mouse-pointer-click',
            callback: null,
            visible: true,
        },
        matrix: {
            name: 'Red Pill',
            locked: `Do you want to know the truth, Neo?`,
            unlocked: 'You took the red pill and saw the Matrix',
            code: ['r', 'e', 'd', ' ', 'p', 'i', 'l', 'l'],
            command: 'red pill',
            message: `Fasten your seat belt, Dorothy, 'cause Kansas is going bye-bye`,
            theme: null,
            effect: 'matrix',
            sound: 'red-pill.wav',
            icon: 'pill',
            callback: null,
            visible: true,
        },
        life: {
            name: 'Meaning of Life',
            locked: `What's the answer to the question?`,
            unlocked: `You know the answer, but what's the question?!`,
            code: ['4', '2'],
            command: '42',
            message: `   ____   ___  _   _ _ _____  \n  |  _ \\ / _ \\| \\ | ( )_   _| \n  | | | | | | |  \\| |/  | |   \n  | |_| | |_| | |\\  |   | |   \n _|____/_\\___/|_|_\\_|_ _|_| _ \n|  _ \\ / \\  | \\ | |_ _/ ___| |\n| |_) / _ \\ |  \\| || | |   | |\n|  __/ ___ \\| |\\  || | |___|_|\n|_| /_/   \\_\\_| \\_|___\\____(_)\n\nAnd always have your towel with you!`,
            theme: null,
            effect: null,
            sound: '42.wav',
            icon: 'galaxy',
            callback: doShowAnswer,
            isBusy: () => isShowingAnswer,
            visible: true,
        },
        sudo: {
            name: 'Sudo',
            locked: `You're just a lowly user, for now...`,
            unlocked: 'You tried to gain elevated privileges',
            code: ['s', 'u', 'd', 'o'],
            command: 'sudo',
            message: `Nice try, but...\nYou're not in the sudo list!`,
            theme: null,
            effect: null,
            sound: 'error.wav',
            icon: 'square-terminal',
            callback: doDenied,
            visible: true,
        },
        delete: {
            name: 'Delete It All!',
            locked: `Never run this on a real server!`,
            unlocked: 'You deleted everything. Oops!',
            code: ['r', 'm', ' ', '-', 'r', 'f', ' ', '/'],
            command: 'rm -rf /',
            message: `Deleting everything...\nThis is fine.`,
            theme: null,
            effect: null,
            sound: 'uh-oh.wav',
            icon: 'trash-2',
            callback: doDelete,
            visible: true,
        },
        spin: {
            name: 'Barrel Roll',
            locked: `Spin me right round...`,
            unlocked: 'You spun the page!',
            code: ['3', '6', '0'],
            command: '360',
            message: `Do a barrel roll!`,
            theme: null,
            effect: null,
            sound: 'swoosh.wav',
            icon: 'rotate-cw',
            callback: doSpin,
            visible: true,
        },
        gravity: {
            name: 'Anti-Gravity',
            locked: `It all feels so heavy`,
            unlocked: 'You turned off gravity!',
            code: ['f', 'l', 'o', 'a', 't'],
            command: 'float',
            message: `Light as a feather!`,
            theme: null,
            effect: null,
            sound: 'float.wav',
            icon: 'feather',
            callback: doGravity,
            visible: true,
        },
        reset: {
            name: 'Reset',
            locked: `Reset all your achieves`,
            unlocked: 'Reset everything!',
            code: ['r', 'e', 's', 'e', 't'],
            command: 'reset',
            message: `Reset everything!`,
            theme: null,
            effect: null,
            sound: 'reset.wav',
            icon: null,
            callback: resetAll,
            visible: false, // hidden from the achievements list
        },
    }

    const ACHIEVES_KEY = 'achievements'
    const EFFECTS_KEY = 'effects'
    const CONSOLE_KEY = 'console'

    const recentKeys = []
    const MAX_CODE_LENGTH = Math.max(...Object.values(SECRETS).map((secret) => withoutSpaces(secret.code).length))

    // Tap the trophy this many times, each within MAX_TAP_GAP ms, to unlock the console
    const TAPS_NEEDED = 5
    const MAX_TAP_GAP = 600

    const DELETE_AVOID = 'script, style, link, meta, [data-keep]' // things we leave alone
    const DELETE_DURATION = 8000 // ms: roughly how long the whole page should take to vanish
    const DELETE_MAX_DELAY = 20  // ms: longest random pause between steps

    const SOUNDS_PATH = './_assets/sounds/'
    // Sounds that are played directly rather than through a secret
    const EXTRA_SOUNDS = ['alert.wav', 'fanfare.wav', 'nope.wav', 'negative.wav']
    // Safari often reports an output latency of 0, so this lets us tune it by ear
    const EXTRA_LATENCY_MS = 0

    let isDeleting = false
    let isShowingAnswer = false
    let imageTimer = null
    let audioContext = null
    const soundCache = new Map() // filename -> Promise<AudioBuffer>
    const bodyClassTimers = new Map() // className -> timer id

    const { randInt, shuffleArray, sleep, applyTheme, getTheme, getThemeMode, setThemeIcon } = window.DocsifyUtils

    // The theme toggle shows each novelty theme's icon, as on the achievements panel
    for (const secret of Object.values(SECRETS)) {
        if (secret.theme) setThemeIcon(secret.theme, secret.icon)
    }

    // Re-triggering restarts the timer, so an earlier run can't remove the class early
    function timedBodyClass(className, duration) {
        const body = document.body
        body.classList.add(className)

        clearTimeout(bodyClassTimers.get(className))
        const timer = setTimeout(() => {
            body.classList.remove(className)
            bodyClassTimers.delete(className)
        }, duration)
        bodyClassTimers.set(className, timer)
    }

    // Storage can throw (e.g. Safari private mode), so every access goes through these
    function safeGet(key) {
        try { return localStorage.getItem(key) }
        catch { return null }
    }

    function safeSet(key, value) {
        try { localStorage.setItem(key, value) }
        catch {}
    }

    function safeRemove(key) {
        try { localStorage.removeItem(key) }
        catch {}
    }

    function resetAll() {
        const runningEffects = loadEffects()

        safeRemove(ACHIEVES_KEY)
        safeRemove(EFFECTS_KEY)
        safeRemove(CONSOLE_KEY)

        // Notify after clearing storage, in case listeners re-read it to decide what to do
        runningEffects.forEach((effect) => dispatchEffectChange(effect, false))
    }

    async function doShowAnswer() {
        if (isShowingAnswer) return
        isShowingAnswer = true

        try {
            // Wait until the sound is actually audible so the images stay in sync
            await sleep(getOutputLatencyMs())
            const frames = [['answer.png', 1250], ['everything.png', 1500], ['life.png', 1000], ['universe.png', 1750],
                ['everything.png', 1500], ['is.png', 2000], ['42.png', 3000]]
            for (const [i, [filename, duration]] of frames.entries()) {
                // Each stays until the next replaces it: its own timer could clear the overlay a frame before
                const isLast = i === frames.length - 1
                displayImage(filename, isLast ? duration : null)
                await sleep(duration)
            }
        }
        finally {
            isShowingAnswer = false
        }
    }

    function doDenied() {
        displayImage('denied.png', 2000)
    }

    function doSpin() {
        timedBodyClass('effect-spin-360', 2000)
    }

    function doGravity() {
        timedBodyClass('effect-antigravity', 8000)
    }

    function getRemovableElements() {
        return Array.from(document.body.querySelectorAll('*'))
            .filter((element) => element.closest(DELETE_AVOID) === null)
    }

    async function removeInSteps(elements, duration) {
        // Random pauses average half of DELETE_MAX_DELAY, so this many steps fills the duration
        const stepCount = duration / (DELETE_MAX_DELAY / 2)
        const elementsPerStep = Math.max(1, Math.ceil(elements.length / stepCount))

        for (let index = 0; index < elements.length; index += elementsPerStep) {
            const targets = elements.slice(index, index + elementsPerStep)
            targets.forEach((element) => element.classList.add('deleting'))
            // Let the 'deleting' CSS transition play before removing
            setTimeout(() => {
                targets.forEach((element) => element.remove())
            }, 600)
            await sleep(randInt(0, DELETE_MAX_DELAY))
        }
    }

    async function doDelete() {
        if (isDeleting) return
        isDeleting = true

        await sleep(2000)

        // Twigs dissolve in random order, then parents go in reverse DOM order (children first)
        const elements = getRemovableElements()
        const twigs = elements.filter((element) => element.children.length === 1)
        const parents = elements.filter((element) => element.children.length > 1)

        await removeInSteps(shuffleArray(twigs), DELETE_DURATION)
        await removeInSteps(parents.reverse(), DELETE_DURATION / 4)

        playSoundFile('alert.wav')
        await sleep(1000)

        // An editable <pre> acts as a fake terminal prompt
        const message = document.createElement('pre')
        message.className = 'rm-message'
        message.contentEditable = 'true'
        message.spellcheck = false
        message.textContent = 'rm: All content deleted.\n\nI hope you had a backup!\n\nroot@dt-notes:~# '
        // An attribute for the terminal look, not :has(.rm-message), which restyles the whole page
        document.documentElement.toggleAttribute('data-easter-deleted', true)
        document.body.appendChild(message)

        // Wait a tick so the element is in the DOM, then put the caret at the end
        setTimeout(() => {
            message.focus()
            const range = document.createRange()
            const selection = window.getSelection()
            range.selectNodeContents(message)
            range.collapse(false)
            selection.removeAllRanges()
            selection.addRange(range)
        }, 0)
    }

    function loadAchievements() {
        try { return JSON.parse(safeGet(ACHIEVES_KEY)) ?? [] }
        catch { return [] }
    }

    function loadEffects() {
        try { return JSON.parse(safeGet(EFFECTS_KEY)) ?? [] }
        catch { return [] }
    }

    function hasEffect(effect) {
        return loadEffects().includes(effect)
    }

    // Other plugins (e.g. mouse trails) listen for this to start or stop their effect
    function dispatchEffectChange(effect, active) {
        window.dispatchEvent(new CustomEvent('docsify-effect-change', { detail: { effect, active } }))
    }

    function logAchievement(id, enabled) {
        const { name, message } = SECRETS[id]
        if (name && message) {
            console.log(`SECRET: ${name}\n------------------------------\n${enabled ? message : 'Cancelled'}`)
        }
    }

    function saveAchievement(id) {
        let achievements = loadAchievements()
        achievements = [...achievements, id]
        safeSet(ACHIEVES_KEY, JSON.stringify(achievements))
    }

    function handleEffect(id) {
        const { effect } = SECRETS[id]
        if (!effect) return false

        // Re-triggering an effect toggles it off
        const effects = loadEffects()
        const active = !effects.includes(effect)
        const updatedEffects = active
            ? [...effects, effect]
            : effects.filter(effectId => effectId !== effect)

        safeSet(EFFECTS_KEY, JSON.stringify(updatedEffects))
        dispatchEffectChange(effect, active)
        return active
    }

    function handleTheme(id) {
        const { theme } = SECRETS[id]
        if (!theme) return false

        // Re-triggering the current theme turns it off: back to the saved light / dark mode
        const currentTheme = getTheme()
        if (theme !== currentTheme) {
            applyTheme(theme)
            return true
        }
        else {
            applyTheme(getThemeMode())
            return false
        }
    }

    // --- Audio (Web Audio API) ---

    function getAudioContext() {
        audioContext ??= new AudioContext()
        return audioContext
    }

    function getOutputLatencyMs() {
        const context = getAudioContext()
        const latencySeconds = (context.baseLatency ?? 0) + (context.outputLatency ?? 0)
        return latencySeconds * 1000 + EXTRA_LATENCY_MS
    }

    function loadSoundBuffer(filename) {
        // Cache the promise, not the buffer, so simultaneous requests share one fetch
        if (soundCache.has(filename)) return soundCache.get(filename)

        const loading = fetch(`${SOUNDS_PATH}${filename}`)
            .then((response) => {
                if (!response.ok) throw new Error(`Could not load ${filename} (HTTP ${response.status})`)
                return response.arrayBuffer()
            })
            .then((data) => getAudioContext().decodeAudioData(data))
            .catch((error) => {
                // Forget the failure so a later attempt can retry
                soundCache.delete(filename)
                throw error
            })

        soundCache.set(filename, loading)
        return loading
    }

    function getAllSoundFiles() {
        const secretSounds = Object.values(SECRETS).map((secret) => secret.sound)
        return [...new Set([...secretSounds, ...EXTRA_SOUNDS])].filter(Boolean)
    }

    function preloadSounds() {
        // Failures are ignored here; playSoundFile retries and logs when the sound is needed
        getAllSoundFiles().forEach((filename) => loadSoundBuffer(filename).catch(() => {}))
    }

    // Mobile browsers keep audio suspended until a user gesture: playSoundFile resumes it in the
    // gesture that plays a sound. After the first gesture, the audio context is made and the sounds
    // loaded once the browser is idle, so that gesture (often an animation's step) isn't held up
    // making it (50 ms or more)
    function setupAudioUnlock() {
        const eventNames = ['click', 'touchend', 'keydown']
        const unlock = () => {
            eventNames.forEach((eventName) => window.removeEventListener(eventName, unlock))
            const whenIdle = window.requestIdleCallback || ((task) => setTimeout(task, 200))
            whenIdle(() => preloadSounds())
        }

        for (const eventName of eventNames) {
            window.addEventListener(eventName, unlock)
        }
    }

    // Resolves at the moment the sound should reach the player's ears
    async function playSoundFile(filename) {
        if (!filename) return

        try {
            const context = getAudioContext()
            // Must be called straight away, before any await, or iOS ignores it
            if (context.state === 'suspended') context.resume()

            const buffer = await loadSoundBuffer(filename)
            const source = context.createBufferSource()
            source.buffer = buffer
            source.connect(context.destination)
            source.start()

            await sleep(getOutputLatencyMs())
        }
        catch (error) {
            console.warn(`Could not play ${filename}`, error)
        }
    }

    function playSound(id) {
        const { sound } = SECRETS[id]
        if (!sound) return
        playSoundFile(sound)
    }

    // Callbacks may be async, so catch failures here rather than leaving them unhandled
    async function runCallback(callback, id) {
        try { await callback(id) }
        catch (error) { console.error(`Secret callback failed for ${id}`, error) }
    }

    function handleCallback(id) {
        const { callback } = SECRETS[id]
        if (!callback) return false
        runCallback(callback, id)
        return true
    }

    function unlockConsole() {
        safeSet(CONSOLE_KEY, true)
        playSoundFile('fanfare.wav')
        window.DocsifyUtils.toast({ title: 'Secret unlocked', message: 'Secret console', icon: 'terminal', type: 'good' })
    }

    function consoleIsUnlocked() {
        return safeGet(CONSOLE_KEY)
    }

    function listenForTaps(element) {
        let tapCount = 0
        let resetTimer = null

        element.addEventListener('click', (event) => {
            if (consoleIsUnlocked()) return

            // Mid-sequence taps open the panel and keep it open, rather than toggling it (popovertarget)
            if (tapCount > 0) {
                event.preventDefault()
                element.popoverTargetElement?.togglePopover(true)
            }

            tapCount += 1
            element.dataset.taps = tapCount
            clearTimeout(resetTimer)

            if (tapCount >= TAPS_NEEDED) {
                tapCount = 0
                delete element.dataset.taps
                unlockConsole()
                showAchievements()
                return
            }

            resetTimer = setTimeout(() => {
                tapCount = 0
                delete element.dataset.taps
            }, MAX_TAP_GAP)
        })
    }

    function displayImage(filename, duration = 5000) {
        // Reuse one overlay so a new image replaces the old one
        let imageWrapper = document.getElementById('image-overlay-wrapper')
        if (!imageWrapper) {
            imageWrapper = document.createElement('div')
            imageWrapper.id = 'image-overlay-wrapper'
        }
        else {
            imageWrapper.innerHTML = ''
        }
        const body = document.body
        body.append(imageWrapper)

        const image = document.createElement('img')
        image.src = `./_assets/eggs/${filename}`
        image.alt = 'Easter egg!'

        imageWrapper.append(image)

        // Only the latest image's timer survives, so an old one can't remove a new image;
        // a null duration keeps it until the next image replaces it
        clearTimeout(imageTimer)
        if (duration !== null) imageTimer = setTimeout(() => imageWrapper.remove(), duration)
    }

    function createAchievementToggle(allUnlocked) {
        const achieveToggle = document.createElement('button')
        achieveToggle.type = 'button'
        achieveToggle.className = 'rail-button achieve-toggle'
        achieveToggle.classList.toggle('all-unlocked', allUnlocked)   // every secret found: a gold trophy (easter.css)
        achieveToggle.setAttribute('aria-label', 'Secrets')
        achieveToggle.setAttribute('popovertarget', 'achieve-panel')
        achieveToggle.innerHTML = '<i data-lucide="trophy"></i>'
        listenForTaps(achieveToggle)
        return achieveToggle
    }

    function createSecretConsole() {
        const secretConsole = document.createElement('label')
        secretConsole.className = 'secret-console'

        const secretConsoleInput = document.createElement('input')
        secretConsoleInput.placeholder = 'enter command'
        secretConsoleInput.autocapitalize = 'off'
        secretConsoleInput.autocomplete = 'off'
        secretConsoleInput.spellcheck = false
        secretConsoleInput.size = '15'

        secretConsoleInput.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter') return
            const match = matchSecretCode(secretConsoleInput.value)
            if (match)
                handleSecretFound(match)
            else
                playSoundFile('nope.wav')
            secretConsoleInput.value = ''
        })

        secretConsole.append(secretConsoleInput)
        return secretConsole
    }

    function createAchievementListItem(id, achieved) {
        const { icon, name, locked, unlocked } = SECRETS[id]

        const item = document.createElement('li')
        item.className = achieved ? 'unlocked' : ''
        item.title = achieved ? unlocked : locked
        item.innerHTML = `<i data-lucide="${icon}"></i>`
        item.append(achieved ? name : 'Not discovered')

        // Re-triggering only makes sense once a secret has already been found
        if (achieved) item.addEventListener('click', () => handleSecretFound(id))

        return item
    }

    function createAchievementList(achievements) {
        const achieveList = document.createElement('ul')

        for (const id in SECRETS) {
            if (!SECRETS[id].visible) continue
            achieveList.append(createAchievementListItem(id, achievements.includes(id)))
        }

        return achieveList
    }

    function showAchievements() {
        // Rebuilt after a secret or the console unlocks: reopen the panel if it was open
        const wasOpen = Boolean(document.querySelector('#achieve-panel:popover-open'))
        document.getElementById('achievements')?.remove()

        const achieveDiv = document.createElement('div')
        achieveDiv.id = 'achievements'

        const achievements = loadAchievements()
        const numPossible = Object.values(SECRETS).filter(item => item.visible).length
        const numAchieved = achievements.filter(id => SECRETS[id]?.visible).length   // hidden secrets (reset) aren't in the count

        const achieveToggle = createAchievementToggle(numAchieved === numPossible)
        const achievePanel = document.createElement('div')
        achievePanel.className = 'achieve-list'
        achievePanel.id = 'achieve-panel'
        achievePanel.popover = 'auto'
        const achieveHeading = document.createElement('h4')
        achieveHeading.innerHTML = `
            Secrets Unlocked
            <span>(${numAchieved}/${numPossible})</span>
        `
        achievePanel.append(achieveHeading)

        if (consoleIsUnlocked()) achievePanel.append(createSecretConsole())
        achievePanel.append(createAchievementList(achievements))

        achieveDiv.append(achieveToggle, achievePanel)

        // Above the theme toggle at the foot of the rail; the page, if there's no rail
        const railEnd = document.querySelector('.rail-end')
        if (railEnd) railEnd.prepend(achieveDiv)
        else document.querySelector('.content').append(achieveDiv)

        window.DocsifyUtils.createLucideIcons()
        if (wasOpen) achievePanel.showPopover()
    }

    function withoutSpaces(keys) {
        return keys.filter((key) => key !== ' ')
    }

    function removeSpaces(text) {
        return text.replace(/\s+/g, '')
    }

    function matchSecretCode(text) {
        const normalisedText = removeSpaces(text.toLowerCase())

        const match = Object.entries(SECRETS).find(([, secret]) => {
            // Fall back to the joined key sequence when there's no explicit command
            const textCode = secret.command ?? secret.code.join('')
            return removeSpaces(textCode.toLowerCase()) === normalisedText
        })

        return match?.[0] ?? null
    }

    function handleSecretFound(id) {
        if (isDeleting || SECRETS[id].isBusy?.()) return

        const isNew = !loadAchievements().includes(id)
        if (isNew) saveAchievement(id)

        const { name, icon, effect, theme, callback } = SECRETS[id]
        // Secrets with no theme, effect or callback always count as a success
        const noActions = !effect && !theme && !callback
        const effectApplied = handleEffect(id)
        const themeApplied = handleTheme(id)
        const callbackRan = handleCallback(id)

        showAchievements()

        if (noActions || effectApplied || themeApplied || callbackRan) {
            playSound(id)
            logAchievement(id, true)
            window.DocsifyUtils.toast(isNew
                ? { title: 'Secret unlocked', message: name, icon, type: 'good' }
                : { title: name, icon })
        }
        else {
            logAchievement(id, false)
            window.DocsifyUtils.toast({ title: name, message: 'Off', icon })
            playSoundFile('negative.wav')
        }
    }

    // Typing in a form field must not trigger secret codes
    function isTypingInAField(event) {
        const tag = event.target.tagName
        return tag === 'INPUT' || tag === 'TEXTAREA' || event.target.isContentEditable
    }

    // Spaces in a code are optional, so they are ignored on both sides
    function endsWithCode(code) {
        const keys = withoutSpaces(code)
        const recent = recentKeys.slice(-keys.length)
        return recent.length === keys.length && recent.every((key, i) => key === keys[i])
    }

    function setupSecretCodeListener() {
        window.addEventListener('keydown', (event) => {
            if (isTypingInAField(event)) return
            if (event.key === ' ') return // spaces are optional in codes, so never recorded

            // Letters are lowercased; named keys like ArrowUp are kept as they are
            recentKeys.push(event.key.length === 1 ? event.key.toLowerCase() : event.key)
            if (recentKeys.length > MAX_CODE_LENGTH) recentKeys.shift()

            const foundId = Object.keys(SECRETS).find((id) => endsWithCode(SECRETS[id].code))
            if (foundId) {
                handleSecretFound(foundId)
                recentKeys.length = 0 // start fresh so one code can't trigger another
            }
        })
    }

    function docsifyEasterEggs(hook) {
        hook.mounted(function () {
            setupAudioUnlock()
            setupSecretCodeListener()
            console.log(`Hello!\nIf you're hunting for secrets, keep going!\nPress some keys...` )
        })

        // After every plugin's mounted: the rail (core/rail.js) is built on its own
        hook.ready(showAchievements)
    }

    window.DocsifyUtils.registerPlugin(docsifyEasterEggs)

    // Expose to window for plugins that need to check unlocked effects (e.g. mouse-trail.js)
    window.DocsifyEasterEggs = {
        loadEffects,
        hasEffect,
    }
})()