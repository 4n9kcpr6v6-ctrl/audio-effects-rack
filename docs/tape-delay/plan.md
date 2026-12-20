# AMBER ECHO: Implementation Plan

Builds the interface described in `spec.md`, which remains the source of truth. Each phase ends with something to review, and the next phase starts only after your go-ahead.

## 1. Design direction

**Subject:** a studio tape echo that has been in a rack for decades, seen in a dim control room. **Audience:** musicians and producers. **Job:** set an echo by feel, and see the result in the needles.

**The memorable element is the pair of meters.** They are the only light source and the only saturated color. Knobs, lettering and metal stay quiet so the glow carries the panel.

| Principle | In practice |
|---|---|
| Light has a source | Glow starts at a bulb low in each meter, falls off upward and spills onto the nearby faceplate |
| Markings carry information | Tick marks show real values, not even decoration |
| Weight over flash | Knobs follow the hand directly: no bounce, no hover effects |
| One staged moment | The lamps warm up at power-on; nothing else animates by itself except the signal |

### Changes made to spec.md
Reviewing the spec against the skill exposed some generic choices. All four changes were accepted and applied in Phase 1.

| # | Spec now | Proposed | Why |
|---|---|---|---|
| A | Readouts in monospace on black wells | Same condensed family as the labels, with equal-width figures, printed directly on the panel. An underline appears on hover and focus to show they can be edited | Black digital-style displays do not belong on this unit and compete with the meters |
| B | 11 evenly spaced ticks on every knob | TIME: ticks at 50, 100, 200, 500 and 1000 ms. IN and OUT: every 6 dB, longer at 0. Percent knobs: every 10%, plus the maximum | The marks then show the actual scale, including TIME's logarithmic spacing |
| C | Lamps fade over 400 ms both ways | Warm up over 1.2 s, fade out over 400 ms | Behaves like a filament bulb and provides the one staged moment |
| D | Wheel and key rounding not stated | Drags round to multiples of the step; wheel and keys add a step to the current value (351 becomes 356) | Closes a gap in the spec |

**Kept on purpose:** uppercase lettering and the dark warm palette. Both can look like defaults elsewhere, but here they follow the vintage rack brief.

## 2. File and folder structure

```
audio01/
├── index.html            the whole product
├── CLAUDE.md             working rules
├── docs/
│   └── tape-delay/
│       ├── spec.md       what to build
│       ├── plan.md       how and in what order
│       └── tuning.md     sound adjustments to consider later
├── scratch.txt           your notes, untouched
└── tests/
    └── core.test.mjs     logic tests, run with Node's built-in test runner
```

The spec calls for a single HTML file, so there is no `src/` folder, `package.json` or build step. The page does not need `tests/` to run.

`index.html`, in order:

| Block | Contents |
|---|---|
| `<style>` | Tokens, panel, knob, switches, meter, then states (focus, power off, reduced motion) |
| `<body>` | Panel shell with one container per zone, in tab order |
| `<script id="core">` | `PARAMS`, scaling and formatting helpers, `createStore`, level meter, delay settings, clips. No access to the page |
| `<script id="audio">` | `Sound`: the player, delay, limiter and meter tap. No access to the page |
| `<script id="ui">` | `createKnob`, `createModeSwitch`, `createPowerSwitch`, `createMeter`, `createPlayerPanel`, startup |

The tests extract the `core` script from `index.html` and run that, so they check the shipped code rather than a copy.

## 3. Components, in build order

| Order | Component | Why here | Takes | Parts |
|---|---|---|---|---|
| 1 | **Rotary knob** | Used seven times; hardest interaction | Parameter ID, diameter | Label, ticks, body, pointer, readout, text field |
| 2 | **Mode switch** | Small; reuses store and focus patterns | `mode` | Lever, three labeled rows |
| 3 | **Power switch** | Small; sets the panel's lit state | `power` | Toggle, lamp |
| 4 | **VU meter** | The centerpiece; checked with fixed needle positions before live signal | Channel letter | Face, scale, needle, glass, peak lamp |

The knob is built first as TIME, the largest and the only logarithmic one. If TIME works, the other six need only different settings.

The meter accepts just a needle amplitude and a peak state. It knows nothing about where they come from.

## 4. State management

**`PARAMS`** is the only definition of each label, range, default, step, fine step, taper and format. Knobs, ticks, readouts, accessibility values and tests all read from it.

**The store** holds the nine current values:
- `get(id)` returns a value.
- `set(id, value)` clamps it, ignores it if unchanged, then notifies subscribers.
- `subscribe(fn)` registers a listener and returns a function that removes it.

**Flow is one-way:** input → store → redraw and sound. Controls never call each other.

**Kept out of the store:** unrounded drag position, text being typed, focus, and needle position. Each belongs to one component or to the level meter.

## 5. Parameter scaling

| Helper | Does |
|---|---|
| `fromPosition(param, p)` | Knob position 0-1 to value: linear, or `50 * 20^p` for TIME |
| `toPosition(param, value)` | The inverse; places the pointer and ticks |
| `quantize(param, value, fine)` | Rounds to a step multiple, clears floating-point residue, clamps |
| `format(param, value)` | Value to readout, such as `+0.0 dB` or `35.4%` |
| `parse(param, text)` | Typed text to value, or nothing if it is not a number |

Pointer angle = `-135 + 270 * p`. Halfway round, TIME reads about 224 ms, so short delays get finer control.

## 6. Interaction and 60 fps updates

### Frame loop
1. Input events update the store immediately and mark the control as changed. They draw nothing.
2. One shared `requestAnimationFrame` loop draws each changed control once, however many events arrived.
3. The same frame reads the sound that has played since the last one and positions the needles.

### Keeping frames cheap
- Pointers, needles and levers move by `transform` only.
- Each needle is a separate layer above the static face, so glows and shadows are not repainted.
- Nothing measures page layout during a drag; distances come from pointer events in screen pixels.
- The level meter reuses its buffers and creates no objects per frame.

### Drag
- Pressing captures the pointer, so the drag continues outside the knob. Lost capture or a cancelled touch ends it cleanly.
- The first 3 px are ignored, so a double-click does not nudge the value.
- Each movement adds `distance / 200` to an unrounded position (`/ 1000` with Shift). Only the stored value is rounded. Because distance is added per movement, pressing Shift cannot cause a jump.
- The position stops at 0 and 1, so reversing at the end of travel responds at once.

### Wheel, keyboard and typing
- Wheel movement accumulates to 100 px per step, using whichever axis moved further. Line-based wheels are converted to pixels.
- Keys change the value directly, as listed in section 5 of the spec.
- Enter or clicking away applies typed text and Escape cancels. After Enter or Escape, focus returns to the knob. Escape must not also trigger the click-away apply.

## 7. Build phases

### Phase 1: Core logic
- **Build:** your accepted spec changes, then `PARAMS`, scaling helpers, store and simulation, with tests.
- **Test:** `node --test tests/core.test.mjs`
- **Done when:** tests pass for tapers in both directions, rounding, formatting, parsing, clamping, notifications, all three modes, peak lamp timing, power off and reduced motion. At defaults the first hit peaks at about -2.7 VU at 132 ms, and the left echo at about -5.9 VU at 480 ms.
- **Your review:** accept or reject changes A-D, then read the test results. There is nothing to see yet.

### Phase 2: Panel shell
- **Build:** tokens, faceplate, rack ears, screws, brand lettering, zones and window scaling. Controls are outlines only.
- **Test:** open at 700, 1000 and 2000 px wide and compare positions with section 3 of the spec.
- **Done when:** zones match the spec, lettering is crisp at each scale and 700 px scrolls sideways.
- **Your review:** proportions, metal color and lettering.

### Phase 3: Rotary knob
- **Build:** the complete TIME knob, with every input method and accessibility attribute.
- **Test:** drag, Shift mid-drag, drag outside the knob, wheel, double-click, every key, and typing `2000`, `abc` and `350 ms`.
- **Done when:** all rows in the spec's knob table work and dragging stays smooth.
- **Your review:** the feel. Drag distance and knob appearance are cheapest to change now, before six more copies exist.

### Phase 4: All controls
- **Build:** the other six knobs, mode switch and power switch with its lamp.
- **Test:** set every control by mouse, then again by keyboard alone; show `+12.0 dB` and `1000 ms`.
- **Done when:** defaults are correct, tab order matches the spec, focus is always visible and no text is clipped.
- **Your review:** balance of the whole row and ease of use.

### Phase 5: VU meters
- **Build:** faces, scale, needles, glass, glow, spill, peak lamps and the unlit state. Needles are set by hand.
- **Test:** view at rest, at -20, 0 and +3 VU, with peak lamps on and off and with power on and off.
- **Done when:** needles line up with the printed marks and numerals are legible at 100%.
- **Your review:** warmth of the amber and strength of the glow. This phase sets the character of the panel, so expect a round or two of adjustment.

### Phase 6: Live signal
- **Build:** simulation connected to meters, needle movement, peak hold, lamp warm-up and reduced motion.
- **Test:** the "Meters" checklist in section 8 of the spec, plus returning from a background tab.
- **Done when:** every control affects the needles as specified and dragging with live meters stays smooth.
- **Your review:** watch the needles while turning each knob.

### Phase 7: Polish and acceptance
- **Build:** fixes from the full checklist, then a final look for any detail worth removing.
- **Test:** every item in section 8 of the spec, in each available browser.
- **Done when:** each item is marked passed, failed or untested, with a reason for the last two.
- **Your review:** the finished panel and the completed checklist.

**Status:** phases 1-7 are complete.

### Sample player and audio: phases 8-10
Defined in section 9 of `spec.md`. The design is approved. The rack shows one effect at a time.

### Phase 8: Clips and player unit
- **Build:** the second rack unit, four generated clips, and PLAY, STOP and sample selection. The player gets its own parameters and store, so `createStore` takes the parameters it should hold. Clips are pure functions in `core`, so Node can test them.
- **Test:** clip length, peak level, loop join and that ALL matches its parts; then play and switch samples in the browser.
- **Done when:** all four clips play dry, loop cleanly and stay in time when switched.
- **Your review:** whether the clips sound good and the unit looks like it belongs. The knobs do not affect the sound yet.

### Phase 9: The delay effect (complete)
- **Build:** `createDelayAudio`, which reads the delay's store and connects every knob, MODE and POWER to the sound. It exposes one input and one output, the pattern later effects will follow.
- **Test:** render test signals offline and measure echo spacing, level, brightness, stability at 95% feedback, and clicks.
- **Done when:** every control is audible and the measurements match the spec.
- **Your review:** play each clip and turn every knob. Expect a round of adjustment by ear.

### Phase 10: Final meters and acceptance (built, awaiting review)
- **Build:** merge section 9 into the rest of the spec. The meters already follow the delay's real output; that was done early, in Phases 8 and 9.
- **Test:** the section 9 checklist, plus the section 8 checks that still apply, in all three browsers.
- **Your review:** the finished demo.

## 8. Testing

| What | How | Phases |
|---|---|---|
| Logic | Node tests against the `core` script | All |
| Appearance | Screenshots at 700, 1000 and 2000 px | 2-7 |
| Interaction | Real pointer, wheel and key input in the browser | 3-7 |
| Smoothness | 10 s frame recording while dragging; on a 60 Hz display, 95% of frames within 17.5 ms | 3, 6, 7 |
| Accessibility | Keyboard-only pass, checks of roles and spoken values, text contrast of at least 4.5:1 while lit | 4-7 |
| Delivery | Opened from disk, with no console errors and no network requests | 2-7 |

## 9. Risks

| Risk | Response |
|---|---|
| Small lettering is hard to read at 75% | Checked in Phase 2; raise sizes before building controls |
| Glow effects slow down Safari | Keep them static and separate from the needles; replace blurs with gradients if needed |
| Trackpad scrolling feels too fast | Tune the 100 px threshold in Phase 3 |
| Firefox was not found in Applications | Those checks stay marked untested until it is available |
