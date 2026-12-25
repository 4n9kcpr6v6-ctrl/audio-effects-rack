# BIT DUST: Implementation Plan

Builds `bit-dust.html` as described in `spec.md` in this folder, on the `bit-dust` branch. Each phase ends with something to review; I ask to commit it, and the next starts only after your go-ahead. State, scaling, the frame loop and interaction follow sections 4-6 of the delay's plan.

## Files

```
audio01/
├── index.html, tube-drive.html, spring-reverb.html,
│   graphic-eq.html, digital-delay.html   gain the digitizer's settings, sound and lamp
├── bit-dust.html                  the digitizer (new)
├── vercel.json                    publishes the new page
├── docs/bit-dust/                 spec, plan and rules for this effect
└── tests/
    └── bit-dust.test.mjs          digitizer tests (new); shared.test.mjs covers six pages
```

## Phases

### Phase 1: Panel and controls (complete)
- **Build:** `bit-dust.html` from the shared parts, with `EFFECT_PARAMS.bits`, RATE's relative steps and kHz readout in the shared helpers, the zones and lettering, and all seven knobs. The selector's BITS position becomes a link on every page. The sound still passes through clean.
- **Test:** parameter tests (ranges, RATE's steps, readouts and typing), the shared-code test over six pages, every input on every knob, screenshots at 700, 1000 and 2000 px, and accessibility.
- **Your review:** the name, the layout and how RATE feels to turn.

### Phase 2: The digitizer (complete)
- **Build:** `createDigitizer` in `core` (noise and gate, sample-and-hold, bits, filter), the worklet built from it, `bitDustSettings` and `createBitDustAudio` with MIX, OUT and POWER, in every page and one copy per sample in the router. RANDOM is still inactive.
- **Test:** in Node: transparency at 16 bits and 48 kHz, the error per bit, folding and FILTER's attenuation, the hiss level and gate times. In Chrome: the same through the real worklet, no clicks with live sound, loading from disk with no network request, and worst-case load with six effects.
- **Your review:** play every sample through it and sweep BITS and RATE. Expect a round of adjustment by ear.

### Phase 3: RANDOM (complete)
- **Build:** the wandering rate and the four glitches, seeded, with their fades.
- **Test:** in Node, with a fixed seed: nothing at 0%, only wandering up to 33%, glitch counts at 50% and 100%, both sides together, and no step larger than the music's own at any glitch edge, beyond what a 2 ms crossfade makes. In Chrome: no clicks with live sound.
- **Your review:** RANDOM from 0 to 100% on a few samples. Expect to adjust how often and how strong.

### Phase 4: Acceptance (built, in review)
- **Build:** fixes from the full checklist; the README, roadmap and root `CLAUDE.md` updated.
- **Test:** section 8 of the spec, and every page's earlier checks, in Chrome.
- **Your review:** the finished unit. Once you accept it, I merge it into `main` locally.

## Risks

| Risk | Response |
|---|---|
| An AudioWorklet module will not load from disk | A `Blob` URL failed from `file://` in phase 2 (no origin); a `data:` URL made in the page works |
| The worklet adds latency or a gap when a copy starts | Copies pass the dry sound until the module is ready, then fade in; measure the start in phase 2 |
| Five JavaScript worklets cost too much | Measure in phase 2; keep the inner loop free of allocation; the limit is 25% of a core with all six effects |
| Glitches click | Every glitch edge has a 2 ms fade; a test looks for steps larger than the music's own |
| Relative RATE steps break another knob | They apply only to a parameter that asks for them; every knob's tests and checks run again |
| A fix is made in only some pages | The shared-code test fails |
