# Audio Effects Rack

Six vintage-style audio effects that run in the browser: a graphic EQ, a tube drive, a digitizer, a digital delay, a tape delay and a spring reverb. Each one looks like a 1U studio rack unit with glowing amber VU meters, and every knob and slider changes the sound you hear. Below them, a sample player mixes up to five loops, and each loop chooses which effects it goes through.

**[Try it live](https://audio-effects-rack.vercel.app)**: press a few sample keys and the play icon, light a key's corner lamp to send it through the effect on the page, then turn the knobs. Best in desktop Chrome, with headphones or speakers.

![The Amber Echo tape delay: a dark brown rack panel with eight knobs, a mode lever and two amber VU meters, above the sample player: 24 square keys with four pressed and three corner lamps lit, the effect selector knob with lamps for EQ, DRIVE, BITS, DELAY, ECHO and SPRING, and a transport strip with play, stop and eject icons](preview.png)

## The effects

Switch between them with the pointer knob on the sample player. The lamp beside each name switches that effect on or off from any page.

| Unit | Effect | Controls | What to listen for |
|---|---|---|---|
| **Slide Rule** | Stereo graphic EQ | 15 band sliders, RANGE, OUT | Bands that widen at small moves and narrow at big ones, as on vintage graphic EQs |
| **Amber Echo** | Stereo tape delay | IN, TIME, MODE, FEEDBACK, TAPE AGE, TONE, MIX, OUT | Pitch bending as TIME moves, ping-pong echoes, and tape wobble that grows with TAPE AGE |
| **Hot Bottle** | Stereo tube drive | DRIVE, VOICE, BIAS, LOW CUT, TONE, MIX, OUT | Three voices from warm to fuzz |
| **Bit Dust** | Stereo digitizer | BITS, RATE, FILTER, NOISE, RANDOM, MIX, OUT | Early-sampler grit, metallic folded-back tones, and glitches that grow from a wandering rate to dropouts and stutters |
| **Quartz Line** | Stereo digital delay | TIME, FEEL, FEEDBACK, TONE, STEREO, MIX, OUT | Crisp repeats set in notes, always in time with the loops, from centred to full ping-pong |
| **Long Coil** | Spring reverb | DWELL, DECAY, TANK, DRIP, TONE, MIX, OUT | The "boing" of real springs on drums |

The sample player has 24 keys in three rows: rhythm, bass and guitar, and keys and textures. Eight sounds are made in code; the other sixteen keys wait for recorded loops. Up to five play at once, all in time.

## The sample player and routing

The most involved part of the project is the shared sample player, and how it lets the effects play together.

- **Every effect on every page.** Each page carries the settings and sound code of all six effects, kept identical by a test. An effect set up on its own page keeps playing, with the same settings, while you adjust another.
- **Routing per sample.** Each sample key has a corner lamp that sends it through the effect on the page. A drum loop can stay dry while a guitar goes through the spring and a bass through the drive, always in the fixed order EQ, drive, digitizer, digital delay, echo, spring.
- **As few copies as sound the same.** A small planner, tested in Node, works out the copies a set of routes needs. Effects that only scale and add the sound (the EQ, both delays, the reverb) are shared by samples whose route after them matches. The drive and the digitizer, which distort, get one copy per sample, because mixing before distortion would change the sound.
- **Nothing runs that isn't heard.** Effects that are off or unrouted are disconnected, and a copy no longer used rings out where it is, then is removed once its tail falls below -60 dB. The worst case, five samples on five different routes through all six effects, uses about 16% of one core on an Apple M4 Pro.
- **No clicks.** Every connection fades in and out, so routes, switches and samples change smoothly while playing. A steady loudness rule (about -24 LUFS per sample, each at 1/sqrt(n) of n) keeps the mix level whether one or five play.
- **Settings follow you.** Effect settings, routes and the keys that are down are kept between pages and reloads, and pages open in other tabs follow along.

## Next steps: requirements roadmap

The next version rebuilds the rack on **Svelte** and **WebAssembly**, with more technologies to be added later. The requirements below are written the way a business analyst would hand them to a team: an epic for each goal, then numbered requirements with a user story, acceptance criteria, a priority (MoSCoW: Must, Should, Could) and dependencies. The figures to beat are today's, measured on an Apple M4 Pro.

### Epics

| Epic | Goal | Business value |
|---|---|---|
| E1. Svelte interface | Break the one-file pages into modules and components, driven by the same settings tables | One copy of every part instead of six; new effects take less code and fewer mistakes; the interface does less work per frame |
| E2. WebAssembly sound | Move the sound work written in JavaScript to compiled code | No pauses when a sound is first made, and room for heavier custom effects |
| E3. More to come | Further technologies, chosen later | To be defined |

### Requirements

| ID | User story | Acceptance criteria | Priority | Depends on |
|---|---|---|---|---|
| R1.0 | As a developer, I want every shared part to exist once, as its own module, so that a fix is made in one place | The logic, sound and interface code each live in their own files, imported by every page; no code is copied between pages, and the shared-code test is no longer needed | Must | - |
| R1.1 | As a developer, I want each control type (knob, slider, lever, lamp, meter, sample key) to be one Svelte component, generated from the effect's settings table, so that adding an effect needs no hand-written markup | One component per control type; every page built from them; every current logic and browser check passes | Must | R1.0 |
| R1.2 | As a listener, I want the interface to stay smooth while sound plays, so that dragging never interrupts the audio | 60 fps while dragging in the worst case (five routes, every effect on); no more than one update per control per frame | Must | R1.1 |
| R1.3 | As a visitor, I want the pages to keep working as they do today, so that nothing is lost in the rebuild | Each page still opens from disk, makes no network requests except presets, and is no slower to load | Must | R1.1 |
| R2.1 | As a listener, I want a sample to start the moment I press its key, so that the mix stays in time | Generating a sample takes under 20 ms (today up to 107 ms, for PAD) and never blocks the page | Must | - |
| R2.2 | As a listener, I want the digitizer to run without dropouts, so that a lo-fi sound never stutters by accident | BIT DUST's AudioWorklet (today JavaScript, about 0.5% of a core per copy) runs on compiled code with no garbage collection while playing, at no more than half today's cost | Should | R2.1 |
| R2.3 | As a listener on a slower computer, I want the drive to cost less, so that big mixes still play | The drive runs only its selected voice in a custom processor; its share of the worst case drops by at least half (today 1.7% of a core per copy) | Could | R2.2 |
| R2.4 | As a developer, I want the spring tanks prepared off the page's thread, so that switching TANK never drops a frame | Preparing a tank (today about 30 ms) happens in a worker or in compiled code, with no frame over 17 ms | Could | R2.1 |

### How Svelte breaks up the monolith

Today each effect is one self-contained HTML file: about 4,100 lines and 163 KB, with its styles, logic, sound and interface inline. That keeps every page working when opened from disk with no build step, but it makes the rack a set of six near-identical monoliths. Apart from a handful of lines naming the page's own effect, every page holds the same code, about 24,600 lines in all, and a test fails if the copies drift apart. A fix means changing six files.

The code is already divided along the lines a modular build needs, so the rebuild can split it rather than rewrite it:

| Today, inside every page | In the Svelte version |
|---|---|
| `<script id="core">`: settings tables, scaling, stores, samples, route planning (about 1,340 lines) | Plain JavaScript modules, such as `params.js`, `samples.js` and `routing.js`, imported by the components and by the tests directly |
| `<script id="audio">`: the player, router and each effect's sound (about 890 lines) | One module per effect (`eq.js`, `drive.js`, `bits.js`, `delay.js`, `echo.js`, `spring.js`) plus `player.js` and `router.js`, with the WebAssembly code (E2) behind the same interface |
| `<script id="ui">`: `createKnob`, `createSlider`, `createMeter` and the others (about 1,140 lines) | Svelte components: `Knob`, `Slider`, `Lever`, `Meter`, `SampleKeys`, `Selector`, with styles scoped to each |
| A hand-written panel in each page's markup | One `EffectUnit` component that lays out any effect from its settings table, so a new effect is mostly a table and a sound module |
| `createStore`, `keepDrawn` and the frame loop | Svelte stores; components redraw only what changed, and the meters keep their own animation loop |
| Six pages kept identical by a test | One source; the build writes each page, and can still emit single files that open from disk |

The rules that make the current code work carry over unchanged: one-way flow from input to store to sound and drawing, sound code that never touches the page, and effects with one input and one output.

### How Svelte and WebAssembly change the audio's efficiency

Most of the sound already runs in the browser's own audio nodes (the EQ's filters, the drive's shapers, the delay lines and the reverb's convolver), which are compiled code on a separate audio thread. The digitizer is the exception: its sample-by-sample code is JavaScript in an AudioWorklet. Neither technology makes those faster. The gains are in the work around them:

- **WebAssembly speeds up the sound work written in JavaScript.** It runs compiled code at close to native speed, can use SIMD to process several samples at once, and has no garbage collector to pause it. Generating a sample today takes 14-107 ms on the page's thread, long enough to delay a key pressed while playing; in WebAssembly it should take a fraction of that (to be measured, R2.1). Inside an AudioWorklet it also makes custom effects safe on the audio thread, where a pause of a few milliseconds is an audible dropout (R2.2), and lets the drive run one voice instead of all three at once (R2.3).
- **Svelte makes the interface cheaper, which protects the sound indirectly.** It compiles each component into direct page updates, with no virtual DOM to compare and only a small runtime. The page's thread also sends every audio change, so fewer slow frames mean steadier timing. Today's hand-written frame loop is already lean, so the main gain is structure: one component per control, generated from the settings tables, instead of code copied into every page.

## Technical highlights

- **No dependencies, no build step and no audio files.** Each effect is one HTML file with inline CSS, JavaScript and SVG. The page works when opened straight from disk.
- **Every sound is made in code.** The drums, hi-hats, shaker and claps are synthesized, the guitar uses Karplus-Strong string synthesis, the electric piano uses FM synthesis, and every loop is set to the same loudness.
- **The spring reverb works out its own sound.** It calculates how a struck spring rings and sweeps, using an inverse FFT, and plays it through the browser's convolution node. The tests measure the result: decay time, echo spacing and the upward sweep.
- **Real-time audio that doesn't click.** Every change is smoothed and scheduled slightly ahead. The drive runs at 4x oversampling, with its clean path delayed to match. A limiter keeps the output below -1 dBFS at any setting.
- **Meters that behave like real ones.** The VU needles follow the actual sound with VU timing, and peak lamps hold for 500 ms.
- **Smooth at 60 fps.** All drawing happens in one animation loop. Moving parts change only by `transform` or opacity, and nothing measures the layout during a drag.
- **A digitizer tested sample by sample.** Bit Dust's code is one self-contained function in the logic script: the tests run it in Node, and the page builds its AudioWorklet from that function's own source text, loaded from a `data:` URL so that it works from disk (Chrome refuses a Blob URL there). The worklet matches the tested code to -152 dB. Its filter works before the sample-and-hold as well as after, as real samplers do, because a filter only after it cannot remove folded-back tones.
- **A delay that is exactly on time.** Quartz Line sets its time in notes at the loops' tempo. Changing it crossfades between two delay lines that hold the same sound, so the repeats never bend in pitch. Chrome adds one 128-sample block to any feedback loop; the delay allows for it, and the tests check that every repeat of all 18 note lengths lands within one sample.
- **A slider built for the rack.** The EQ's sliders follow the pointer along their slot, stick briefly at 0 like a notched fader, and keep their positions when RANGE halves their strength.
- **Accessible.** Every control works by mouse, touch and keyboard, with visible focus, ARIA roles that announce values, and a reduced-motion mode. Groups of controls, like the 15 sliders and the 24 keys, are one tab stop each, with arrow keys inside.
- **Clear structure.** Each page has three scripts: pure logic (`core`), sound (`audio`) and page code (`ui`). Changes flow one way: input, then store, then sound and drawing.

## Running it

Open `index.html` in Chrome. There is nothing to install.

To run the tests, use Node 20 or later:

```sh
node --test tests/*.test.mjs
```

There are 87 tests. They load the `core` script out of each HTML page and run it in Node, so they check the code the page actually uses. One test checks that the code shared between the pages is identical in every copy.

## Project layout

```
index.html            Amber Echo, the tape delay
tube-drive.html       Hot Bottle, the tube drive
spring-reverb.html    Long Coil, the spring reverb
graphic-eq.html       Slide Rule, the graphic EQ
digital-delay.html    Quartz Line, the digital delay
bit-dust.html         Bit Dust, the digitizer
docs/                 a spec, a phased plan and rules for each effect
tests/                logic tests, one file per effect plus the shared-code check
vercel.json           publishes only the pages and the preview image
```

## How it was made

Each effect started with a written spec and a phased plan in `docs/`. It was then built one phase at a time, with a review after each phase. In the browser, the checks covered sound measurements, clicks while playing, frame rate, keyboard use and automated accessibility scans.

Built with [Claude Code](https://claude.com/claude-code).

## Status

This is a proof of concept. It is built and tested in desktop Chrome; Firefox and Safari still need a full check, and there is no phone layout yet.

Coming next for this version, in this order:

1. Presets saved to a Neo4j graph database through a GraphQL endpoint, served by a Vercel serverless function.
2. Recorded loops for the sixteen sample keys that are still waiting.

After that, the rebuild described in the requirements roadmap above.

## Contact

Made by Paul Yorde. Find me on [LinkedIn](https://www.linkedin.com/in/paulyorde/).
