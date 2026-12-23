# Ideas for later

Parked by the user on 2026-12-19, to pick up after the current effect or the next one. Nothing here is approved yet; where a design exists, its folder is named.

## Sample combinations
Now part of the 24-sample player being discussed from 2026-12-23: see `docs/sample-player/notes.md`.

**Wanted:** play any combination of samples, such as guitar and keys together.

- The clips are already the same length, key and tempo, and follow one clock, so they can play together.
- The sample keys would change from "one at a time" to "any number down". ALL could press or release all three.
- Each clip peaks at -10 dBFS, so combinations need a level correction, as the ALL clip has now.
- Touches the shared sample player, so the change goes into every page.

## Settings per sample
**Wanted:** adjust the knobs for one sample, press a SET key to keep them, then choose another sample and give it its own settings.

Decide first:
1. When several samples play together, should each go through the effect with its own settings at the same time? That needs one copy of the effect per sample, which the current design allows (each effect has one input and one output). The alternative is simpler: selecting a sample only recalls its settings, and everything playing shares one set.
2. With several samples selected, which one do the knobs show and change?
3. Should each sample's settings also survive a reload? Kept settings (`docs/presets/`) save one set for each effect.
4. Where does SET go? The player has little free space left beside the effect selector.

Do combinations first, because settings per sample depends on how they work.

## Effects that stay on together
Drafted on 2026-12-20 in `docs/rack/`, then parked again before approval. On 2026-12-23 the user decided to keep a separate page for each effect and keep settings between them instead, so that draft needs rewriting. Later that day they agreed the design in `docs/sample-player/notes.md`: an on/off lamp per effect, and every effect that is on plays on any page. `/chain` picks it up.

## Presets in a database
Specified on 2026-12-23 in `docs/presets/`, with kept settings between pages. Awaiting approval.

## Three more effects
Being discussed from 2026-12-23: a digital delay, a graphic EQ and a digitizer. Notes in `docs/new-effects/notes.md`.
