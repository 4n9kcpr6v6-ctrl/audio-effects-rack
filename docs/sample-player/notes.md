# Sample player with 24 samples: interview notes

Status: still being discussed, started 2026-12-23. Write no spec, plan or code until the user asks.

## Agreed so far

| Topic | Decision |
|---|---|
| Number | 24 sample keys |
| Keys | Square. Two fit where one key is now: 47 x 47 px, 6 px apart, so 8 fit across x = 150-568 |
| Layout | 3 rows of 8, so the player grows from 72 px to about 190 px high |
| Grouping | Rows by family, such as rhythm, bass and guitar, keys and textures |
| Playing | Up to 5 at once, all in time (the parked "sample combinations" idea). The ALL key goes |
| 6th key | Nothing happens; a small readout such as `5 OF 5` near the keys briefly brightens |
| Level | Every sample is prepared at the same perceived loudness. With n keys down, each plays at 1/sqrt(n) (5 keys: -7 dB), gliding over about 50 ms. The mix keeps today's headroom (peaks around -10 dBFS), and the limiter stays |
| Volume per key | Not for now; perhaps a mixer later |
| Presets | Record the samples down when saved (0 to 5), one `MADE_WITH` link each. Loading a preset sets its knobs and its samples, in time. The drawer's sample filter matches presets that use any chosen sample |
| Sources | Generated in code where that sounds good, but not so many that it becomes slow or heavy. The rest are audio files the user provides, made to play in time with the others |
| Uploads | None. Visitors cannot upload samples |
| Loading | Option C: one shared `samples.js` beside the pages holds the provided audio, loaded with a script tag, so everything works from disk. This bends the one-file rule for samples only |
| Length | Every sample is a 4-bar loop at 96 BPM: exactly 10 seconds. Generated ones vary in the second half |
| Provided files | WAV, stereo, 44.1 or 48 kHz, A minor, seamless loop with no silence at either end. Converted for the site, with loudness evened out |

## Working assumption
- 8 generated sounds and 16 provided files. To be revisited together with the redesign of the effect selector and PLAY/STOP.

## The 24 samples (list confirmed 2026-12-23); G = generated, F = file from the user
| Row | Keys |
|---|---|
| Rhythm | KICK + SNARE (G), HI-HATS (G), SHAKER (G), CLAPS (G), BREAKBEAT (F), BRUSHES (F), CONGAS (F), TAMBOURINE (F) |
| Bass and guitar | SYNTH BASS (G), PICKED GUITAR (G), ELECTRIC BASS (F), UPRIGHT BASS (F), CLEAN CHORDS (F), FUNK GUITAR (F), SLIDE GUITAR (F), ACOUSTIC (F) |
| Keys and textures | E-PIANO (G), PAD (G), PIANO (F), ORGAN (F), STRINGS (F), BRASS (F), VOCAL (F), TAPE HISS (F) |

Labels: at most two short lines, to fit 47 px keys.

## Player controls redesign (agreed 2026-12-23)

```
x: 54        150                        568   <- selector ->  796      956
   SAMPLE    [#][#][#][#][#][#][#][#]      o ECHO   DRIVE o    [ PLAY  o ]
   PLAYER    [#][#][#][#][#][#][#][#]   o SPRING  (KNOB)  .    [ STOP    ]
   3 OF 5    [#][#][#][#][#][#][#][#]      .        .          [ CLEAR   ]
```

| Topic | Decision |
|---|---|
| Effects planned | Up to 6 |
| Selector | One large chicken-head rotary knob, about the size of TIME, with 6 printed positions. Unused positions are small dots that the knob skips. Clicking a side of the knob turns it that way |
| On/off | A small round lamp beside each effect name, which is also a button. Lit means on. It is a master switch: off bypasses that effect for every sample, without forgetting which samples are routed to it |
| POWER | The simplest option, at the user's request: the lamp and the panel's POWER are the same setting. Off now means the sound passes through that effect unchanged, not silence |
| Effects together | Yes: on any page, every effect that is on plays, with its kept settings. Each page carries every effect's sound code. This replaces the single-page idea in `docs/rack/` |
| Routing per sample | Each sample chooses which effects it goes through. A sample passes only through its chosen effects, always in the order drive, echo, spring |
| Shared settings | Each effect has one set of knobs, shared by every sample routed to it. Settings per sample stay parked |
| Start | Samples start with no effects: every corner lamp is off until the user lights it |
| Choosing routes | On each effect's page, every sample key has a tiny lamp-button in its corner: lit means that sample goes through the effect shown. Other effects are set on their own pages |
| Transport | PLAY (with its lamp), STOP and CLEAR, stacked in a column at x = 796-956, one beside each row of sample keys. CLEAR releases every sample key |
| Sample count | `3 OF 5` under SAMPLE PLAYER, brightening briefly when a 6th key is refused |

Exact positions and sizes are worked out in the spec.

## Consequences to handle in the spec
- With shared knobs but different routes, one copy of an effect cannot serve every sample in a fixed order. The sound needs one chain per different route in use: at most 5, one per playing sample. Every copy follows the same settings. Measure the processor load, especially the reverb.
- The corner lamp is a small target inside a key; it needs a clear touch and keyboard method.
- Presets also record each sample's routes (agreed): see `docs/presets/spec.md`.

## Still open
- The effect selector, PLAY and STOP will change; the user is thinking about how. Their position depends on it.
