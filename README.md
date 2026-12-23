# Audio Effects Rack

Three vintage-style audio effects that run in the browser: a tape delay, a tube drive and a spring reverb. Each one looks like a 1U studio rack unit with glowing amber VU meters, and every knob changes the sound you hear.

**[Try it live](https://audio-effects-rack.vercel.app)**: press PLAY, then turn the knobs. Best in desktop Chrome, with headphones or speakers.

![The Amber Echo tape delay: a dark brown rack panel with eight knobs, a mode lever and two amber VU meters, above a sample player with DRUMS, GUITAR, KEYS and ALL keys](preview.png)

## The effects

Switch between them with the small pointer knob on the sample player.

| Unit | Effect | Controls | What to listen for |
|---|---|---|---|
| **Amber Echo** | Stereo tape delay | IN, TIME, MODE, FEEDBACK, TAPE AGE, TONE, MIX, OUT | Pitch bending as TIME moves, ping-pong echoes, and tape wobble that grows with TAPE AGE |
| **Hot Bottle** | Stereo tube drive | DRIVE, VOICE, BIAS, LOW CUT, TONE, MIX, OUT | Three voices from warm to fuzz. Two tubes glow harder as each side is pushed |
| **Long Coil** | Spring reverb | DWELL, DECAY, TANK, DRIP, TONE, MIX, OUT | The "boing" of real springs on drums. The springs in the window move with the reverb |

The sample player plays drums, guitar, keys or all three together.

## Technical highlights

- **No dependencies, no build step and no audio files.** Each effect is one HTML file with inline CSS, JavaScript and SVG. The page works when opened straight from disk.
- **Every sound is made in code.** The drum kit is synthesized, the guitar uses Karplus-Strong string synthesis and the electric piano uses FM synthesis.
- **The spring reverb works out its own sound.** It calculates how a struck spring rings and sweeps, using an inverse FFT, and plays it through the browser's convolution node. The tests measure the result: decay time, echo spacing and the upward sweep.
- **Real-time audio that doesn't click.** Every change is smoothed and scheduled slightly ahead. The drive runs at 4x oversampling, with its clean path delayed to match. A limiter keeps the output below -1 dBFS at any setting.
- **Meters that behave like real ones.** The VU needles follow the actual sound with VU timing, and peak lamps hold for 500 ms.
- **Smooth at 60 fps.** All drawing happens in one animation loop. Moving parts change only by `transform` or opacity, and nothing measures the layout during a drag.
- **Accessible.** Every control works by mouse, touch and keyboard, with visible focus, ARIA roles that announce values, and a reduced-motion mode.
- **Clear structure.** Each page has three scripts: pure logic (`core`), sound (`audio`) and page code (`ui`). Changes flow one way: input, then store, then sound and drawing.

## Running it

Open `index.html` in Chrome. There is nothing to install.

To run the tests, use Node 20 or later:

```sh
node --test tests/*.test.mjs
```

There are 47 tests. They load the `core` script out of each HTML page and run it in Node, so they check the code the page actually uses. One test checks that the code shared between the pages is identical in every copy.

## Project layout

```
index.html            Amber Echo, the tape delay
tube-drive.html       Hot Bottle, the tube drive
spring-reverb.html    Long Coil, the spring reverb
docs/                 a spec, a phased plan and rules for each effect
tests/                logic tests, one file per effect plus the shared-code check
vercel.json           publishes only the pages and the preview image
```

## How it was made

Each effect started with a written spec and a phased plan in `docs/`. It was then built one phase at a time, with a review after each phase. In the browser, the checks covered sound measurements, clicks while playing, frame rate, keyboard use and automated accessibility scans.

Built with [Claude Code](https://claude.com/claude-code).

## Status

This is a proof of concept. It is built and tested in desktop Chrome; Firefox and Safari still need a full check, and there is no phone layout yet.

Coming next, in this order:

1. Each page remembers its settings.
2. A larger sample player: 24 loops, up to five at once, with each sample choosing which effects it goes through. Effects that are switched on keep playing on every page.
3. Three more effects: a graphic EQ, a clean digital delay and a digitizer.
4. Presets saved to a Neo4j graph database through a GraphQL endpoint, served by a Vercel serverless function.

## Contact

Made by Paul Yorde. Find me on [LinkedIn](https://www.linkedin.com/in/paulyorde/).
