# Stereo Spring Reverb: Specification

Status: approved; all phases complete. Working product name: **LONG COIL**.

## 1. Overview

A vintage 1U rack unit that adds the splashy, metallic reverb of old guitar amps, where sound travels down real springs in a metal tank. It is the third effect in the rack and a proof of concept, like the others.

It is a separate page, `spring-reverb.html`, complete in itself. It reuses the delay's look, knobs, meters, sample player and clips. Section numbers match `docs/tape-delay/spec.md`, and each section lists only what differs from it.

### Goals
- Sound like springs, not a hall: a "boing" on sharp sounds and a fluttering tail.
- Show the springs moving, and still moving after the sound stops.
- Look like it came from the same maker as the other two, but be recognizable at a glance.

### Non-goals
Modeling a specific amplifier or tank, other kinds of reverb, kicking the tank, chaining effects, saved settings, plugin formats, presets, MIDI and a phone layout. Kept settings and presets were added later for every page: see `docs/presets/`.

### Technical constraints
As for the delay: one file with inline CSS, JavaScript and SVG; no dependencies, audio files or network requests; works when opened from disk. Build and test in Chrome first; Firefox and Safari come later.

## 2. Parameters

| ID | Label | Range | Default | Step | Fine step | Readout | Taper |
|---|---|---|---|---|---|---|---|
| `dwell` | DWELL | 0 to 100% | 50 | 1 | 0.1 | `50%` | Linear |
| `decay` | DECAY | 0.5 to 5.0 s | 2.0 | 0.1 | 0.1 | `2.0 s` | Logarithmic |
| `tank` | TANK | `short`, `medium`, `long` | `medium` | - | - | Lever position | - |
| `drip` | DRIP | 0 to 100% | 50 | 1 | 0.1 | `50%` | Linear |
| `tone` | TONE | 0 (dark) to 100% (bright) | 50 | 1 | 0.1 | `50%` | Linear |
| `mix` | MIX | 0 (dry) to 100% (wet) | 35 | 1 | 0.1 | `35%` | Linear |
| `output` | OUT | -24 to +12 dB | 0 | 0.5 | 0.1 | `+0.0 dB` | Linear |
| `power` | POWER | on, off | on | - | - | Lamp | - |

For knob position `p` from 0 to 1, decay = `0.5 * 10^p`. Seconds always show one decimal.

## 3. Layout

The unit is 1000 x 160 px, with the sample player 4 px below, as on the delay.

| Zone | x range | Width |
|---|---|---|
| Left rack ear | 0-40 | 40 |
| Brand and POWER | 40-150 | 110 |
| DWELL | 150-220 | 70 |
| DECAY | 220-310 | 90 |
| TANK | 310-370 | 60 |
| DRIP | 370-440 | 70 |
| TONE | 440-510 | 70 |
| MIX | 510-580 | 70 |
| OUT | 580-650 | 70 |
| Spring window | 650-720 | 70 |
| Meters | 720-960 | 240 |
| Right rack ear | 960-1000 | 40 |

- DECAY is the large knob, 64 px. The others are 40 px.
- TANK is the same three-position lever as MODE, with the rows SHORT, MEDIUM and LONG.
- Brand lettering is `LONG COIL` over `SPRING REVERB`. The longer `STEREO SPRING REVERB` crowds the DWELL knob.
- The spring window is 62 x 100 px, at x = 654-716 and y = 30-130, in the same place as the drive's tubes.
- DECAY ticks mark 0.5, 1, 2 and 5 seconds.

## 4. Visual design

The delay's color tokens, type, knobs and light apply. One thing sets this unit apart:

- **The spring window.** A recessed opening with a dark bezel and two steel springs, left and right, stretched from a hook at the top to a hook at the bottom. A small amber bulb low in the window lights them from below. The springs are steel; only the bulb's light is amber.

### Spring movement
- Each spring shakes with the reverb on its own side, so it keeps moving after the sound stops and settles as the tail fades.
- A ripple travels along the coils, up to 3 px from rest. Louder reverb makes it wider.
- Each coil moves by `transform` only. In silence the springs are completely still.
- The bulb warms up over 1.2 s with power and fades out over 400 ms.
- With power off, the springs settle within about half a second.
- With reduced motion requested, the springs stay still.

## 5. Interaction

Section 5 of the delay's spec applies in full. The differences are:

- TANK works like MODE. Its positions are announced as "Short", "Medium" and "Long".
- DECAY is announced in seconds, such as "2 seconds", and accepts `2`, `2.0 s` or `2s`.
- Tab order is POWER, DWELL, DECAY, TANK, DRIP, TONE, MIX, OUT, sample keys, effect selector, PLAY, STOP.
- The springs, like the meters, are hidden from assistive technology.

## 6. Meters

The same two meters as the delay, measuring the sound after OUT and before the limiter.

## 7. Code structure

`spring-reverb.html` follows the same structure as the other pages, with shared parts copied and kept identical. The new parts are:

| Part | Responsibility |
|---|---|
| `PARAMS` | The table in section 2 |
| `reverbSettings` | Turns knob values into gains and filter frequencies |
| `prepareTank`, `renderSpring` | Generate the sound of the springs struck once: slowly for each tank, then quickly for each DECAY and DRIP |
| `createReverbAudio` | The effect: one input, one output, and the reverb alone for the springs |
| `createSpringShake` | Turns the reverb's level into an amount of movement for each side |
| `createSprings` | Draws the spring window; accepts an amount of movement for each side |

## 8. Acceptance criteria

### Look and controls
- [x] The unit matches section 3 at 1000 px wide, with nothing clipped from 75% to 200%.
- [x] Every knob supports every input the delay's knobs do, by mouse and keyboard.
- [x] Amber appears only on the meters, lamps and the window's bulb light.
- [x] Each spring follows its own side, keeps moving after STOP, and is still in silence.

### Sound
- [x] Each knob and TANK measurably changes the output.
- [x] The tail fades by 60 dB in the DECAY time, within 20%, for every tank.
- [x] A sharp click comes back as separate, sweeping echoes at each tank's spacing, and DRIP makes the sweep stronger.
- [x] Left and right tails differ, so the reverb is wide, and it still sounds full in mono.
- [x] MIX at 0 gives the dry sound.
- [x] Output stays below 0 dBFS at any setting, with no clicks when controls or power change.

### Delivery
- [x] The selector switches between all three effects from disk, by mouse and keyboard.
- [x] The delay and the drive pass all their earlier checks.
- [x] No console errors or network requests, at 60 fps, in Chrome.
- [ ] Later: the same in Firefox and Safari.

## 9. Audio and switching

The sample player, its clips and its playback rules are the same as in section 9 of the delay's spec. As there, STOP lets the reverb ring out, and POWER off silences the output within 50 ms and clears the tail.

### Sound

Signal path: dwell, springs, 100 Hz high-pass, tone, mix with the dry signal, OUT, meters, limiter.

The springs are a recording made in code: the page works out the sound of a spring struck once, and the browser's standard convolution node applies it to the music. A struck spring repeats, and its high notes arrive later than its low ones. That sweep is the "boing".

| Control | What you hear |
|---|---|
| DWELL | How hard the springs are hit: from a light touch to loud and gritty |
| DECAY | How long the springs ring, as the time to fade by 60 dB |
| TANK | Short: tight and quick, echoes 33 ms apart. Medium: the classic sound, 41 ms. Long: loose and splashy, 56 ms |
| DRIP | 0% is a smooth, blended tail. Higher settings bring out the separate "boing" of each echo |
| TONE | Brightness of the reverb: low-pass from 1 kHz to 8 kHz, logarithmic |
| MIX | Dry and reverb balance, equal power, as on the delay |
| OUT | Final level |

- Each side has its own spring. The right one is 8% longer, so the two tails differ. A quarter of each side also feeds the other, so a sound on one side still spreads.
- DECAY, TANK and DRIP need a new spring sound. While a knob is moving it is renewed at most every 400 ms, starting at once. New notes go to the new sound within 50 ms, and the old one rings out by itself, so the reverb never drops out. The other controls follow the delay's smoothing rules.
- The limiter keeps the sound below -1 dBFS at any setting.

### Switching effects

The selector gets a third position on every page. The names become ECHO at 70 degrees left, DRIVE at the top and SPRING at 70 degrees right. Clicking the knob turns it towards the cursor, as described in the drive's spec. This is the only visible change to the other two pages.
