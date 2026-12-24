# SLIDE RULE: Implementation Plan

Builds `graphic-eq.html` as described in `spec.md` in this folder, on the `slide-rule` branch. Each phase ends with something to review, and the next starts only after your go-ahead. State, scaling, the frame loop and interaction follow sections 4-6 of the delay's plan.

## Files

```
audio01/
├── index.html, tube-drive.html, spring-reverb.html   gain the EQ's settings, sound and lamp
├── graphic-eq.html              the graphic EQ (new)
├── vercel.json                  publishes the new page
├── docs/graphic-eq/             spec, plan and rules for this effect
└── tests/
    └── graphic-eq.test.mjs      EQ tests (new); shared.test.mjs covers four pages
```

## Phases

### Phase 1: Panel and sliders (complete)
- **Build:** `graphic-eq.html` from the shared parts, with `EFFECT_PARAMS.eq`, the zones and lettering, `createSlider` and `createSliderBank` with every input and the shared readout, the RANGE lever and OUT. The selector's EQ position becomes a link on every page. The sound still passes through clean.
- **Test:** parameter and scaling tests (positions, RANGE, steps, typing), the shared-code test over four pages, every slider input by mouse, touch and keyboard, the detent, screenshots at 700, 1000 and 2000 px, and accessibility.
- **Your review:** the look and feel of the sliders: cap, slot, ticks, detent and drag speed. They are cheapest to change now.

### Phase 2: The EQ (complete)
- **Build:** `EQ_BANDS`, `eqSettings` and `createEqAudio` with proportional width, in every page, and the EQ as a linear effect in the router.
- **Test:** flat at 0; each band's peak and its neighbours'; RANGE halves the curve; no clicks with live sound; the router shares EQ copies; worst-case load with four effects.
- **Your review:** play every sample through bold and gentle curves. Expect a round of adjustment by ear.

### Phase 3: Acceptance (built, in review)
- **Build:** fixes from the full checklist; the README, roadmap and root `CLAUDE.md` updated.
- **Test:** section 8 of the spec, and every page's earlier checks, in Chrome.
- **Your review:** the finished unit.

## Risks

| Risk | Response |
|---|---|
| Fifteen sliders are fiddly at 75% scale | Each slider's click area is its whole column; check it at 75% in phase 1 |
| Neighbouring bands add up to bumps between them | Proportional width keeps small moves broad; measure the curve of neighbouring boosts in phase 2 |
| Big boosts drive the limiter hard | OUT makes up, and a shared readout shows the band; consider an automatic level only if review asks for it |
| Range-dependent steps don't fit the shared `stepBy` and `quantize` | Do the step arithmetic in actual decibels in `createSlider`, keeping the shared helpers unchanged |
| A fix is made in only some pages | The shared-code test fails |
