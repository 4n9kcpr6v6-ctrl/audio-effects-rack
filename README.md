# Audio Effects Rack

Four vintage-style audio effects that run in the browser: a graphic EQ, a tube drive, a tape delay and a spring reverb. Each one looks like a 1U studio rack unit with glowing amber VU meters, and every knob and slider changes the sound you hear. Below them, a sample player mixes up to five loops, and each loop chooses which effects it goes through.

**[Try it live](https://audio-effects-rack.vercel.app)**: press a few sample keys and PLAY, light a key's corner lamp to send it through the effect on the page, then turn the knobs. Best in desktop Chrome, with headphones or speakers.

![The Amber Echo tape delay: a dark brown rack panel with eight knobs, a mode lever and two amber VU meters, above a sample player with DRUMS, GUITAR, KEYS and ALL keys](preview.png)

## The effects

Switch between them with the pointer knob on the sample player. The lamp beside each name switches that effect on or off from any page.

| Unit | Effect | Controls | What to listen for |
|---|---|---|---|
| **Slide Rule** | Stereo graphic EQ | 15 band sliders, RANGE, OUT | Bands that widen at small moves and narrow at big ones, as on vintage graphic EQs |
| **Amber Echo** | Stereo tape delay | IN, TIME, MODE, FEEDBACK, TAPE AGE, TONE, MIX, OUT | Pitch bending as TIME moves, ping-pong echoes, and tape wobble that grows with TAPE AGE |
| **Hot Bottle** | Stereo tube drive | DRIVE, VOICE, BIAS, LOW CUT, TONE, MIX, OUT | Three voices from warm to fuzz |
| **Long Coil** | Spring reverb | DWELL, DECAY, TANK, DRIP, TONE, MIX, OUT | The "boing" of real springs on drums |

The sample player has 24 keys in three rows: rhythm, bass and guitar, and keys and textures. Eight sounds are made in code; the other sixteen keys wait for recorded loops. Up to five play at once, all in time.

## The sample player and routing

The most involved part of the project is the shared sample player, and how it lets the effects play together.

- **Every effect on every page.** Each page carries the settings and sound code of all four effects, kept identical by a test. An effect set up on its own page keeps playing, with the same settings, while you adjust another.
- **Routing per sample.** Each sample key has a corner lamp that sends it through the effect on the page. A drum loop can stay dry while a guitar goes through the spring and a bass through the drive, always in the fixed order EQ, drive, echo, spring.
- **As few copies as sound the same.** A small planner, tested in Node, works out the copies a set of routes needs. Effects that only scale and add the sound (the EQ, the echo, the reverb) are shared by samples whose route after them matches. The drive, which distorts, gets one copy per sample, because mixing before distortion would change the sound.
- **Nothing runs that isn't heard.** Effects that are off or unrouted are disconnected, and a copy no longer used rings out where it is, then is removed once its tail falls below -60 dB. The worst case, five samples on five different routes through all four effects, uses about 13% of one core on an Apple M4 Pro.
- **No clicks.** Every connection fades in and out, so routes, switches and samples change smoothly while playing. A steady loudness rule (about -24 LUFS per sample, each at 1/sqrt(n) of n) keeps the mix level whether one or five play.
- **Settings follow you.** Effect settings, routes and the keys that are down are kept between pages and reloads, and pages open in other tabs follow along.

## Technical highlights

- **No dependencies, no build step and no audio files.** Each effect is one HTML file with inline CSS, JavaScript and SVG. The page works when opened straight from disk.
- **Every sound is made in code.** The drums, hi-hats, shaker and claps are synthesized, the guitar uses Karplus-Strong string synthesis, the electric piano uses FM synthesis, and every loop is set to the same loudness.
- **The spring reverb works out its own sound.** It calculates how a struck spring rings and sweeps, using an inverse FFT, and plays it through the browser's convolution node. The tests measure the result: decay time, echo spacing and the upward sweep.
- **Real-time audio that doesn't click.** Every change is smoothed and scheduled slightly ahead. The drive runs at 4x oversampling, with its clean path delayed to match. A limiter keeps the output below -1 dBFS at any setting.
- **Meters that behave like real ones.** The VU needles follow the actual sound with VU timing, and peak lamps hold for 500 ms.
- **Smooth at 60 fps.** All drawing happens in one animation loop. Moving parts change only by `transform` or opacity, and nothing measures the layout during a drag.
- **A slider built for the rack.** The EQ's sliders follow the pointer along their slot, stick briefly at 0 like a notched fader, and keep their positions when RANGE halves their strength.
- **Accessible.** Every control works by mouse, touch and keyboard, with visible focus, ARIA roles that announce values, and a reduced-motion mode. Groups of controls, like the 15 sliders and the 24 keys, are one tab stop each, with arrow keys inside.
- **Clear structure.** Each page has three scripts: pure logic (`core`), sound (`audio`) and page code (`ui`). Changes flow one way: input, then store, then sound and drawing.

## Running it

Open `index.html` in Chrome. There is nothing to install.

To run the tests, use Node 20 or later:

```sh
node --test tests/*.test.mjs
```

There are 62 tests. They load the `core` script out of each HTML page and run it in Node, so they check the code the page actually uses. One test checks that the code shared between the pages is identical in every copy.

## Project layout

```
index.html            Amber Echo, the tape delay
tube-drive.html       Hot Bottle, the tube drive
spring-reverb.html    Long Coil, the spring reverb
graphic-eq.html       Slide Rule, the graphic EQ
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

1. Two more effects: a clean digital delay and a digitizer.
2. Presets saved to a Neo4j graph database through a GraphQL endpoint, served by a Vercel serverless function.
3. Recorded loops for the sixteen sample keys that are still waiting.

## Contact

Made by Paul Yorde. Find me on [LinkedIn](https://www.linkedin.com/in/paulyorde/).
