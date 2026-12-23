# Three more effects: interview notes

Status: still being discussed, started 2026-12-23. Write no spec, plan or code until the user asks. With these, the rack has six effects, filling the six positions of the new selector (`docs/sample-player/notes.md`).

## Names (picked by Claude at the user's request)
| Effect | Name | Subtitle | Selector label |
|---|---|---|---|
| Digital delay | QUARTZ LINE | DIGITAL DELAY | DELAY |
| Graphic EQ | SLIDE RULE | GRAPHIC EQUALIZER | EQ |
| Digitizer | BIT DUST | DIGITIZER | BITS |

## Order of the effects (agreed)
EQ, drive, digitizer, digital delay, Amber Echo, spring reverb. A sample passes only through the effects it is routed to, in this order. Both delays stay (confirmed). The digital delay comes before the tape, so the tape warms and wears the crisp repeats, not the other way round.

## Digital delay (agreed so far)
- A clean digital delay, like an early-1980s rack unit: crisp, exact repeats, in clear contrast to the tape of Amber Echo.
- Times that fit the 96 BPM clips, such as 1/4 or dotted 1/8.

| x | Control | Does |
|---|---|---|
| 150-240 | TIME (large knob) | Note lengths only, clicking into place: 1/32, 1/16, 1/8, 1/4, 1/2, 1 bar. Its readout shows the note, such as `1/8.` |
| 240-300 | FEEL (lever) | STRAIGHT, DOTTED, TRIPLET |
| 300-370 | FEEDBACK | 0-95% |
| 370-440 | TONE | High cut on the repeats; 100% is perfectly crisp |
| 440-510 | STEREO | 0% centred, 50% wide, 100% full ping-pong |
| 510-580 | MIX | Dry and delay balance |
| 580-650 | OUT | Final level |
| 650-720 | Display | Bold element: amber segment digits showing the time in milliseconds only (such as `469` over `MS`), drawn in code. A dot blinks on every repeat |

At 96 BPM a 1/4 note is 625 ms; the longest time, a dotted whole bar, is 3750 ms.

## EQ (agreed so far)
- A graphic EQ: a row of sliders, one per fixed frequency band. Sliders are a new control type in the rack.
- Bold element: lamps that glow with how much each band boosts or cuts.
- 15 bands, as many as fit (user's request): the standard two-thirds-octave set, 25, 40, 63, 100, 160, 250, 400, 630 Hz, 1, 1.6, 2.5, 4, 6.3, 10, 16 kHz. About 33 px per band across x = 150-650; OUT at 650-720; meters at 720-960. No window.
- Each slider: -12 to +12 dB, with a centre detent at 0 and its frequency printed below.
- Two small lamps per band: the top one lights for boost, the bottom one for cut, brighter the further the slider moves.
- One shared readout shows a slider's value while it is dragged or focused; screen readers hear each value.

## Digitizer (agreed so far)
The lo-fi sound of early samplers and game consoles: fewer bits (grainy noise), a lower sample rate (stair-steps and metallic folded-back tones), filtering, hiss with a gate, and randomness.

| Control | Does |
|---|---|
| BITS (large knob) | Bit depth from 16 down to 1 |
| RATE | Sample rate from 48 kHz down to about 500 Hz |
| FILTER | Low-pass that smooths the folded-back tones, or leaves them raw |
| NOISE | Converter hiss, with an automatic gate in quiet passages |
| RANDOM | One knob for all four random behaviors at once: wandering rate, glitches (dropouts, stutters, repeats), flickering bits and noise bursts. Gentle at first |
| MIX | Dry and digitized balance |
| OUT | Final level |

- Seven controls: the most that fit beside a 70 px window, at the user's request. A separate DRIVE was dropped because Hot Bottle comes just before the digitizer in the chain. Small knobs sit 68 px apart: x = 150-650, window 650-720, meters 720-960.
- Bold element: a box filled with glowing amber particles that move with the sound. Fewer bits snap them to a coarser grid as bigger, blockier pixels; a lower rate makes them move in steps; RANDOM makes them jump, freeze or scatter. They settle in silence and stay still with reduced motion.

## Still open
- Nothing for the three effects themselves. Exact positions and sizes go in each spec.
