# Stereo Digital Delay: Specification

Status: approved on 2026-12-24, written from the step 5 interview (`docs/new-effects/notes.md`); complete (step 5 of `docs/roadmap.md`); Firefox and Safari still to be checked. Product name: **QUARTZ LINE**, subtitle **DIGITAL DELAY**, selector label **DELAY**.

## 1. Overview

A vintage 1U rack unit modelled on an early-1980s digital delay: crisp, exact repeats, set in note lengths that fit the 96 BPM samples. It is the fifth effect in the rack, and in the signal order it comes after the drive and before Amber Echo, so the tape warms and wears its clean repeats.

It is a separate page, `digital-delay.html`, made like the others. Section numbers match `docs/tape-delay/spec.md`, and each section lists only what differs from it.

### Goals
- Give the rack a clean, rhythmic delay, in clear contrast with the tape of Amber Echo.
- Set times in notes, not milliseconds, so the repeats always fall in time with the samples.
- Look like it came from the same maker as the other units.

### Non-goals
Tempo sync to anything but the samples' fixed 96 BPM (tempo sync stays out of scope), a HOLD or freeze switch (decided in the interview), modulation, a time display, plugin formats and a phone layout.

### Technical constraints
As for the other pages. The delay is built from Web Audio's own delay, filter and gain nodes, so it is light and linear.

## 2. Parameters

| ID | Label | Range | Default | Step | Fine step | Readout | Taper |
|---|---|---|---|---|---|---|---|
| `time` | TIME | `1/32`, `1/16`, `1/8`, `1/4`, `1/2`, `1 bar` | `1/8` | one note | - | `1/8.  469 ms` | Six click positions |
| `feel` | FEEL | `straight`, `dotted`, `triplet` | `dotted` | - | - | Lever position | - |
| `feedback` | FEEDBACK | 0 to 95% | 35 | 1 | 0.1 | `35%` | Linear |
| `tone` | TONE | 0 (dark) to 100% (crisp) | 100 | 1 | 0.1 | `100%` | Linear |
| `stereo` | STEREO | 0 (centred) to 100% (ping-pong) | 50 | 1 | 0.1 | `50%` | Linear |
| `mix` | MIX | 0 (dry) to 100% (repeats only) | 30 | 1 | 0.1 | `30%` | Linear |
| `output` | OUT | -24 to +12 dB | 0 | 0.5 | 0.1 | `+0.0 dB` | Linear |
| `power` | POWER | on, off | on | - | - | Lamp | - |

- **Times at 96 BPM:** a 1/4 note is 625 ms. Straight values run from 78 ms (1/32) to 2500 ms (1 bar). DOTTED multiplies by 1.5 and TRIPLET by 2/3, so the full range is 52 ms (triplet 1/32) to 3750 ms (dotted bar).
- **TIME's readout** shows the note, with a dot when dotted and a `3` when triplet, then the milliseconds rounded to the nearest whole number: `1/8.  469 ms`, `1/4 3  417 ms`, `1 bar  2500 ms`.
- FEEDBACK uses the same 0-100% dial as Amber Echo's and stops at 95%.

## 3. Layout

The unit is 1000 x 160 px, with the sample player 4 px below.

| Zone | x range | Width |
|---|---|---|
| Left rack ear | 0-40 | 40 |
| Brand and POWER | 40-150 | 110 |
| TIME | 150-240 | 90 |
| FEEL | 240-300 | 60 |
| FEEDBACK | 300-384 | 84 |
| TONE | 384-468 | 84 |
| STEREO | 468-552 | 84 |
| MIX | 552-636 | 84 |
| OUT | 636-720 | 84 |
| Meters | 720-960 | 240 |
| Right rack ear | 960-1000 | 40 |

- TIME is the large knob, 64 px; the others are 40 px.
- TIME has a tick at each of its six positions, spread evenly over the 270° sweep (-135°, -81°, -27°, 27°, 81°, 135°). Its readout is wider than the others' and stays centred under the knob, extending to the left like every readout.
- FEEL is the three-position lever, with the rows STRAIGHT, DOTTED and TRIPLET.
- Brand lettering is `QUARTZ LINE` over `DIGITAL DELAY`.

## 4. Visual design

The rack's colour tokens, type, knobs and light apply, and the meters are the only lit element besides the lamps. No time display: on 2026-12-24 the user decided every effect shows only its VU meters.

## 5. Interaction

Section 5 of the delay's spec applies to every knob, the lever and POWER. TIME differs because it clicks between positions:

| Input | Result on TIME |
|---|---|
| Drag up or down | Moves one position for every 40 px (200 px covers all six); the knob snaps to the nearest position, so from rest the first change comes after 20 px |
| Shift + drag | Moves one position for every 200 px (the first after 100 px) |
| Wheel, or Up / Down / Left / Right | One position |
| Page Up / Page Down, Home / End | The longest or shortest note |
| Double-click | Back to 1/8 |
| Typing | Accepts `1/32` ... `1/2`, `1`, `1 bar` or `bar`; anything else restores the previous value |

- FEEL's positions are announced as "Straight", "Dotted" and "Triplet".
- TIME is announced with its note and time, such as "dotted eighth, 469 milliseconds".
- Tab order is POWER, TIME, FEEL, FEEDBACK, TONE, STEREO, MIX, OUT, sample keys, effect selector, PLAY, STOP, CLEAR.
- The selector name is `DELAY`, and it is also its spoken name, so the printed label is part of what screen readers say (as for EQ).

## 6. Meters

The same two meters as the other units. They measure every copy of the delay, after OUT, as described in section 6 of `docs/sample-player/spec.md`.

## 7. Code structure

| Part | Responsibility |
|---|---|
| `EFFECT_PARAMS.delay` | The table in section 2, in every page |
| `NOTE_LENGTHS`, `delaySeconds` | The six notes in beats, and a note and feel to seconds at 96 BPM |
| `digitalDelaySettings` | Turns the controls into the delay time, gains and filter frequency |
| `createDigitalDelayAudio` | The effect: one input, one output and `close()`, in every page |
| Stepped knob | `createKnob` gains a mode for a parameter with fixed positions, shared by every page |

The selector's DELAY position becomes a built effect: `page: 'digital-delay.html'`, `sound: Sound.createDigitalDelayAudio`, `linear: true`, and its name changes from "Digital delay" to "Delay". Every page then carries the delay's settings and sound code, and its lamp.

## 8. Acceptance criteria

Checked on 2026-12-24 in Chrome, with live sound and offline renders; touch was tested with simulated touch events. Measured: every repeat of all 18 times within one sample; at 95% each repeat carries 0.9025 of the last one's energy at every STEREO setting; worst case with five effects 13.3% of a core (15.4% at the longest delay and DECAY); 60 fps while dragging with five routes.

### Look and controls
- [x] The unit matches section 3 at 1000 px wide, with nothing clipped from 75% to 200%.
- [x] TIME clicks between its six positions by mouse, touch, wheel and keyboard, and its readout shows note and milliseconds for all 18 combinations of TIME and FEEL.
- [x] Every other control works as on the other units. Amber appears only on the meters and lamps.

### Sound
- [x] Every repeat arrives exactly on time: within one sample of the time in section 2, for all 18 combinations.
- [x] Each repeat is FEEDBACK times the one before; at 95% the trail lasts but never grows.
- [x] TONE at 100% leaves the repeats unfiltered; lower settings darken each repeat more than the last.
- [x] STEREO at 0% sends the same repeats to both sides; at 100% they alternate left and right.
- [x] Changing TIME or FEEL while playing crossfades to the new spacing with no click and no change of pitch.
- [x] No clicks when any control or POWER changes, with live sound.
- [x] The delay shares copies like the other linear effects, and five routes with all five effects on stay within 20% of a core.

### Delivery
- [x] The delay's page opens from the selector on every page, and its lamp, routes and settings work everywhere.
- [x] Every page passes its earlier checks, from disk, with no console errors or network requests, at 60 fps in Chrome.
- [ ] Later: the same in Firefox and Safari.

## 9. Audio

The sample player, routing and effects together are as in `docs/sample-player/spec.md`.

### Sound

Signal path: the input splits into the dry sound and the delay. The delay's repeats pass through TONE and back through FEEDBACK, and STEREO decides where each repeat sits. Then MIX blends dry and repeats, then OUT, meters, limiter.

| Control | What you hear |
|---|---|
| TIME and FEEL | The spacing of the repeats, always in time with the samples |
| FEEDBACK | How many repeats: each is this much of the one before |
| TONE | A high cut inside the feedback loop, from 1.5 kHz at 0% to no filtering at all at 100%, logarithmic. Each repeat is darker than the last |
| STEREO | 0%: repeats in the centre. 100%: ping-pong, the first repeat on the left, the next on the right, and so on. 50%: halfway, each repeat leaning to its side |
| MIX | Dry and repeats, with the same equal-power blend as Amber Echo's MIX |
| OUT | Final level |
| POWER | Off passes the sound through unchanged, as on every effect |

- **Changing the time:** two read-outs follow the same recorded sound. When TIME or FEEL changes, the idle one is set to the new time and the output crossfades to it over about 40 ms. The repeats carry on at the new spacing with no pitch bend, in contrast with Amber Echo's tape glide.
- **On time in a loop:** Chrome adds one processing block (128 samples, 2.7 ms at 48 kHz) to any sound that feeds back into itself, so later repeats came late. The delay lines are one block shorter than the note, and the input waits one block before entering the loop, so every repeat lands within a sample of its time. Check this when Firefox and Safari are tested: if they add no block, the compensation must follow the browser.
- **Exact and clean:** no saturation, wobble or noise. It is linear, so samples share a copy whenever the rest of their route matches (section 9 of `docs/sample-player/spec.md`): at most four copies, one for each route through Amber Echo and the spring after it.
- Other changes glide with the rack's smoothing rules, and never click.
