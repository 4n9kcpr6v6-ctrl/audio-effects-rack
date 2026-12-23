# Sample player with 24 samples: interview notes

Status: still being discussed, started 2026-12-23. Write no spec, plan or code until the user asks.

## Agreed so far

| Topic | Decision |
|---|---|
| Number | 24 sample keys |
| Keys | Square. Two fit where one key is now: 47 x 47 px, 6 px apart, so 8 fit across x = 150-568 |
| Layout | 3 rows of 8, so the player grows from 72 px to about 190 px high |
| Grouping | Rows by family, such as rhythm, bass and guitar, keys and textures |
| Playing | Any combination at once, all in time (the parked "sample combinations" idea). The ALL key goes |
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

## Still open
- The effect selector, PLAY and STOP will change; the user is thinking about how. Their position depends on it.
- How presets record the sample, now that several can play at once.
- Level when many samples play together.
