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
The spec is now `docs/digital-delay/spec.md`, which wins where it differs from these notes.

- A clean digital delay, like an early-1980s rack unit: crisp, exact repeats, in clear contrast to the tape of Amber Echo.
- Times that fit the 96 BPM clips, such as 1/4 or dotted 1/8.

| x | Control | Does |
|---|---|---|
| 150-240 | TIME (large knob) | Note lengths only, clicking into place: 1/32, 1/16, 1/8, 1/4, 1/2, 1 bar. Its readout shows the note, such as `1/8.` |
| 240-300 | FEEL (lever) | STRAIGHT, DOTTED, TRIPLET |
| 300-384 | FEEDBACK | 0-95% |
| 384-468 | TONE | High cut on the repeats; 100% is perfectly crisp |
| 468-552 | STEREO | 0% centred, 50% wide, 100% full ping-pong |
| 552-636 | MIX | Dry and delay balance |
| 636-720 | OUT | Final level |

No display: on 2026-12-24 the user decided every effect shows only its VU meters (720-960), so the segment-digit time display planned at 650-720 is dropped and the small knobs share its room, as on Hot Bottle. When the spec is written, decide whether TIME's readout also shows the milliseconds (such as `1/8.  469 ms`), which the display used to show.

At 96 BPM a 1/4 note is 625 ms; the longest time, a dotted whole bar, is 3750 ms.

Decided in the step 5 interview (2026-12-24):
- TIME's readout shows the note and the milliseconds, such as `1/8.  469 ms`.
- Changing TIME or FEEL while playing crossfades the repeats quickly from the old time to the new one, with no pitch change, in contrast with Amber Echo's tape glide.
- No HOLD switch: the seven controls above stay as planned.
- Defaults: TIME 1/8, FEEL DOTTED (469 ms), FEEDBACK 35%, TONE 100%, STEREO 50%, MIX 30%, OUT 0 dB.

## EQ (agreed so far)
The spec is now `docs/graphic-eq/spec.md`, which wins where it differs from these notes.

- A graphic EQ: a row of sliders, one per fixed frequency band. Sliders are a new control type in the rack.
- No band lamps: on 2026-12-24 the user decided every effect shows only its VU meters, so the planned boost and cut lamps are dropped. The sliders' positions show each band's setting.
- 15 bands, as many as fit (user's request): the standard two-thirds-octave set, 25, 40, 63, 100, 160, 250, 400, 630 Hz, 1, 1.6, 2.5, 4, 6.3, 10, 16 kHz. About 33 px per band across x = 150-650; OUT at 650-720; meters at 720-960. No window.
- Each slider: -12 to +12 dB, with a centre detent at 0 and its frequency printed below.
- One shared readout shows a slider's value while it is dragged or focused; screen readers hear each value.

Decided in the step 4 interview (2026-12-24):
- Slider caps: black Bakelite with a cream line across, matching the knobs and sample keys.
- The shared readout sits in the left column, under SLIDE RULE / GRAPHIC EQUALIZER and above POWER, such as `1.6 kHz  +3.5 dB`.
- Band sound: vintage proportional Q, broad and gentle at small boosts and cuts, narrower at large ones.
- A RANGE lever, ±6 dB or ±12 dB, like the other units' mode switches.
- Switching RANGE keeps every slider where it is, so the curve keeps its shape and doubles or halves in strength, as on hardware.
- Layout: sliders 30 px apart at x 150-600, RANGE at 600-660, OUT at 660-720, meters at 720-960. This replaces the 33 px bands above.
- Sliders have the knobs' extras: double-click returns to 0, and Enter or clicking the readout opens it for typing a value.

## Digitizer (agreed so far)
The spec is now `docs/bit-dust/spec.md`, which wins where it differs from these notes.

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

- Seven controls, chosen when a 70 px window was planned. A separate DRIVE was dropped because Hot Bottle comes just before the digitizer in the chain. The controls now span x = 150-720 like the other effects, meters 720-960: the large BITS knob in a 90 px zone and six small knobs in 80 px zones.
- No particle box: on 2026-12-24 the user removed the animated windows from every effect, and this one goes with them. The meters are the lit element. When its spec is written, decide whether the freed room should bring back a control, such as the dropped DRIVE.

Decided in the step 6 interview (2026-12-24):
- BITS turns smoothly, including in-between depths such as 7.5 bits; its readout shows one decimal, such as `7.5 bit`.
- FILTER follows RATE: 0% leaves the stair-steps raw, 100% smooths them with a low-pass just under the current sample rate.
- The random behaviours are the same on both sides, like one broken converter.
- Defaults, a classic sampler: BITS 12, RATE 22 kHz, FILTER 50%, NOISE 20%, RANDOM 0%, MIX 100%, OUT 0 dB.
- The seven controls stay: the 90 px BITS zone and six 80 px zones already fill x = 150-720, so there is no freed room for a DRIVE.

## Still open
- Nothing for the three effects themselves. Exact positions and sizes go in each spec.
