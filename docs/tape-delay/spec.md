# Stereo Tape Delay: Specification

Status: built; all acceptance criteria in section 8 pass. Working product name: **AMBER ECHO**.

## 1. Overview

A browser-based front panel for a stereo tape delay, styled as a vintage 1U rack unit with two backlit amber VU meters. A sample player below it plays four generated clips through a working delay, so every control changes what you hear and the meters follow the sound. It is a proof of concept, not a mastering-grade effect.

### Goals
- Feel like a physical unit: weighty knobs, warm light, slow needles.
- Make every knob and MODE change what you hear at the default settings.
- Work fully with mouse, touch and keyboard.
- Ship as one `index.html` that opens by double-clicking.

### Non-goals
DAW or plugin formats (VST3, AU), presets, tempo sync, MIDI, saved state, and a phone layout. Reloading the page restores the defaults. Kept settings and presets were added later for every page: see `docs/presets/`.

### Technical constraints
- One file, with inline CSS, JavaScript and SVG.
- No build step, dependencies, external fonts, images, audio files or network requests.
- Current desktop versions of Chrome, Safari and Firefox.

## 2. Parameters

| ID | Label | Range | Default | Step | Fine step | Readout | Taper |
|---|---|---|---|---|---|---|---|
| `input` | IN | -24 to +12 dB | 0 | 0.5 | 0.1 | `+0.0 dB` | Linear |
| `time` | TIME | 50 to 1000 ms | 350 | 5 | 1 | `350 ms` | Logarithmic |
| `mode` | MODE | `stereo`, `pingpong`, `wide` | `stereo` | - | - | Lever position | - |
| `feedback` | FEEDBACK | 0 to 95% | 35 | 1 | 0.1 | `35%` | Linear |
| `age` | TAPE AGE | 0 to 100% | 30 | 1 | 0.1 | `30%` | Linear |
| `tone` | TONE | 0 (dark) to 100% (bright) | 50 | 1 | 0.1 | `50%` | Linear |
| `mix` | MIX | 0 (dry) to 100% (wet) | 35 | 1 | 0.1 | `35%` | Linear |
| `output` | OUT | -24 to +12 dB | 0 | 0.5 | 0.1 | `+0.0 dB` | Linear |
| `power` | POWER | on, off | on | - | - | Lamp | - |

Rules:
- For knob position `p` from 0 to 1, linear value = `min + p * (max - min)`. Time = `50 * 20^p`, so the default 350 ms sits at about `p = 0.65`.
- Values are always clamped to their range.
- dB readouts always show a sign and one decimal; zero reads `+0.0 dB`. Percentages show a decimal only when it is not zero (`35%`, `35.4%`).

## 3. Layout

The delay's design size is **1000 x 160 px**, with the origin at the top left. The sample player (section 9) sits 4 px below it, making the whole rack 1000 x 236 px. The delay is 1U-styled: a true 1U ratio would be about 92 px high at this width, which is too short for usable controls.

### Horizontal zones

| Zone | x range | Width |
|---|---|---|
| Left rack ear | 0-40 | 40 |
| Brand and POWER | 40-150 | 110 |
| IN | 150-220 | 70 |
| TIME | 220-310 | 90 |
| MODE | 310-370 | 60 |
| FEEDBACK | 370-440 | 70 |
| TAPE AGE | 440-510 | 70 |
| TONE | 510-580 | 70 |
| MIX | 580-650 | 70 |
| OUT | 650-720 | 70 |
| Meters | 720-960 | 240 |
| Right rack ear | 960-1000 | 40 |

### Within the zones
- **Knobs:** centered in their zone at y = 80. TIME is 64 px in diameter; the others are 40 px. Ticks run from 4 to 7 px outside the knob (10 px for the longer tick at 0 dB), which leaves 16 px between the tick rings of neighboring small knobs.
- **Labels:** centered at y = 28.
- **Readouts:** centered at y = 132, 18 px high.
- **Mode switch:** a vertical three-position lever on the left of its zone, with the positions STEREO, PING and WIDE stacked beside it from top to bottom. Each row is a 20 px high click target, spanning y = 50-110 in total.
- **Brand:** `AMBER ECHO` at y = 42 with `STEREO TAPE DELAY` at y = 58. The POWER toggle and its lamp sit at y = 108.
- **Meters:** each 112 x 100 px, at y = 30-130. L spans x = 724-836 and R spans x = 844-956.
- **Rack ears:** two screws each, at y = 30 and y = 130.

### Scaling
- Scale = window width / 1000, limited to 0.75-2.0. The whole rack scales as one unit and is centered on the page.
- Below 750 px wide, the rack stays at 75% and the page scrolls sideways.

## 4. Visual design

### Color tokens

| Token | Value | Use |
|---|---|---|
| `--room` | `#0D0A08` | Page background |
| `--panel-hi` | `#33271E` | Faceplate gradient, top |
| `--panel-lo` | `#1C1510` | Faceplate gradient, bottom |
| `--ear` | `#15100C` | Rack ears |
| `--ink` | `#E8DCC0` | Lettering, ticks, knob pointers |
| `--ink-dim` | `#B5A78A` | Secondary lettering |
| `--knob-hi` | `#4A3D33` | Knob highlight |
| `--knob-lo` | `#120D0A` | Knob body |
| `--steel` | `#8C857A` | Screws, switch levers |
| `--amber` | `#FFB347` | Lit lamps, center of meter glow |
| `--amber-deep` | `#C96F1A` | Edge of meter glow |
| `--amber-off` | `#4A2C12` | Unlit lamps and meter faces |
| `--meter-ink` | `#24140A` | Meter scale and needle when lit |
| `--meter-red` | `#9E2A16` | Meter scale above 0 VU |

Amber is reserved for meters and lamps. Everything else stays brown, black, cream or steel.

### Type
- Panel lettering: `"Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", sans-serif`, uppercase, weight 600, letter-spacing 0.08em.
- Sizes: brand 15 px, brand subtitle 9 px, control labels 10 px, mode positions 9 px.
- Readouts: the same family as the panel lettering, 11 px, with equal-width figures (`font-variant-numeric: tabular-nums`) and units in their normal case (`ms`, `dB`). They are printed directly on the faceplate, with no box behind them. Each readout's right edge is fixed so that its default value is centered under the knob. Longer values extend to the left, so the unit stays in place as the number changes.
- A thin `--ink-dim` underline appears under a readout when it is hovered or its knob has focus, to show that it can be edited.

### Materials and light
- A single light comes from above: highlights fall on top edges and shadows fall downward.
- **Faceplate:** vertical gradient from `--panel-hi` to `--panel-lo`, with fine horizontal brushing at no more than 4% opacity.
- **Knobs:** round dark Bakelite with a ribbed edge, a cream pointer and a soft drop shadow. Sweep is 270 degrees, from -135 to +135 (FEEDBACK stops at +121.5).
- **Knob ticks** mark real values, placed by each knob's taper:
  - TIME: 50, 100, 200, 500 and 1000 ms.
  - IN and OUT: every 6 dB from -24 to +12, with a longer tick at 0.
  - Percent knobs: every 10% from 0 to 100. FEEDBACK uses this same dial, so its ticks line up with the others and the knob stops at 95%, halfway between the last two ticks.
- **Meters:** recessed window with a dark bezel, a radial glow from `--amber` to `--amber-deep`, and a faint glass highlight across the top. The glow spills softly onto the faceplate.
- **Power off:** meter faces and lamps change to `--amber-off`, the spill disappears and the meter scale changes to `--ink-dim`. The light fades out over 400 ms.
- **Power on**, including page load: the lamps and meter faces warm up over 1.2 s, like filament bulbs.

## 5. Interaction

### Knobs

| Input | Result |
|---|---|
| Drag up or down | Raises or lowers the value; 200 px covers the full range |
| Shift + drag | Fine: 1000 px covers the full range |
| Wheel or trackpad over the knob | One step per notch, or per 100 px of accumulated scrolling; with Shift, one fine step |
| Double-click knob | Resets to default |
| Click readout | Opens the value for typing |
| Up or Right / Down or Left | One step up / down |
| Shift + arrow | One fine step |
| Page Up / Page Down | Ten steps up / down |
| Home / End | Minimum / maximum |
| Enter on a focused knob | Opens the value for typing |

- Drag distances are in screen pixels, regardless of panel scale. Dragging moves the knob position `p`, so it follows the taper, and the result is rounded to a multiple of the step (or the fine step with Shift). Wheel and keys add a step to the current value without rounding it to a multiple first, so one step up from 351 ms is 356 ms.
- Pressing or releasing Shift during a drag must not make the value jump.
- A drag uses pointer capture, so it continues outside the knob. Touch dragging must not scroll the page.
- The wheel changes the value only while the pointer is over a knob, and then does not scroll the page. Some systems turn Shift + wheel into sideways scrolling, so use whichever axis moved further.

### Typed values
- Units are optional: `350`, `350 ms` and `350ms` are equivalent.
- Enter or clicking elsewhere applies the value, rounded to the fine step and clamped. Escape cancels.
- Text that is not a number restores the previous value.

### Mode and power
- Clicking a mode row selects it. With the switch focused, arrow keys move between positions, stopping at the ends like a real lever.
- Clicking POWER, or pressing Space while it is focused, toggles it.
- With power off, all controls still move and keep their values.

### Accessibility
- Knobs use `role="slider"` with a label, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, and `aria-valuetext` including units, such as "350 milliseconds".
- The mode switch is a radio group, with "Ping-Pong" as the full name of the PING position. POWER uses `role="switch"`.
- Tab order is POWER, IN, TIME, MODE, FEEDBACK, TAPE AGE, TONE, MIX, OUT, sample keys, effect selector, PLAY, STOP. Readouts are not separate tab stops.
- Keyboard focus shows a 2 px `--ink` outline with a 2 px gap.
- The meters are hidden from assistive technology, because they only repeat what can be heard.
- When reduced motion is requested: needle time constant becomes 2 s, peak lamp hold becomes 2.5 s so it does not flash, and light fades are instant.

## 6. Meters

The needles follow the sound that is actually playing, so they rest in silence. They measure it after OUT and before the limiter.

### Needle
- 0 VU is a sine wave at -18 dBFS RMS. Like a real VU meter, the needle follows the average of the rectified signal, scaled to read RMS on a sine wave.
- The average has a 65 ms time constant, so the needle reaches 99% of a steady level in about 300 ms.
- Limit the displayed amplitude to 0-1.4125 (+3 VU), where 1.0 is 0 VU. Angle = `-45 + 90 * displayed / 1.4125` degrees from vertical.
- At rest, the needle sits just left of the -20 mark. With power off, it falls to rest at the same speed.

### Scale
Coordinates are relative to each 112 x 100 px meter. The pivot is at (56, 88), the arc radius is 56, the needle length is 58 and the numerals sit at radius 64. The scale is printed red above 0 VU.

| VU | -20 | -10 | -7 | -5 | -3 | -2 | -1 | 0 | +1 | +2 | +3 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Angle (degrees) | -38.6 | -24.9 | -16.5 | -9.2 | 0.1 | 5.6 | 11.8 | 18.7 | 26.5 | 35.2 | 45.0 |

Every mark has a tick. Numerals appear only at -20, -10, -5, -3, 0 and +3, to stay legible, and only the two end numerals carry a sign. Numerals are always `--meter-ink` when lit; red is for the arc and ticks, where it is easier to see. `VU` is printed at (56, 62), the channel letter at (12, 12) and the peak lamp at (100, 12).

### Peak lamp
Lights when a sample reaches -6 dBFS, and stays lit for 500 ms after the last such sample. It turns off immediately with power. Lit, it glows pale amber-white, so that it stands out from the amber face; unlit, it is a dark lens.

## 7. Code structure

`index.html` contains these parts, in order:

| Part | Responsibility |
|---|---|
| Styles | Color tokens, layout and materials |
| Markup | Panel shell and zones |
| `PARAMS` | The table in section 2; the only source of ranges, defaults, steps, tapers and formatting |
| `store` | `get(id)`, `set(id, value)` and `subscribe(fn)`; clamps values and notifies only on change |
| `createKnob` | Knob drawing, input handling, readout and accessibility attributes |
| `createModeSwitch`, `createPowerSwitch` | Mode and power controls |
| `createMeter` | Meter drawing; accepts a needle amplitude and a peak state |
| `createLevelMeter` | Turns sound samples into needle and peak levels |
| `delaySettings` | Turns knob values into gains, times and filter frequencies |
| `renderClips` | Generates the four clips |
| `Sound` | Web Audio: `createPlayerAudio`, `createDelayAudio`, `createMeterTap`, `createLimiter`; never touches the page |
| `createPlayerPanel` | Sample keys, PLAY and STOP |
| Startup | Builds the controls, handles scaling and runs the animation loop |

Controls communicate only through the store. The delay and the sample player each have their own.

## 8. Acceptance criteria

Last checked 2026-12-19 in Chrome 159, Firefox 162 and WebKit 27.2, the engine Safari uses. The Safari app itself was not tested. Frame rates were measured on one Mac.

### Delivery
- [x] Opening `index.html` from disk works, with no console errors and no network requests.
- [x] It works in current Chrome, Safari and Firefox.
- [x] Animation holds 60 fps on a typical laptop.

### Layout and appearance
- [x] At a 1000 px wide window the delay is 1000 x 160 px and matches the zones in section 3.
- [x] Scale is 75% at 750 px wide and 200% at 2000 px wide; narrower windows scroll sideways.
- [x] No text is clipped or overlapping at any scale, including `+12.0 dB` and `1000 ms`.
- [x] Amber appears only on the meters and lamps, including their glow.

### Controls
- [x] All parameters load with the defaults in section 2.
- [x] Every knob supports every input in section 5, and no input can push a value out of range.
- [x] Typing `2000` into TIME gives `1000 ms`; typing `abc` restores the previous value.
- [x] Pressing Shift during a drag causes no jump.
- [x] The whole panel can be operated by keyboard, with visible focus throughout.

### Meters
- [x] The needles rest when nothing is playing, move with each clip, and fall back after STOP.
- [x] Every clip moves at least one needle past -10 VU.
- [x] Turning power off lets the needles fall, dims all lamps and preserves every setting.
- [x] With reduced motion on, the needles move gently and nothing flashes.

### Sample player and audio
- [x] The player matches the delay's look, and both units scale together from 75% to 200%.
- [x] Each sample plays, loops without a click, and can be switched while playing without losing time.
- [x] ALL is the sum of the other three parts, apart from level.
- [x] The gap between one echo and the next matches TIME (TIME + 15% on the right in Wide) within 5 ms at TAPE AGE 0, in all three modes.
- [x] Each of the seven knobs and MODE measurably changes the output.
- [x] At 95% feedback and +12 dB IN and OUT, output stays below 0 dBFS and the echoes die away after STOP.
- [x] No clicks when turning knobs, switching samples, stopping or toggling power.
- [x] The needles rest in silence, and at defaults at least one needle passes -10 VU on every sample.
- [x] Everything works by keyboard and from disk, with no network requests, in Chrome, Firefox and WebKit, at 60 fps.

## 9. Sample player and audio

The player below is being replaced by the 24-sample player in `docs/sample-player/spec.md` (draft).

### Sample player unit
A second rack unit sits directly below the delay, 4 px apart. It is 1000 x 72 px, with the same ears, screws, metal, lettering and scaling. The delay's faceplate does not change.

| Element | x range | Detail |
|---|---|---|
| `SAMPLE PLAYER` | 54-150 | Brand lettering, 10 px |
| Sample keys | 150-568 | DRUMS, GUITAR, KEYS, ALL; 100 px wide, 6 px apart |
| Effect selector | 568-720 | A pointer knob with the name of each effect; see section 9 of `docs/tube-drive/spec.md` |
| PLAY | 724-836 | Aligned under the left meter, with an amber lamp that is lit while playing |
| STOP | 844-956 | Aligned under the right meter |

- Keys are 32 px high, centered at y = 36, in dark Bakelite with cream lettering, like the mechanical keys on a tape deck.
- The sample keys are interlocked: pressing one releases the others, and the selected key stays down. PLAY also stays down until STOP is pressed.

### Room for more effects
More effect panels are planned, so the player is a shared unit and not part of the delay.

- The player has its own parameters and store, separate from the delay's. It knows nothing about any particular effect.
- Each effect is self-contained: its parameters, its 1000 x 160 px panel, and an audio part with one input and one output. The player connects its clip to that input.
- The rack shows one effect at a time, and each effect is its own HTML page. The effect selector on the player switches between them.

### Player parameters

| ID | Values | Default |
|---|---|---|
| `sample` | `drums`, `guitar`, `keys`, `all` | `drums` |
| `playing` | on, off | off |

### Clips
All four are generated in code when first needed; there are no audio files. Each is a stereo loop of 2 bars at 96 BPM, exactly 5 seconds long. Parts leave gaps so that echoes can be heard.

| Clip | Sound | Position |
|---|---|---|
| Drums | Synthesized kick, snare and hi-hat | Kick and snare centered, hi-hat slightly right |
| Guitar | Plucked strings (Karplus-Strong synthesis) playing a short riff | Slightly left |
| Keys | Electric piano chords (FM synthesis) | Slightly right |
| All | The three parts above, mixed | As above |

The three parts share a key and tempo. Every clip peaks at -10 dBFS and loops without a click.

### Playback
- Audio starts only when PLAY is pressed, as browsers require.
- Changing the sample while playing switches at the same point in the loop, so it stays in time. Echoes of the old sample ring out.
- STOP ends the clip, and its echoes ring out.
- POWER off silences the output within 50 ms and clears the echoes. Playback continues silently, so turning power on brings the sound back. Since step 3 of the roadmap (2026-12-24), off passes the sound through unchanged instead: see section 9 of `docs/sample-player/spec.md`.
- The sample keys are a radio group, PLAY is a toggle button and STOP is a button. In tab order they follow OUT: sample, PLAY, STOP.

### Effect
Built from the browser's standard Web Audio nodes, with no external code.

| Control | What you hear |
|---|---|
| IN | Level into the delay, -24 to +12 dB. Higher levels push the tape warmth harder |
| TIME | Echo spacing. Changes glide over about 100 ms, bending the pitch as a real tape machine does |
| MODE | Stereo: each side echoes itself. Ping-Pong: both sides are combined and echoes alternate, left first. Wide: the right echo is 15% later |
| FEEDBACK | Echo level fed back, 0-95%. It always dies away |
| TAPE AGE | More wobble (slow wow up to 3 ms, fast flutter up to 0.3 ms), more saturation, and duller repeats (loop low-pass from 14 kHz down to 3.5 kHz) |
| TONE | Echo brightness: low-pass from 1.2 kHz (0%) to 18 kHz (100%), logarithmic |
| MIX | Dry and echo balance, equal power: dry = `cos(mix / 100 * pi / 2)`, echo = `sin(mix / 100 * pi / 2)` |
| OUT | Final level, -24 to +12 dB |

- The echo loop also has a fixed 80 Hz high-pass, which keeps repeats from turning muddy.
- Level changes are smoothed over about 20 ms and filter changes over about 90 ms, so knobs never click.
- Chrome and Safari's engine add one processing block (128 samples, 2.7 ms at 48 kHz) to each trip round the echo loop. Firefox does not. The 5 ms tolerance in section 8 covers this.
- A limiter after the meters keeps the sound below -1 dBFS at any setting.
