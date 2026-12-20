# Ideas for later

Parked by the user on 2026-12-19, to pick up after the current effect or the next one. Nothing here is designed or approved yet.

## Sample combinations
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
3. Should settings survive switching effects or reloading the page? The specs currently rule out saved state.
4. Where does SET go? The player has little free space left beside the effect selector.

Do combinations first, because settings per sample depends on how they work.

## Effects that stay on together
Parked on 2026-12-19. `/chain` picks this up.

**Wanted:** set up an effect, such as the reverb, switch it on, and have it keep working with its settings while using the other effects. Each effect gets an on/off control.

- The sound side is ready: every effect has one input and one output, so they can be connected in a row.
- **The pages are not.** Each effect is a separate HTML page, and opening another page stops the first one's sound. Effects can only run together if one page holds them all.
- Likely approach: one page with all the effects, where the selector knob changes which panel is shown instead of opening another page. This also ends the copying of shared code and keeps settings when switching.

Decide first:
1. Move to one page? This replaces the earlier choice of one HTML file per effect.
2. What order does the sound take? A common one is drive, then echo, then reverb. Fixed, or changeable?
3. What does "off" do? POWER now silences the unit. In a row of effects, off must let the sound pass through unchanged, so POWER could change meaning or a separate IN/OUT switch could be added.
4. How does the player show which effects are on while their panels are hidden? A small lamp beside each name on the selector is one option.
5. Do the meters show the selected effect's output or the final sound?

Best done before settings per sample, since both decide where settings are kept. Easier to do before adding more effects.

## Selector knob: going backwards
Reported on 2026-12-19. Clicking the knob always steps to the next effect, so from SPRING it wraps to ECHO instead of going back to DRIVE. Clicking a name works.

Suggested fix: clicking the left half of the knob turns it left and the right half turns it right, stopping at the ends like a real selector. Dragging could do the same. The code is shared, so change every page.
