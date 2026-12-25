# Sample Player, Effects Together and Routing: Specification

Status: approved on 2026-12-23; phases 1-4 complete (steps 2 and 3 of `docs/roadmap.md`, 2026-12-24); phase 5 waits for the provided samples. Phase 6, the layout update from the interview on 2026-12-24, was approved on 2026-12-24, and is built and in review. Written from the interview with the user. It replaces the player in section 9 of `docs/tape-delay/spec.md` and an earlier single-page draft, now removed.

## 1. Overview

The shared sample player on every page becomes a larger unit:

- **24 square sample keys** in three rows by family, up to 5 playing at once, all in time.
- **A new effect selector**: one large knob with 6 positions, and a lamp beside each effect name that switches it on and off.
- **Effects together**: on any page, every effect that is on plays.
- **Routing per sample**: each sample chooses which effects it goes through.
- **PLAY, STOP and CLEAR** as three icons in one recessed strip under the VU meters (phase 6; before it, a column of three buttons).

The pages stay separate HTML files.

### Goals
- Build a mix from up to 5 samples, each going through its own choice of effects.
- Set up an effect on one page, and keep hearing it while adjusting another.
- Keep the level steady however many samples play.

### Non-goals
Uploading samples, a volume for each sample, different effect settings for each sample, changing the effect order, keeping playback going across page switches, and a phone layout.

### Technical constraints
- Each page still works when opened from disk.
- The 8 generated sounds are made in code. The 16 provided sounds are in one shared file, `samples.js`, loaded with a script tag, so they also work from disk. This bends the one-file rule for samples only.
- Every page carries the sound code of every effect, kept identical by the shared-code test.

## 2. Parameters

### Player store
| ID | Values | Default | Kept between pages |
|---|---|---|---|
| `samples` | Up to 5 sample IDs | none | Yes (agreed on 2026-12-24) |
| `playing` | on, off | off | No |
| `routes` | For each sample, the effects it goes through | Every sample goes through none | Yes |

### Effect stores
Unchanged, except that `power` now means "on": off passes the sound through unchanged. Each effect's settings, including `power`, are kept between pages (step 1 of the roadmap).

### The 24 samples
G = generated in code; F = provided file. Every sample is a 4-bar loop at 96 BPM, exactly 10 seconds, in A minor.

| Row | Keys |
|---|---|
| Rhythm | KICK + SNARE (G), HI-HATS (G), SHAKER (G), CLAPS (G), BREAKBEAT (F), BRUSHES (F), CONGAS (F), TAMBOURINE (F) |
| Bass and guitar | SYNTH BASS (G), PICKED GUITAR (G), ELECTRIC BASS (F), UPRIGHT BASS (F), CLEAN CHORDS (F), FUNK GUITAR (F), SLIDE GUITAR (F), ACOUSTIC (F) |
| Keys and textures | E-PIANO (G), PAD (G), PIANO (F), ORGAN (F), STRINGS (F), BRASS (F), VOCAL (F), TAPE HISS (F) |

KICK + SNARE, HI-HATS, PICKED GUITAR and E-PIANO grow from today's clips; the others are new. Provided keys whose file has not arrived are shown but disabled.

## 3. Layout

The player becomes **1000 x 190 px**, 4 px below the effect unit, so the rack is 1000 x 354 px.

| Element | x range | y range | Detail |
|---|---|---|---|
From phase 6 (agreed 2026-12-24): the title moves over the transport, the keys move left into its place, and the transport lines up with the VU meters above (x 724-956).

| Element | x range | y range | Detail |
|---|---|---|---|
| Sample keys | 54-472 | 18-171 | 3 rows of 8 keys, 47 x 47 px, 6 px apart |
| `SAMPLE PLAYER` | 724-956 | centred at 52 | Centred over the transport strip (moved there from over the selector, 2026-12-24) |
| Effect selector | 472-724 | 34-190 | A 64 px knob centred at (598, 104), with 6 positions |
| Transport strip | 724-956 | 71-118 | One recessed strip, the width of both meters, lined up with the middle row of keys. Three areas of equal width, side by side: play, stop, eject (CLEAR) |
| Key count | none | none | Not shown. Screen readers hear each change, such as "3 of 5 samples" |

- Each icon is about 16 px, printed in `--ink` like the panel lettering, centred in its area. Thin engraved lines divide the three areas.
- The play area has a small lamp to the right of its icon, lit while playing, as PLAY's lamp was. The icons themselves never light.
- The strip reads as one area with icons, like a tape deck's transport, not as three raised buttons: no caps, no bevel and no shadow under each part.

Before phase 6 the count readout sat at 54-150 under the title, the keys at 150-568, the selector at 572-786 centred at (679, 95), and PLAY, STOP and CLEAR were stacked buttons at 796-956.

### Sample keys
- Each key's name is printed in at most two lines, 8 px, centred.
- Each key has a lamp-button in its top right corner, 8 px across, with an 18 x 18 px click area.

### Selector positions
In the effect order, clockwise from bottom left, so the dial reads like the signal path:

| Angle | Name | Built |
|---|---|---|
| -150° | EQ | yes (step 4) |
| -90° | DRIVE | yes |
| -30° | BITS | step 6 |
| 30° | DELAY | step 5 |
| 90° | ECHO | yes |
| 150° | SPRING | yes |

- Names sit 60 px from the centre, outside the knob, with their on/off lamp on the outer side (left of names on the left, right of names on the right).
- A position whose effect is not built yet shows a small printed dot instead of a name, and the knob skips it.

## 4. Visual design

- The keys are the same dark Bakelite as today's keys, scaled to squares.
- A corner lamp lit amber means the sample goes through the effect on this page. A key that is down drops into its slot, as now.
- The on/off lamps beside the names match the POWER lamp: amber when on, `--amber-off` when off, with the same warm-up and fade.
- When a 6th key is refused, its name brightens to `--ink` for 600 ms and it stays up; the announcement says why (before phase 6 the count readout brightened). The five keys down are already lit `--ink`, so brightening them would show nothing.
- Pressing an area of the transport strip darkens that area slightly while it is held; nothing else moves.
- The selector knob is the existing chicken-head pointer, enlarged.

## 5. Interaction

### Sample keys
- Pressing a key toggles that sample. With 5 down, a 6th does nothing, and its name brightens for a moment.
- Pressing a key's corner lamp toggles whether that sample goes through the effect on this page. It does not change whether the sample plays.
- CLEAR releases every key. Routes are kept.
- By keyboard, the keys are one grid with one tab stop. The arrow keys move between keys, Space or Enter toggles the sample, and E toggles its route. Each key is announced with its name, whether it is playing, and whether it goes through this effect.

### Selector
- Clicking a name, or the side of the knob nearest a name, opens that effect's page. Clicking where the knob already points does nothing.
- Clicking a lamp switches that effect on or off without changing page. It is the same setting as that panel's POWER.
- The names are a radio group with one tab stop and the arrow keys. Each lamp is a switch, named "Echo on" for example.
- An arrow key opens the next or previous built effect's page, wrapping round, and the focus is back on the selector when the new page opens.
- On every page, a lamp for another effect reads and writes that effect's kept settings, so it matches POWER on that effect's page. Pages open in other tabs follow the change.

### Transport
- Play and stop work as before. Clear releases every key.
- The three areas are buttons named Play, Stop and Clear for screen readers, each its own tab stop with visible focus, in the order play, stop, clear. Each has a tooltip with its name.
- Each change in the number of keys down is announced politely, such as "3 of 5 samples"; a refused 6th key is announced as "5 of 5 samples, release one to add another".
- Switching pages stops playback. The new page keeps every setting, the keys that are down, every key route and on/off state, but starts stopped.

## 6. Meters

Each unit's meters measure that unit's output: the samples routed through it, after it. With nothing routed through it, or with it off, the needles rest.

## 7. Code structure

| Part | Responsibility |
|---|---|
| `PLAYER_SAMPLES` | The 24 samples: ID, label, row, and whether generated or provided |
| `renderSample` | Generates one of the 8 sounds, only when first needed |
| `loadProvidedSamples` | Decodes the sounds in `samples.js` |
| `EFFECTS` | Every effect: ID, name, selector label, angle, page, and its sound code |
| `EFFECT_PARAMS` | Every effect's settings, on every page; each page shows one of them as `PARAMS` |
| `routeParams`, `planRoutes` | The route store's switches, and which copies of the effects a set of routes needs and how they connect: pure, so the tests run it in Node |
| `createRouter` | Builds the routing described in section 9: per-sample copies of effects that distort, shared copies of the others, and connects and disconnects them as samples and routes change. Every connection fades in and out; a copy no longer used rings out and is removed below -60 dB |
| `createSampleGrid`, `createEffectSelector`, `createTransport` | The player's controls |

## 8. Acceptance criteria

### Player
- [x] 24 keys in three rows; up to 5 play at once, all in time; a 6th is refused with the hint.
- [x] The loudness of the mix stays within 3 dB whether 1 or 5 samples play.
- [x] CLEAR releases every key without a click.
- [x] Every key works by mouse, touch and keyboard, including its route. Touch was tested as pointer clicks, not on a touch device.

### Effects and routing
- [x] Each sample is heard only through the effects it is routed to, in the fixed order.
- [x] Off passes the sound through unchanged; switching makes no click.
- [x] An effect switched on and set up on one page is heard, with the same settings, on every other page.
- [x] Lamps and POWER always match.
- [x] Five samples with five different routes, and every effect on, play without dropouts at 60 fps in Chrome.
- [x] In that worst case the audio uses at most 20% of one core on the development Mac (measured offline), and an effect that is off or unrouted uses none.

### Delivery
- [x] Every page passes its earlier checks, and works from disk.
- [x] No console errors or network requests.

## 9. Audio

### Level
- Every sample is prepared at the same perceived loudness, about -24 LUFS (an approximation of the broadcast measure, ITU-R BS.1770), with peaks no higher than -6 dBFS. Sounds at equal loudness peak at different levels: the generated ones peak between about -15 dBFS (PAD) and -6 dBFS (HI-HATS, CLAPS). A sample whose peaks would pass -6 dBFS is set quieter instead; the claps sit about 2.5 dB below the rest. Agreed with the user on 2026-12-23, in place of "peaks around -10 dBFS".
- With n samples playing, each plays at 1/sqrt(n): 2 samples at -3 dB, 5 at -7 dB. Changes glide over about 50 ms.
- The limiter at the end stays.

### Timing
- All samples follow one clock. A key pressed while playing starts at the current point in the loop, so it stays in time.

### Routing
- Each sample passes only through the effects it is routed to, in the order EQ, drive, digitizer, digital delay, Amber Echo, spring reverb.
- Every copy of an effect follows that effect's one store, so it sounds the same wherever it is used.

### Keeping the processor load low
A demo must never stutter on a slower computer. Measured on the development Mac (Apple M4 Pro), one copy of Amber Echo uses 0.4% of a core, Hot Bottle 1.7% and Long Coil 1.7-3.7%, depending on DECAY. Five full copies of each would use about 33%, so:

1. **Effects that only scale and add the sound share copies.** The EQ, the digital delay, Amber Echo and the spring reverb are linear: one copy processing several samples sounds exactly like separate copies, as long as their outputs go to the same place. So samples share a copy of such an effect whenever the rest of their route is the same. The reverb is always last, so there is only ever one. Amber Echo needs at most two (with and without the reverb after it), and the digital delay at most four.
2. **Effects that distort get one copy per sample.** Mixing before distortion would change the sound, so the drive and the digitizer run once for each sample routed to them: at most 5 each.
3. **Unused effects use nothing.** An effect that is off, or has no playing sample routed to it, is disconnected. A copy is removed once its echoes or reverb have faded below -60 dB. Switching an effect off or on crossfades over 50 ms.
4. **A larger audio buffer.** The audio context asks for playback latency (`latencyHint: 'playback'`), which leaves more room in busy moments. Knob changes may answer a few hundredths of a second later.
5. **New effects are light by design.** SLIDE RULE uses built-in filters, QUARTZ LINE the built-in delay, and BIT DUST a small AudioWorklet.

Expected worst case, with all six effects and five different routes: about 12-14% of a core on the development Mac. Running only the drive's selected voice could save more, and is kept in reserve in case the measurements need it.

### Provided samples
- Provided as WAV, stereo, 44.1 or 48 kHz, looping with no silence at either end.
- They are compressed for `samples.js` with Apple's `afconvert`, then checked to loop without a gap or click.
