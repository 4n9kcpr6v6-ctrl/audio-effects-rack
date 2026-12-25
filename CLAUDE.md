# Vintage rack effects

Browser-based audio effects styled as vintage 1U rack units with amber VU meters. Each effect is one self-contained HTML page with a sample player below it. This is a proof of concept, so keep it simple.

| Effect | Page | Documents | Status |
|---|---|---|---|
| Amber Echo, tape delay | `index.html` | `docs/tape-delay/` | Complete |
| Hot Bottle, tube drive | `tube-drive.html` | `docs/tube-drive/` | Complete |
| Long Coil, spring reverb | `spring-reverb.html` | `docs/spring-reverb/` | Complete |
| Kept settings and presets (Neo4j, GraphQL) | all pages, `api/` and `server/` | `docs/presets/` | Phase 1 complete; phase 2 (endpoint) built, waiting for the Aura database (step 7) |
| 24-sample player, effects together, routing | all pages | `docs/sample-player/` | Phases 1-4 and 6 complete; phase 5 waits for the provided samples |
| SLIDE RULE, graphic EQ | `graphic-eq.html` | `docs/graphic-eq/` | Complete (step 4) |
| QUARTZ LINE, digital delay | `digital-delay.html` | `docs/digital-delay/` | Complete (step 5) |
| BIT DUST, digitizer | `bit-dust.html` | `docs/bit-dust/` | Complete (step 6) |

- `docs/roadmap.md`: the order in which the planned work is built.
- Each folder in `docs/` has a `spec.md` (what to build; the source of truth), a `plan.md` (how and in what order) and a `CLAUDE.md` (rules for that effect only). Read the effect's folder before working on it.
- `docs/tape-delay/tuning.md` lists sound adjustments the user may want later.
- Section numbers match across specs. A later effect's spec lists only what differs from the delay's.
- `docs/later.md`: parked ideas. `/samples` picks up the sample combinations and settings work. `/chain` picks up the rack.
- `tests/`: logic tests for each page's `core` script, and `shared.test.mjs`, which compares the shared code in every page.

## Commands
- Run: `open index.html` (no dev server, no build step)
- Test: `node --test tests/*.test.mjs` (the database tests are skipped without `.env.local`)
- Presets on this Mac: `npm install`, then `npm run dev` for the pages with `/api/graphql`. `npm run setup-database` prepares a new database.
- Hosting: Vercel publishes `main` on every push. `vercel.json` copies only the effect pages and `preview.png` (the link preview image), so notes and docs stay private. Add each new page to its `buildCommand`.

## Workflow
- **Always use the `frontend-design` skill when adding or modifying UI elements.** If it is unavailable, say so before continuing. Where its advice conflicts with the spec, the spec wins.
- Read the effect's `spec.md` and `plan.md` before changing layout, parameters, state, interaction or file structure. Agree any departure from the spec first, then update the spec with the code.
- Build one phase of `plan.md` at a time and wait for a go-ahead before the next. Ask to commit at the end of each phase, and commit before starting the next.
- Build each step on its own branch. Once the user accepts the work, merge it into `main` locally without asking. Push only when the user asks: every push to `main` publishes the live site.
- Run the tests after changing `core`. Check visual changes at 700, 1000 and 2000 px wide, with no console errors and no network requests other than `/api/graphql`.

## Constraints
- One HTML file per effect, with inline CSS, JavaScript and SVG. Shared code is copied into each page and must stay identical, so make a shared fix in every page. No dependencies, external fonts or image files. It must work when opened from disk.
- The pages make no network requests, except to the site's own `/api/graphql` for presets. Everything but presets works without it.
- Only the server code (`api/` and `server/`) may have dependencies. Database credentials live only in Vercel's environment variables and the git-ignored `.env.local`; never in pages, commits or chat.
- Chrome is the focus for now: build and test there. Safari and Firefox come later, so use only standard features that both support, and keep fixes already made for them.
- All sound is generated in code and played with Web Audio; no audio files.
- Out of scope: plugin formats, tempo sync, MIDI, accounts and sign-in, phone layout.
- Each page keeps its effect's settings in `localStorage` (`rack:settings:<effect>`), through `createSettingsMemory`. Presets (Neo4j through `/api/graphql`) are specified in `docs/presets/`; the endpoint is built, the drawer is not.

## Architecture
- `<script id="core">` defines `Core`: `EFFECT_PARAMS` (every effect's settings) and `PARAMS` (this page's effect, the only part that differs between pages), scaling and formatting helpers, `createStore`, `createLevelMeter`, `needleAngle`, `limitSample`, the samples (`PLAYER_SAMPLES`, `renderSample`), `snapshot`, `restore`, and every effect's settings functions. It never touches the page; the tests extract it by `id` and run it in Node.
- `<script id="audio">` defines `Sound`: `createPlayerAudio`, `createMeterTap`, `createLimiter`, `createRouter`, and every effect's sound code. It uses stores and Web Audio, never the page. Each effect has one input, one output and `close()`. The router sends each sample through the effects it is routed to that are on, following `Core.planRoutes`, and removes copies once their tails are quiet.
- `<script id="ui">` holds everything that touches the page. Component names: `createKnob`, `createSlider` and `createSliderBank` (the EQ's bands), `createModeSwitch`, `createPowerSwitch`, `createMeter`, `createPlayerPanel`, `createEffectSelector`, `createSettingsMemory`. To add an effect, add its settings to `EFFECT_PARAMS`, its sound code to the audio script and its entry (with `page` and `sound`) to `EFFECTS`, in every page.
- Schedule every audio change slightly ahead (`LEAD`, `CLIP_LEAD`); Firefox clicks otherwise. Check clicks with live sound, not only offline renders.
- The sample player is shared by all effects and must not know about any of them. It has its own `PLAYER_PARAMS` and store; the keys that are down are kept (`rack:samples`), playback is not. Each page shows one effect, but has a store for every built effect and a route store (`rack:routes`); each sample plays through the effects it is routed to that are on, in signal order.
- `EFFECT_PARAMS` is the only source of each effect's labels, ranges, defaults, steps, tapers, units and ticks.
- Flow is one-way: input → store → redraw and sound. Controls never call each other.
- Drag position, text being typed and focus stay in the component, not the store.
- Meters take only a needle amplitude and a peak state, and know nothing about where they come from.
- `frame` is the only animation loop: it draws changed controls, reads the sound levels and moves the needles.

## Layout and look
- Fixed design size: a 1000 x 160 px effect unit above a 1000 x 190 px sample player. `fitPanel` scales the whole rack from 0.75 to 2; below 750 px the page scrolls sideways. No breakpoints.
- Zones are set with `--x` and `--w`, and knob diameter with `--d`. Exact positions are in section 3 of each spec.
- Use the `:root` color tokens. Amber is only for things that light up (meters and lamps); everything else is brown, black, cream or steel.
- Every effect panel shows only its VU meters: no animated windows, extra displays or level lamps (decided 2026-12-24). Ordinary lamps such as POWER, peak lamps and the player's lamps stay.
- Let the lit parts be the bold element. Keep everything else quiet: no bounce and no hover effects, except the readout underline.
- Panel light comes from above. Brushing stays fine and at most 4% opacity.
- Lettering is uppercase in the condensed font stack. Readouts use the same font with `tabular-nums` and normal-case units, and no box behind them.
- Knob ticks mark real values, placed by taper.

## Interaction (delay spec section 5, delay plan section 6)
- Knobs drag vertically: 200 screen px for full range, 1000 px with Shift. Capture the pointer, ignore the first 3 px, and add distance per movement so Shift never causes a jump.
- Drags use `fromPosition`, then `quantize`. Wheel and keys use `stepBy`, which does not snap to multiples. Typed text uses `parse`.
- Input events update the store and draw nothing. One shared `requestAnimationFrame` loop draws changed controls and moves the needles.
- Move pointers, levers and needles with `transform` only. Keep needles on a layer above the static glow, and never measure layout during a drag.
- Every control works by mouse, touch and keyboard, with visible focus, the specified ARIA roles and reduced-motion behavior.
