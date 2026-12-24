# QUARTZ LINE: Implementation Plan

Builds `digital-delay.html` as described in `spec.md` in this folder, on the `quartz-line` branch. Each phase ends with something to review; I ask to commit it, and the next starts only after your go-ahead. State, scaling, the frame loop and interaction follow sections 4-6 of the delay's plan.

## Files

```
audio01/
├── index.html, tube-drive.html, spring-reverb.html, graphic-eq.html   gain the delay's settings, sound and lamp
├── digital-delay.html             the digital delay (new)
├── vercel.json                    publishes the new page
├── docs/digital-delay/            spec, plan and rules for this effect
└── tests/
    └── digital-delay.test.mjs     delay tests (new); shared.test.mjs covers five pages
```

## Phases

### Phase 1: Panel and controls (complete)
- **Build:** `digital-delay.html` from the shared parts, with `EFFECT_PARAMS.delay`, `NOTE_LENGTHS` and `delaySeconds`, the zones and lettering, the stepped TIME knob with its note and milliseconds readout, FEEL and the five small knobs. The selector's DELAY position becomes a link on every page. The sound still passes through clean.
- **Test:** parameter and timing tests (all 18 times, readouts, typing), the shared-code test over five pages, every input on TIME, screenshots at 700, 1000 and 2000 px, and accessibility.
- **Your review:** the name, the layout and the feel of TIME's clicks.

### Phase 2: The delay (complete)
- **Build:** `digitalDelaySettings` and `createDigitalDelayAudio`: two read-outs with the crossfade, TONE in the feedback loop, the STEREO blend from centred to ping-pong, and MIX. In every page, and linear in the router.
- **Test:** repeats exactly on time for all 18 combinations; feedback ratios; TONE at 100% unfiltered; STEREO at 0, 50 and 100%; crossfades with no click or pitch change, with live sound; shared copies; worst-case load with five effects.
- **Your review:** play every sample with a few times and feels, and change TIME while it plays. Expect a round of adjustment by ear.

### Phase 3: Acceptance (built, in review)
- **Build:** fixes from the full checklist; the README, roadmap and root `CLAUDE.md` updated.
- **Test:** section 8 of the spec, and every page's earlier checks, in Chrome.
- **Your review:** the finished unit. Once you accept it, I merge it into `main` locally.

## Risks

| Risk | Response |
|---|---|
| Several quick TIME changes overlap their crossfades | Queue the change: start the next crossfade when the current one ends, always to the latest value |
| Long times and four copies need a lot of delay memory | 3.75 s of stereo at 48 kHz is under 3 MB per read-out; measure memory with four copies |
| Ping-pong at high FEEDBACK builds up on one side | Keep the loop's total gain at FEEDBACK whatever STEREO is, and test 95% at every STEREO setting |
| A stepped knob doesn't fit the shared drag code | Add the mode inside `createKnob`, so every page keeps one knob component |
| A fix is made in only some pages | The shared-code test fails |
