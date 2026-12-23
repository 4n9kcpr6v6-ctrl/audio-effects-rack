# Ideas for later

Parked by the user on 2026-12-19, to pick up after the current effect or the next one. Nothing here is approved yet; where a design exists, its folder is named.

## Sample combinations
Now part of the 24-sample player: `docs/sample-player/spec.md`.

## Settings per sample
**Wanted:** adjust the knobs for one sample, press a SET key to keep them, then choose another sample and give it its own settings.

Decide first:
1. When several samples play together, should each go through the effect with its own settings at the same time? That needs one copy of the effect per sample, which the current design allows (each effect has one input and one output). The alternative is simpler: selecting a sample only recalls its settings, and everything playing shares one set.
2. With several samples selected, which one do the knobs show and change?
3. Should each sample's settings also survive a reload? Kept settings (`docs/presets/`) save one set for each effect. Note that routing per sample (`docs/sample-player/`) already lets each sample choose its effects, with shared settings.
4. Where does SET go? The player has little free space left beside the effect selector.

Do combinations first, because settings per sample depends on how they work.

## Effects that stay on together
Now specified, with routing per sample, in `docs/sample-player/spec.md`.

## Presets in a database
Specified on 2026-12-23 in `docs/presets/`, with kept settings between pages. Awaiting approval. Order: `docs/roadmap.md`.

## Three more effects
Designed on 2026-12-23: QUARTZ LINE (digital delay), SLIDE RULE (graphic EQ) and BIT DUST (digitizer). Notes in `docs/new-effects/notes.md`; order in `docs/roadmap.md`.

## A Svelte version
Noted on 2026-12-23, for some time later: build something like this rack in Svelte. No spec yet; one will be written when the user starts it. Until then this project stays plain HTML with no build step, as the root `CLAUDE.md` requires.

## A new panel for the meters, and new effect panel designs
Noted on 2026-12-23. The VU meters move out of each effect panel into a new rack unit in the empty row above. Each effect panel's design then changes: the user will design what replaces the meter area, and the area to the right of the animated boxes (the tubes and the springs). Talk it through before building.

Decide first:
1. Does the meter unit show this page's effect, the final mix, or both? Section 6 of `docs/sample-player/spec.md` says each unit's meters measure that unit's output.
2. How tall is the new unit, and does the rack's fixed size (now 1000 x 354 px, scaled by `fitPanel`) grow to fit it?
3. What goes in the freed space on each panel, and do QUARTZ LINE, SLIDE RULE and BIT DUST (`docs/new-effects/notes.md`) follow the new layout? Their notes place parts in the meter area today.
4. When it fits the roadmap: before the three new effects, so they are built once in the new layout, would save rework.

## Effect selector knob: a slight glitch
Noted on 2026-12-23, after phase 2 of the sample player: the user saw a slight glitch in the new effect selector knob, to adjust later. Ask what it looked like and when it happens (clicking the knob, clicking a name, the arrow keys, coming Back, or a lamp) before changing anything.
