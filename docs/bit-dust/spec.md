# Digitizer: Specification

Status: approved on 2026-12-24, written from the step 6 interview (`docs/new-effects/notes.md`); phases 1-4 built; phase 4 (acceptance) in review. Product name: **BIT DUST**, subtitle **DIGITIZER**, selector label **BITS**.

## 1. Overview

A vintage 1U rack unit with the lo-fi sound of early samplers and game consoles: fewer bits (grainy noise), a lower sample rate (stair-steps and metallic folded-back tones), a smoothing filter, converter hiss with a gate, and controlled randomness. It is the sixth and last effect in the rack. In the signal order it comes after the drive and before the digital delay, so the delays repeat the crushed sound.

It is a separate page, `bit-dust.html`, made like the others. Section numbers match `docs/tape-delay/spec.md`, and each section lists only what differs from it.

### Goals
- Give the rack a digital, gritty colour that none of the other units has.
- Make every setting usable: from a faint early-sampler warmth to a broken game console.
- Look like it came from the same maker as the other units.

### Non-goals
A DRIVE control (Hot Bottle comes just before it), an animated window or display (only the VU meters light up), separate random behaviour per side (decided in the interview), tempo-synced glitches, plugin formats and a phone layout.

### Technical constraints
As for the other pages. The digitizer cannot be built from Web Audio's own nodes, so it runs in an **AudioWorklet** written in plain JavaScript. Its module is made from code inside the page (a `data:` URL), so the page still opens from disk and makes no network requests. A `Blob` URL was planned, but Chrome refuses one from a page opened from disk, which has no origin (found in phase 2). Its sample-by-sample code lives in the `core` script, so the tests run it in Node; the worklet is built from that same code. This processor is what a WebAssembly version would replace later (requirement R2.2 in the README).

## 2. Parameters

| ID | Label | Range | Default | Step | Fine step | Readout | Taper |
|---|---|---|---|---|---|---|---|
| `bits` | BITS | 1 to 16 bits | 12 | 0.5 | 0.1 | `12.0 bit` | Linear |
| `rate` | RATE | 500 Hz to 48 kHz | 22 000 | 1% of the value | 0.2% | `22.0 kHz`, `4.41 kHz`, `500 Hz` | Logarithmic |
| `filter` | FILTER | 0 (raw) to 100% (smooth) | 50 | 1 | 0.1 | `50%` | Linear |
| `noise` | NOISE | 0 (none) to 100% | 20 | 1 | 0.1 | `20%` | Linear |
| `random` | RANDOM | 0 to 100% | 0 | 1 | 0.1 | `0%` | Linear |
| `mix` | MIX | 0 (dry) to 100% (digitized only) | 100 | 1 | 0.1 | `100%` | Linear |
| `output` | OUT | -24 to +12 dB | 0 | 0.5 | 0.1 | `+0.0 dB` | Linear |
| `power` | POWER | on, off | on | - | - | Lamp | - |

- **BITS turns smoothly** (decided in the interview), including in-between depths such as 7.5 bits. Ticks at 1, 4, 8, 12 and 16.
- **RATE's steps are relative.** A fixed step cannot suit a range of almost 100:1, so wheel and keys change RATE by 1% of its value (0.2% with Shift), and drags and typed values round to three significant figures (22 000, 4410, 512). The readout shows one decimal from 10 kHz, two from 1 kHz, and whole hertz below. Typing accepts `8k`, `8 kHz`, `8000` or `8000 Hz`. Ticks at 500 Hz, 1, 2, 5, 10, 20 and 48 kHz. This is a small addition to the shared knob helpers (a `relative` step), used by no other knob yet.
- Spoken values: "12 bits", "22 kilohertz", "500 hertz".

## 3. Layout

The unit is 1000 x 160 px, with the sample player 4 px below.

| Zone | x range | Width |
|---|---|---|
| Left rack ear | 0-40 | 40 |
| Brand and POWER | 40-150 | 110 |
| BITS | 150-240 | 90 |
| RATE | 240-320 | 80 |
| FILTER | 320-400 | 80 |
| NOISE | 400-480 | 80 |
| RANDOM | 480-560 | 80 |
| MIX | 560-640 | 80 |
| OUT | 640-720 | 80 |
| Meters | 720-960 | 240 |
| Right rack ear | 960-1000 | 40 |

- BITS is the large knob, 64 px; the others are 40 px. There is no lever.
- Brand lettering is `BIT DUST` over `DIGITIZER`.

## 4. Visual design

The rack's colour tokens, type, knobs and light apply, and the meters are the only lit element besides the lamps.

## 5. Interaction

Section 5 of the delay's spec applies to every knob and POWER, with RATE's relative steps from section 2.

- Tab order is POWER, BITS, RATE, FILTER, NOISE, RANDOM, MIX, OUT, sample keys, effect selector, PLAY, STOP, CLEAR.
- The selector name is `BITS`, and it is also its spoken name ("Bits"), so the printed label is part of what screen readers say.

## 6. Meters

The same two meters as the other units. They measure every copy of the digitizer, after OUT, as described in section 6 of `docs/sample-player/spec.md`.

## 7. Code structure

| Part | Responsibility |
|---|---|
| `EFFECT_PARAMS.bits` | The table in section 2, in every page |
| Relative steps | `quantize`, `stepBy`, `format` and `parse` gain RATE's relative step and kHz readout, shared by every page |
| `bitDustSettings` | Turns the controls into the processor's numbers |
| `createDigitizer` | The sample-by-sample digitizer, self-contained so that it runs both in Node and in the worklet |
| `createBitDustAudio` | The effect: one input, one output and `close()`, in every page |

The selector's BITS position becomes a built effect: `page: 'bit-dust.html'`, `sound: Sound.createBitDustAudio`, `linear: false`, and its name changes from "Digitizer" to "Bits". Every page then carries the digitizer's settings and sound code, and its lamp. With it, every position on the selector is built.

## 8. Acceptance criteria

Checked on 2026-12-24 in Chrome, with live sound, offline renders through the real worklet, and the digitizer run sample by sample in Node; touch was tested with simulated touch events. Measured: at 16 bits and 48 kHz the error is -101 dB; each bit removed adds 5-7 dB of error; FILTER at 100% lowers a folded 3 kHz tone by 34 dB; hiss is -30 dBFS at NOISE 100% and below -90 dBFS 300 ms after silence; glitches about 0.1 a second at RANDOM 50% and 2 a second at 100%; no isolated jumps in 15 s of live sound at 100%; the worklet matches the tested code to -152 dB, and seeded at RANDOM 100% plays exactly the same glitches (-341 dB); about 0.5% of a core per copy, and the worst case with six effects 16.0% (18.4% at the heaviest settings); 60 fps while dragging with five routes.

### Look and controls
- [x] The unit matches section 3 at 1000 px wide, with nothing clipped from 75% to 200%.
- [x] Every control works by mouse, touch, wheel and keyboard; RATE steps by 1% and reads correctly across its range.
- [x] Amber appears only on the meters and lamps.

### Sound
- [x] At 16 bits, 48 kHz, NOISE 0 and RANDOM 0, the sound passes unchanged (within -90 dB).
- [x] BITS: the error grows by about 6 dB for each bit removed, smoothly between whole bits.
- [x] RATE: a tone above half the rate folds back to the expected frequency with FILTER at 0%; FILTER at 100% lowers the folded tones by at least 24 dB.
- [x] NOISE: hiss at the set level while sound plays, and faded below -90 dB within 300 ms of silence.
- [x] RANDOM 0% changes nothing; up to about 33% only the rate wanders; above that, glitches come more often, and at 100% about two a second. Left and right always glitch together.
- [x] No clicks when any control or POWER changes, or from any glitch, with live sound.
- [x] One copy per sample (at most five), and five routes with all six effects on stay within 25% of a core.

### Delivery
- [x] The digitizer's page opens from the selector on every page, and its lamp, routes and settings work everywhere.
- [x] Every page passes its earlier checks, from disk, with no console errors or network requests, at 60 fps in Chrome.
- [ ] Later: the same in Firefox and Safari.

## 9. Audio

The sample player, routing and effects together are as in `docs/sample-player/spec.md`.

### Sound

Signal path: input, then the processor (noise, sample-and-hold at RATE, bits, filter, random), then MIX with the dry sound, then OUT, meters, limiter.

| Control | What you hear |
|---|---|
| BITS | Each sample is rounded to `2^bits` levels across the full scale. Fewer bits add grainy noise that follows the music; at 1-3 bits it becomes a buzzy square-like tone |
| RATE | The sound is held at RATE samples a second, with no smoothing between them. Tones above half the rate fold back as metallic, inharmonic tones |
| FILTER | Blends the raw sound with a filtered one, at both ends of the hold: before it, a 48 dB-per-octave low-pass keeps what is above half the rate from folding back; after it, a 24 dB-per-octave low-pass smooths the steps. Both are at 45% of RATE, at most 20 kHz, and fade out as RATE nears the sample rate. 0% raw, 100% smooth. (Changed in phase 2: a filter only after the hold cannot remove folded tones, which land below it.) |
| NOISE | Converter hiss added before rounding, from -66 dBFS at 1% to -30 dBFS at 100% (off at 0%). A gate follows the input and fades the hiss out within 300 ms of silence, and back in within 5 ms |
| RANDOM | Up to 33%: the rate wanders slowly, by up to a third of an octave. Above 33%, short glitches are added, more often as it rises, up to about two a second at 100%: dropouts (20-80 ms of silence), stutters (a 30-120 ms piece repeated two to four times), flickering bits (up to four bits fewer for 50-200 ms) and noise bursts. Every glitch starts and ends with a 2 ms fade |
| MIX | Dry and digitized, with the same equal-power blend as the other units. At the default of 100% only the digitized sound is heard |
| OUT | Final level |
| POWER | Off passes the sound through unchanged, as on every effect |

- **One processor for both sides:** the left and right samples pass through one worklet, so random glitches hit both together (decided in the interview).
- **Distorts, so one copy per sample** (section 9 of `docs/sample-player/spec.md`): at most five copies.
- **Loading:** the worklet module is added once to each audio context, when sound first starts. It takes a few milliseconds; until it is ready, a copy passes the dry sound, then fades the digitized sound in.
- **Settings reach the processor** as AudioParams where they change smoothly (bits, rate, filter, noise, random, so there are no clicks) and are read every block inside the worklet.
- **Randomness is seeded,** so the tests can render a known sequence of glitches. The tests may also limit the kinds of glitch (`kinds`), to check each alone, and pass a seed to `createBitDustAudio`; the page does neither.
- **RANDOM in detail (phase 3):** the wandering rate picks a new target every 0.5-1.5 s and glides to it (0.3 s). Glitches come at 2 x g² a second, where g runs from 0 at 33% to 1 at 100%, so they start rare. A noise burst is hiss at about -24 dBFS that ignores the gate. A stutter repeats a piece of the live sound, which is recorded all the time (the last 0.6 s), so a stutter never repeats across an earlier one; it crossfades with the live sound over 2 ms at each end, and each repeat fades at its own ends.
