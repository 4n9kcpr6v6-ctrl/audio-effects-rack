# Amber Echo

Front panel for a stereo tape delay, styled as a vintage 1U rack unit with two amber VU meters. A sample player below it plays generated clips. The knobs change the sound, and the meters follow it.

- `spec.md`: what to build. The source of truth.
- `plan.md`: how and in what order. Phases 1-9 are complete and phase 10 awaits the user's review. Phases 8-10 added sample audio (spec section 9).
- `index.html`: the whole product.
- `tests/core.test.mjs`: logic tests for the `core` script.

## Commands
- Run: `open index.html` (no dev server, no build step)
- Test: `node --test tests/core.test.mjs`

## Workflow
- **Always use the `frontend-design` skill when adding or modifying UI elements.** If it is unavailable, say so before continuing. Where its advice conflicts with `spec.md`, the spec wins.
- Read `spec.md` and `plan.md` before changing layout, parameters, state, interaction or file structure. Agree any departure from the spec first, then update the spec with the code.
- Build one phase of `plan.md` at a time and wait for a go-ahead before the next.
- Run the tests after changing `core`. Check visual changes at 700, 1000 and 2000 px wide, with no console errors or network requests.

## Constraints
- One HTML file with inline CSS, JavaScript and SVG. No dependencies, external fonts, image files or network requests. It must work when opened from disk.
- Support current desktop Chrome, Safari and Firefox.
- All sound is generated in code and played with Web Audio; no audio files.
- Out of scope: plugin formats, presets, tempo sync, MIDI, saved state, phone layout.

## Architecture
- `<script id="core">` defines `Core`: `PARAMS`, scaling and formatting helpers, `createStore`, `createLevelMeter`, `needleAngle`, `delaySettings`, `limitSample`, `renderClips`. It never touches the page; the tests extract it by `id` and run it in Node.
- `<script id="audio">` defines `Sound`: `createPlayerAudio`, `createDelayAudio`, `createMeterTap`, `createLimiter`. It uses stores and Web Audio, never the page. Each effect has one input and one output.
- `<script id="ui">` holds everything that touches the page. Component names: `createKnob`, `createModeSwitch`, `createPowerSwitch`, `createMeter`, `createPlayerPanel`.
- Schedule every audio change slightly ahead (`LEAD`, `CLIP_LEAD`); Firefox clicks otherwise. Check clicks with live sound, not only offline renders.
- The sample player is shared by all effects and must not know about any of them. It has its own `PLAYER_PARAMS` and store. The rack shows one effect at a time.
- `PARAMS` is the only source of the delay's labels, ranges, defaults, steps, tapers, units and ticks.
- Flow is one-way: input → store → redraw and sound. Controls never call each other.
- Drag position, text being typed and focus stay in the component, not the store.
- Meters take only a needle amplitude and a peak state, and know nothing about where they come from.
- `frame` is the only animation loop: it draws changed controls, reads the sound levels and moves the needles.

## Layout and look
- Fixed design size: a 1000 x 160 px effect unit above a 1000 x 72 px sample player. `fitPanel` scales the whole rack from 0.75 to 2; below 750 px the page scrolls sideways. No breakpoints.
- Zones are set with `--x` and `--w`, and knob diameter with `--d`. Exact positions are in spec section 3.
- Use the `:root` color tokens. Amber is only for meters and lamps; everything else is brown, black, cream or steel.
- The meters are the one bold element. Keep everything else quiet: no bounce and no hover effects, except the readout underline.
- Panel light comes from above. Brushing stays fine and at most 4% opacity.
- Lettering is uppercase in the condensed font stack. Readouts use the same font with `tabular-nums` and normal-case units, and no box behind them.
- Knob ticks mark real values, placed by taper.

## Interaction (spec section 5, plan section 6)
- Knobs drag vertically: 200 screen px for full range, 1000 px with Shift. Capture the pointer, ignore the first 3 px, and add distance per movement so Shift never causes a jump.
- Drags use `fromPosition`, then `quantize`. Wheel and keys use `stepBy`, which does not snap to multiples. Typed text uses `parse`.
- Input events update the store and draw nothing. One shared `requestAnimationFrame` loop draws changed controls and moves the needles.
- Move pointers, levers and needles with `transform` only. Keep needles on a layer above the static glow, and never measure layout during a drag.
- Every control works by mouse, touch and keyboard, with visible focus, the specified ARIA roles and reduced-motion behavior.
