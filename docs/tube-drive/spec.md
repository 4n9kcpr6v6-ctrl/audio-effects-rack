# Stereo Tube Drive: Specification

Status: built and accepted; Firefox and Safari still to be checked. Working product name: **HOT BOTTLE** ("bottle" is old slang for a tube).

## 1. Overview

A vintage 1U rack unit that adds tube distortion, from gentle warmth to fuzz. It is the second effect in the rack and a proof of concept, like the tape delay.

It is a separate page, `tube-drive.html`, complete in itself. It reuses the delay's look, knobs, meters, sample player and clips. Section numbers match `docs/tape-delay/spec.md`, and each section lists only what differs from it.

### Goals
- Look like it came from the same maker as the delay, but be recognizable at a glance.
- ~~Make the drive visible: two small tubes glow harder as each side is pushed.~~ Removed on 2026-12-24 at the user's request: the tube window is gone, and the meters show the drive.
- Change the character of the sound more than its loudness as DRIVE is turned.

### Non-goals
Modeling a specific amplifier, speaker cabinets, chaining effects, saved settings, plugin formats, presets, MIDI and a phone layout. Kept settings and presets were added later for every page: see `docs/presets/`.

### Technical constraints
As for the delay: one file with inline CSS, JavaScript and SVG; no dependencies or network requests; works when opened from disk in current desktop Chrome, Safari and Firefox.

## 2. Parameters

| ID | Label | Range | Default | Step | Fine step | Readout | Taper |
|---|---|---|---|---|---|---|---|
| `drive` | DRIVE | 0 to 100% | 40 | 1 | 0.1 | `40%` | Linear |
| `voice` | VOICE | `warm`, `crunch`, `fuzz` | `warm` | - | - | Lever position | - |
| `bias` | BIAS | 0 to 100% | 25 | 1 | 0.1 | `25%` | Linear |
| `lowcut` | LOW CUT | 20 to 500 Hz | 80 | 5 | 1 | `80 Hz` | Logarithmic |
| `tone` | TONE | 0 (dark) to 100% (bright) | 60 | 1 | 0.1 | `60%` | Linear |
| `mix` | MIX | 0 (clean) to 100% (driven) | 100 | 1 | 0.1 | `100%` | Linear |
| `output` | OUT | -24 to +12 dB | 0 | 0.5 | 0.1 | `+0.0 dB` | Linear |
| `power` | POWER | on, off | on | - | - | Lamp | - |

For knob position `p` from 0 to 1, low cut = `20 * 25^p`. There is no IN knob, because DRIVE does that job.

## 3. Layout

The unit is 1000 x 160 px, with the sample player 4 px below, as on the delay.

| Zone | x range | Width |
|---|---|---|
| Left rack ear | 0-40 | 40 |
| Brand and POWER | 40-150 | 110 |
| DRIVE | 150-240 | 90 |
| VOICE | 240-300 | 60 |
| BIAS | 300-384 | 84 |
| LOW CUT | 384-468 | 84 |
| TONE | 468-552 | 84 |
| MIX | 552-636 | 84 |
| OUT | 636-720 | 84 |
| Meters | 720-960 | 240 |
| Right rack ear | 960-1000 | 40 |

- DRIVE is the large knob, 64 px. The others are 40 px.
- VOICE is the same three-position lever as MODE, with the rows WARM, CRUNCH and FUZZ.
- Brand lettering is `HOT BOTTLE` over `STEREO TUBE DRIVE`.
- The controls span x = 150-720, like the delay's. The tube window that stood at 650-720 was removed on 2026-12-24 at the user's request and its space shared among the small knobs, whose zones grew from 70 to 84 px.
- LOW CUT ticks mark 20, 50, 100, 200 and 500 Hz.

## 4. Visual design

The delay's color tokens, type, knobs and light apply. The faceplate is the same brown metal and brushing, with no second color or extra trim; the meters are the lit element, as on the delay.

The tube window and its glow were removed on 2026-12-24 at the user's request. They showed two glass tubes whose filaments brightened as each side was driven.

## 5. Interaction

Section 5 of the delay's spec applies in full: the same dragging, wheel, keys, typed values and accessibility. The differences are:

- VOICE works like MODE. Its positions are announced as "Warm", "Crunch" and "Fuzz".
- LOW CUT is announced in hertz, such as "80 hertz", and accepts `80`, `80 Hz` or `80hz`.
- Tab order is POWER, DRIVE, VOICE, BIAS, LOW CUT, TONE, MIX, OUT, sample keys, ECHO, DRIVE (the effect selector), PLAY, STOP.

## 6. Meters

The same two meters as the delay, with the same scale, movement and peak lamps. They measure the sound after OUT and before the limiter, so they rest in silence.

## 7. Code structure

`tube-drive.html` follows the delay's structure: a `core` script with no page or audio access, an `audio` script, and a `ui` script. Shared parts are copied from `index.html` and kept identical. The new parts are:

| Part | Responsibility |
|---|---|
| `PARAMS` | The table in section 2 |
| `driveSettings` | Turns knob values into gains and filter frequencies |
| `VOICES`, `shapeSample` | How hard each voice is pushed, its bias range and its distortion curve |
| `voiceLoudness` | Estimates how much louder a voice gets, so the level can be corrected |
| `createDriveAudio` | The effect: one input and one output |
| `createEffectSelector` | The selector knob; shared by both pages |

## 8. Acceptance criteria

Last checked 2026-12-19 in Chrome 159. Touch was not tested on a touchscreen; the knobs use the same code as the delay's.

### Look and controls
- [x] The unit matches section 3 at 1000 px wide, with nothing clipped from 75% to 200%.
- [x] Every knob supports every input the delay's knobs do, by mouse, touch and keyboard.
- [x] Amber appears only on the meters and lamps. (Before 2026-12-24 also on the tubes, since removed.)

### Sound
- [x] Each knob and VOICE measurably changes the output.
- [x] Turning DRIVE up adds harmonics in every voice. From 0 to 100%, loudness stays within 3 dB on every clip, with the other controls at their defaults.
- [x] At BIAS 0 the added harmonics are odd; raising BIAS adds even ones.
- [x] MIX at 0 gives the clean sound, and at 50% there is no hollow, comb-filtered tone.
- [x] Output stays below 0 dBFS at any setting, with no clicks when controls or power change.

### Delivery
- [x] The selector knob and its names switch pages from disk, by mouse and keyboard, and the delay passes all its earlier checks.
- [x] No console errors or network requests, at 60 fps, in Chrome.
- [ ] Later: the same in Firefox and Safari.

## 9. Audio and switching

The sample player, its clips and its playback rules are the same as in section 9 of the delay's spec.

### Sound

Signal path: low cut, drive and voice, removal of any constant offset, tone, mix with the clean signal, OUT, meters, limiter. Built from standard Web Audio nodes.

| Control | What you hear |
|---|---|
| DRIVE | 0 to 36 dB of gain into the tubes. Loudness is evened out, so it mainly changes the character |
| VOICE | Warm: soft, rounded saturation. Crunch: two stages, tighter and grittier. Fuzz: hard clipping with a thick, buzzy sustain |
| BIAS | 0% treats both halves of the wave alike. Higher settings are lopsided and richer, starting to sputter near 100% |
| LOW CUT | Removes lows before the tubes. Higher settings keep the distortion tight instead of muddy |
| TONE | Brightness after the tubes: low-pass from 1.2 kHz to 18 kHz, logarithmic |
| MIX | Blends clean and driven sound in a straight line, since the two are alike and add directly |
| OUT | Final level |
| POWER | Off silences the output within 50 ms, as on the delay. To compare with the clean sound, set MIX to 0. Since step 3 of the roadmap (2026-12-24), off passes the sound through unchanged instead: see section 9 of `docs/sample-player/spec.md`. |

- Distortion runs at 4x oversampling, which limits harsh digital overtones. Oversampling can delay the sound slightly, so the clean path gets the same delay; otherwise MIX would sound hollow.
- Knob changes follow the delay's smoothing rules and never click.
- The limiter keeps the sound below -1 dBFS at any setting.

### Switching effects

A selector knob sits in the player's open space (x = 568-720), the same on every page. It is a small "chicken-head" pointer knob, so it is not mistaken for a value knob. Its names sit around it (ECHO at 70 degrees left, DRIVE at the top, SPRING at 70 degrees right), and the pointer aims at the current effect.

- Clicking the knob turns it towards the cursor: the left side selects ECHO, the top DRIVE and the right side SPRING. Below the center, left is ECHO and right is SPRING. Clicking a name does the same.
- Clicking where the knob already points does nothing.
- The knob turns for about 130 ms, then the other page opens. With reduced motion requested, it moves at once.
- Each effect is its own page (`index.html`, `tube-drive.html`, `spring-reverb.html`), so switching stops the sound and returns settings to their defaults.
- The names are ordinary links, so they work by keyboard and from disk. The knob itself is for the mouse and touch only.
- In tab order the names sit between the sample keys and PLAY.
- This is the only visible change to the delay page. More effects can be added around the knob.
