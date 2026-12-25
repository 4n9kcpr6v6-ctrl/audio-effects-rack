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
Noted on 2026-12-23, for some time later: build something like this rack in Svelte. No spec yet; one will be written when the user starts it. On 2026-12-24 the user added WebAssembly, with more technologies to come; the README's "Next steps: requirements roadmap" holds the first requirements (R1.1-R2.4) and the efficiency reasoning. Until then this project stays plain HTML with no build step, as the root `CLAUDE.md` requires.

## A walkthrough for first visits
Noted on 2026-12-24 at the user's request. Every sample starts dry, so a first-time visitor hears no effect until they find a key's corner lamp. A short walkthrough of toast hints could guide a first visit, such as "Press a sample key", "Press PLAY" and "Light a corner lamp to hear the effect". Nothing is decided yet: interview the user before writing a spec. Things to settle include when it appears, how it is dismissed and remembered, keyboard and screen reader behaviour, and the rack's rule that only meters and lamps light up.

## Sample player layout update (next, after step 6)
Asked for on 2026-12-24, to be built on its own branch once BIT DUST is accepted; the player's spec (`docs/sample-player/spec.md`, section 3) is updated first.
- The SAMPLE PLAYER title moves above the effect selector knob.
- The "n OF 5" count goes from the panel. Screen readers still hear each change, such as "3 of 5 samples".
- The sample keys move left, into the room the title used.
- PLAY, STOP and CLEAR become one recessed strip under the VU meters, exactly as wide (x 720-960), with three icons side by side like a tape deck's transport: play, stop, and eject for CLEAR. They should read as an area with icons, not as three buttons.
- A small amber lamp beside the play icon still lights while playing; the icons themselves do not light.
- The selector knob and its names move to fit between the keys and the strip.
