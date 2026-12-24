# Stereo Graphic Equalizer: Specification

Status: approved on 2026-12-24, written from the step 4 interview (`docs/new-effects/notes.md`); complete (step 4 of `docs/roadmap.md`); Firefox and Safari still to be checked. Product name: **SLIDE RULE**, subtitle **GRAPHIC EQUALIZER**, selector label **EQ**.

## 1. Overview

A vintage 1U rack unit with a row of 15 sliders, each boosting or cutting one fixed band of frequencies. It is the fourth effect in the rack and the first in the signal order, before the drive.

It is a separate page, `graphic-eq.html`, made like the others. Section numbers match `docs/tape-delay/spec.md`, and each section lists only what differs from it.

### Goals
- Shape the tone of any sample, from small corrections to bold telephone or radio sounds.
- Introduce the slider, a new control type, and make it feel as solid as the knobs.
- Look like it came from the same maker as the other units.

### Non-goals
A parametric EQ (adjustable frequencies or widths), a spectrum display, per-sample settings, saving curves outside presets, plugin formats, MIDI and a phone layout.

### Technical constraints
As for the other pages. The EQ is built from Web Audio's own filters, so it is light enough to run with every other effect.

## 2. Parameters

| ID | Label | Range | Default | Step | Fine step | Readout | Taper |
|---|---|---|---|---|---|---|---|
| `b25` ... `b16k` | 25 ... 16K | -12 to +12 | 0 | see below | see below | `1.6 kHz  +3.5 dB` | Linear |
| `range` | RANGE | `12`, `6` (dB) | `12` | - | - | Lever position | - |
| `output` | OUT | -24 to +12 dB | 0 | 0.5 | 0.1 | `+0.0 dB` | Linear |
| `power` | POWER | on, off | on | - | - | Lamp | - |

The 15 bands, two-thirds of an octave apart: 25, 40, 63, 100, 160, 250, 400, 630 Hz, 1, 1.6, 2.5, 4, 6.3, 10, 16 kHz. IDs are `b25`, `b40`, `b63`, `b100`, `b160`, `b250`, `b400`, `b630`, `b1k`, `b1k6`, `b2k5`, `b4k`, `b6k3`, `b10k`, `b16k`.

- Each band stores its **slider position**, written as its boost at ±12 dB. The band's actual boost is that value times `range / 12`. So switching RANGE leaves every slider where it is, and the curve keeps its shape at half or double the strength.
- Steps are in actual decibels at either range: 0.5 dB, and 0.1 dB fine. Readouts show one decimal at ±12 and two at ±6 when needed, such as `+1.25 dB`.
- Typed values are actual decibels, clamped to the current range.

## 3. Layout

The unit is 1000 x 160 px, with the sample player 4 px below.

| Zone | x range | Width |
|---|---|---|
| Left rack ear | 0-40 | 40 |
| Brand, readout and POWER | 40-150 | 110 |
| 15 sliders | 150-600 | 30 each |
| RANGE | 600-660 | 60 |
| OUT | 660-720 | 60 |
| Meters | 720-960 | 240 |
| Right rack ear | 960-1000 | 40 |

- **Sliders:** band `k` (0-14) is centred at x = 165 + 30k. Each has a thin dark slot from y = 28 to y = 128. The cap's centre travels from y = 34 (top of the range) to y = 122 (bottom), with 0 at y = 78.
- **Cap:** 20 x 10 px, black Bakelite like the knobs, with a cream line across its middle. Each slider's click area is its whole 30 x 106 px column.
- **Scale:** fine hairline ticks in the gaps between slots, at full boost, half boost, 0, half cut and full cut. The 0 tick is longer. No printed numbers: the readout and RANGE give the values.
- **Frequency labels:** centred under each slot at y = 142, 8 px, as `25`, `40` ... `630`, `1K`, `1.6K` ... `16K`.
- **Brand:** `SLIDE RULE` at y = 42 with `GRAPHIC EQUALIZER` at y = 58, as on the other units.
- **Readout:** in the left column, centred at y = 82, in the readout style. While a slider is dragged or focused it shows that band, such as `1.6 kHz  +3.5 dB`; otherwise it is empty.
- **POWER** at y = 108, as on the other units.
- **RANGE:** the label at y = 28, and a two-position lever like MODE, with `±12` above `±6`.
- **OUT:** a 40 px knob centred in its zone at y = 80, label at y = 28, readout at y = 132.

## 4. Visual design

The rack's colour tokens, type and light apply, and the meters are the lit element. The sliders add nothing lit:

- Slots are recessed: a dark groove, darker at the top edge, with a faint highlight below it.
- Caps cast a small shadow downward, as the knobs do, and move by `transform` only.
- With power off the sliders look the same and still move, like the knobs.

## 5. Interaction

Section 5 of the delay's spec applies to OUT, RANGE and POWER. The sliders work as follows.

### Sliders

| Input | Result |
|---|---|
| Drag up or down | The cap follows the pointer along its slot: the slot's length on screen covers the full range |
| Shift + drag | Fine: one fifth of the speed |
| Wheel or trackpad over a slider | One step per notch, or per 100 px of accumulated scrolling; with Shift, one fine step |
| Double-click | Returns to 0 |
| Click the readout | Opens the value for typing |
| Up / Down | One step up / down |
| Shift + Up / Down | One fine step |
| Page Up / Page Down | Ten steps up / down |
| Home / End | Full boost / full cut |
| Left / Right | The next band down or up. The 15 sliders are one tab stop, like the sample keys |
| Enter on a focused slider | Opens the value for typing |

- Pressing a slider anywhere in its column starts a drag from where the cap is; the cap does not jump to the pointer. As with the knobs, the first 3 px are ignored, the pointer is captured, and distance is added per movement, so Shift never makes it jump.
- **Centre detent:** while dragging, the cap sticks at 0 for 4 px of pointer travel before moving on, like a notch. Wheel and keys pass through 0 normally.
- Typed values accept `3.5`, `+3.5 dB`, `-4` or `−4 dB`. Enter or clicking elsewhere applies, Escape cancels, and text that is not a number restores the previous value.

### Accessibility
- The slider group has `role="group"` named "Bands". Each slider has `role="slider"`, `aria-orientation="vertical"`, a label such as "1.6 kilohertz", and `aria-valuetext` such as "plus 3.5 decibels".
- Tab order is POWER, the bands, RANGE, OUT, sample keys, effect selector, PLAY, STOP, CLEAR.
- RANGE is a radio group whose positions are announced as "12 decibels" and "6 decibels".

## 6. Meters

The same two meters as the other units. They measure every copy of the EQ, after OUT, as described in section 6 of `docs/sample-player/spec.md`.

## 7. Code structure

| Part | Responsibility |
|---|---|
| `EFFECT_PARAMS.eq` | The table in section 2, in every page |
| `EQ_BANDS` | The 15 bands: ID, frequency and label |
| `eqSettings` | Turns slider positions, RANGE and OUT into each band's gain and width, and the output gain |
| `createEqAudio` | The effect: one input, one output and `close()`, in every page |
| `createSlider` | The slider control, shared by every page like the other components |
| `createSliderBank` | The 15 sliders as one tab stop, and the shared readout |

The selector's EQ position becomes a built effect: `page: 'graphic-eq.html'`, `sound: Sound.createEqAudio`, `linear: true`. Every page then carries the EQ's settings and sound code, and the EQ's lamp appears on every page.

## 8. Acceptance criteria

Checked on 2026-12-24 in Chrome. Touch was tested with simulated touch events, not on a touchscreen.

### Look and controls
- [x] The unit matches section 3 at 1000 px wide, with nothing clipped from 75% to 200%.
- [x] Every slider works by mouse, touch and keyboard, including the detent, double-click and typing.
- [x] Amber appears only on the meters and lamps.

### Sound
- [x] With every slider at 0, the sound passes unchanged.
- [x] Each band at full boost raises its own frequency by 12 dB (6 dB at ±6), within 0.5 dB, and its neighbours' frequencies by less.
- [x] Small moves are broad and gentle; large ones are narrower, as on vintage graphic EQs.
- [x] Switching RANGE halves or doubles every band without moving a slider.
- [x] No clicks when sliders, RANGE, OUT or POWER change, with live sound.
- [x] The EQ shares copies like the echo and spring, and five routes with all four effects on stay within 20% of a core.

### Delivery
- [x] The EQ's page opens from the selector on every page, and its lamp, routes and settings work everywhere.
- [x] Every page passes its earlier checks, from disk, with no console errors or network requests, at 60 fps in Chrome.
- [ ] Later: the same in Firefox and Safari.

## 9. Audio

The sample player, routing and effects together are as in `docs/sample-player/spec.md`.

### Sound

Signal path: 15 peaking filters in series, one per band, then OUT, meters, limiter.

| Control | What you hear |
|---|---|
| Each band | Boosts or cuts the band's frequency, up to the range |
| RANGE | ±12 dB for bold changes, ±6 dB for fine work |
| OUT | Final level, to make up for boosts or cuts |
| POWER | Off passes the sound through unchanged, as on every effect |

- **Proportional width:** each band's width depends on how far it is moved, as on vintage graphic EQs. Near 0 a band is about two octaves wide (Q about 0.7); at a full 12 dB it narrows to two-thirds of an octave (Q about 2.1), following `Q = 0.7 * 3^(|boost| / 12)`. Measured: a +2 dB move is 1.6 octaves wide at half height, a +12 dB one 0.7 octaves.
- **Neighbours add up**, as on vintage graphic EQs: with every band at +6 dB, the curve reaches 10.5-13.8 dB between 100 Hz and 8 kHz. Narrower bands would stack less but make small moves sharper. In the phase 2 review (2026-12-24) the user kept these widths.
- Gains and widths glide with the rack's smoothing rules, so moving a slider never clicks.
- The EQ is linear: it only scales and adds the sound. So samples share one copy whenever the rest of their route matches (section 9 of `docs/sample-player/spec.md`); as the first effect, it needs one copy for each different route after it.
- Boosts can raise the level a lot. The limiter keeps the sound below -1 dBFS, and OUT brings it back down.
