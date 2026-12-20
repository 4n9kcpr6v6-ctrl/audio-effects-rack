# Amber Echo: sound tuning notes

Adjustments to consider later, by ear. Nothing here is decided. Values are as of 2026-12-19, and everything is in `index.html`.

## To listen for
- [ ] Is the default echo too strong or too subtle?
- [ ] Does TAPE AGE at 100% sound pleasantly worn, or broken?
- [ ] Does any clip sound wrong, or sit at the wrong volume in ALL?
- [ ] Is 96 BPM a good pace?

## Where to change it

| To change | Now | Where |
|---|---|---|
| Default echo level | MIX 35% | `PARAMS.mix` |
| Default number of repeats | FEEDBACK 35%, maximum 95% | `PARAMS.feedback` |
| Default echo spacing | TIME 350 ms | `PARAMS.time` |
| Default wear | TAPE AGE 30% | `PARAMS.age` |
| Slow wobble at 100% age | 3 ms deep | `wow` in `delaySettings` |
| Fast flutter at 100% age | 0.3 ms deep | `flutter` in `delaySettings` |
| Wobble speeds | Left 0.6 and 6.3 Hz, right 0.67 and 7.1 Hz | `createTapeLine` calls in `createEchoes` |
| Tape warmth | Drive 1 at 0% age, 6 at 100% | `drive` in `delaySettings` |
| Dullness of repeats | 14 kHz at 0% age, 3.5 kHz at 100% | `loopHz` in `delaySettings` |
| TONE range | 1.2 to 18 kHz | `toneHz` in `delaySettings` |
| Low-end cleanup in the echoes | 80 Hz | `rumble` in `createTapeLine` |
| Wide mode offset | Right echo 15% later | `timeRight` in `delaySettings` |
| Pitch bend when turning TIME | 0.035 s glide; higher is slower | `TAPE_GLIDE` |
| Clip loudness | Peaks at -10 dBFS | `CLIP_PEAK` |
| Notes, rhythm and tempo of the clips | 2 bars at 96 BPM | `KICKS`, `SNARES`, `HATS`, `GUITAR_NOTES`, `KEYS_CHORDS`, `CLIP_SECONDS` |

When a value changes, update `spec.md` and any test that checks it, then run the tests. Keep maximum feedback below 100%, or the echoes may never die away.
