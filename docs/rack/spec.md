# The Rack, Effects That Work Together: Specification

**Superseded in part (2026-12-23):** the user wants to keep a separate HTML page for each effect, so the single page below is out. Kept settings moved to `docs/presets/`. What remains to decide here is whether effects stay switched on together across pages, with on/off buttons beside the selector names. Rewrite this draft before building anything.

Status: draft, not approved. Parked by the user on 2026-12-20; `/chain` picks it up.

## 1. Overview

One page that holds all three effects. Each can be set up, switched on and left working while you adjust another. The selector knob chooses which effect you see; a small round button beside each name switches that effect on or off.

Section numbers match `docs/tape-delay/spec.md`, and each section lists only what differs. The three effects' own specs still describe their controls, look and sound.

### Goals
- Any combination of effects plays at once, including none.
- An effect keeps its settings when another is shown, when it is switched off, and after a reload.
- You can see which effects are on without opening their panels.

### Non-goals
Changing the order of the effects, two copies of one effect, showing several panels at once, presets, and different settings for each sample (parked in `docs/later.md`).

### Technical constraints
As for the delay, with two changes:
- **One page holds every effect.** Separate pages cannot play together, because opening another page stops the first one's sound. This replaces the rule of one HTML file per effect.
- **Settings are saved in the browser** (`localStorage`). Nothing is sent anywhere.

The page is built as `rack.html`, beside the existing pages. They stay untouched until the rack is accepted. Then the rack becomes `index.html`, and the single-effect pages are removed (still available in git history).

## 2. Parameters

Each effect keeps its own parameter table and its own store, so settings with the same name, such as MIX, never affect each other. Only POWER changes:

| Effect | `power` at first opening |
|---|---|
| Echo | on |
| Drive | off |
| Spring | off |

The rack adds one value, `shown`: `echo`, `drive` or `spring`. It starts as `echo`.

## 3. Layout

The rack stays 1000 x 236 px: one effect panel with the sample player below. Panels keep their layout.

### Effect selector (x = 568-720 on the player)
- The knob and the three names stay where they are.
- Each name gets a round button, 10 px across, on its outer side:

| Button | Center | Position |
|---|---|---|
| ECHO | x = 582, level with the name | Left of the name |
| DRIVE | x = 668, level with the name | Right of the name |
| SPRING | x = 712, level with the name | Right of the name |

- Each button's click area is larger than it looks, at least 18 px wide and 24 px high, without covering a name, the knob or another button.

## 4. Visual design

- The buttons are small lamps in a steel ring: amber when on, `--amber-off` when off. They look like the POWER lamp, so "lit means on" holds everywhere.
- They warm up and fade at the same speed as the other lamps.
- The name of the effect being shown is bright; the others are dim. So brightness of the name means "shown", and the lamp means "on".
- An effect that is off looks as it does now with POWER off: dark meters and unlit lamps. Its controls still move.
- Changing panels is immediate, with no slide or fade. Lamps and meters do not warm up again just because a panel is shown.

## 5. Interaction

### On/off buttons
- They look like radio buttons but work independently: any number can be on.
- Each button and its panel's POWER switch are the same setting in two places and always match.
- Clicking a button does not change which effect is shown.
- By keyboard, Space or Enter toggles. Each uses `role="switch"` and is named "Echo on", "Drive on" or "Spring on".

### Selector knob
- Clicking a name shows that effect.
- Clicking the knob turns it towards the cursor: left is ECHO, top is DRIVE, right is SPRING, as on the current pages.
- The names are a radio group, like the sample keys: one tab stop, with the arrow keys moving between them.
- Playback continues without a gap when the shown effect changes.

### Tab order
The shown panel's controls, sample keys, effect names, the three on/off buttons, PLAY, STOP. Hidden panels cannot be reached by keyboard or assistive technology.

### Saved settings
- Every effect's settings, its on/off state and the effect being shown are saved shortly after a change, and when the page closes.
- The selected sample and playback are not saved. The page always opens stopped, on DRUMS.
- Saved values are checked when loaded. Anything missing or invalid uses its default.
- If the browser blocks storage, the rack works normally without saving.
- Double-clicking a knob still resets it. There is no "reset everything" control.

## 6. Meters

Each unit's meters measure the sound leaving that unit, so the panel you see shows its own effect. With that unit off, the needles rest. The tubes and springs also follow their own unit only.

Hidden panels are not animated. When shown, a panel picks up the current level.

## 7. Code structure

`rack.html` has the same three scripts. Shared code appears once.

| Part | Responsibility |
|---|---|
| `EFFECTS` | For each effect: name, selector position and parameters |
| `createStore` | Unchanged, but also exposes its parameters, so a knob asks its own store for its range |
| `saveSettings`, `loadSettings` | Convert all stores to and from text; the page does the reading and writing |
| `createBypass` | Wraps any effect: passes the sound through the effect or around it |
| `createChain` | Connects the wrapped effects in a row |
| `createEffectSelector` | Knob, names and on/off buttons; changes `shown` instead of opening a page |

## 8. Acceptance criteria

### Use
- [ ] All eight on/off combinations work, and all three effects can be heard together.
- [ ] Settings stay the same after showing another effect, switching off and on, and reloading.
- [ ] Changing one effect's MIX, TONE or OUT leaves the others unchanged.
- [ ] Each button always matches its panel's POWER, whichever is used.
- [ ] Clicking the left, top or right of the knob shows the matching effect.
- [ ] Damaged or missing saved settings give defaults, with no errors.
- [ ] Everything works by keyboard, and nothing is clipped from 75% to 200%.

### Sound
- [ ] With all effects off, the output matches the clean sample.
- [ ] With one effect on, the output matches that effect's own page.
- [ ] No clicks when an effect is switched, and no gap when another panel is shown.
- [ ] Output stays below 0 dBFS with every effect on and set to its loudest.

### Delivery
- [ ] Each effect passes its earlier checks inside the rack.
- [ ] 60 fps while dragging, and no audio dropouts, with all three effects on.
- [ ] No console errors or network requests, in Chrome. Later: Firefox and Safari.

## 9. Audio and switching

Signal path: sample player, drive, echo, spring, limiter, speakers.

- **The order is fixed and has no control.** The sound has to pass through the effects in some order. This is the usual one: drive first, so it does not distort the echoes and reverb tails.
- **Off means passed through.** The sound goes around the effect unchanged. This replaces the earlier rule that POWER off silences the output.
- Switching fades between the two paths within 50 ms. Switching off cuts that effect's own echoes or reverb, and switching on starts with none left over. Tails already passed to a later effect ring out there.
- STOP lets echoes and reverb ring out, as now.
- There is one limiter, at the end, so units can drive each other hard without distorting the final output.
