# LONG COIL: Implementation Plan

Builds `spring-reverb.html` as described in `spec.md` in this folder. Each phase ends with something to review, and the next starts only after your go-ahead. State, scaling, the frame loop and interaction follow sections 4-6 of the delay's plan.

## Files

```
audio01/
├── index.html                    the tape delay
├── tube-drive.html               the tube drive
├── spring-reverb.html            the spring reverb (new)
├── docs/
│   └── spring-reverb/            spec, plan and rules for this effect
└── tests/
    ├── shared.test.mjs           compares the shared code in every page (new; moved out of the drive's tests)
    └── spring-reverb.test.mjs    reverb tests (new)
```

## Phases

### Phase 1: Panel, controls and selector (complete)
- **Build:** `spring-reverb.html` with its parameters, zones, lettering and still springs, and the selector's third position on every page. Seconds become a supported unit in the shared code. The player works, but the sound is dry.
- **Test:** parameters, the shared-code test across three pages, every input method, switching between all three effects, and screenshots at 700, 1000 and 2000 px wide.
- **Your review:** the name, the layout, the spring window and the selector.

### Phase 2: The springs' sound (complete)
- **Build:** `renderSpring`, `reverbSettings` and `createReverbAudio`, with every control connected.
- **Test:** decay time, echo spacing, sweep, stereo difference, worst-case level, and clicks with live sound.
- **Your review:** DRUMS and GUITAR show springs best. Expect a round or two of adjustment by ear; this is the hardest of the three sounds to get right.

### Phase 3: Moving springs and acceptance (complete)
- **Build:** springs that shake with the reverb, the bulb, power off and reduced motion.
- **Test:** GUITAR shakes the left spring more and KEYS the right; both settle after STOP; 60 fps while dragging. Then section 8 of the spec and the other pages' earlier checks, in Chrome.
- **Your review:** the movement, and the finished unit.

## Risks

| Risk | Response |
|---|---|
| It sounds like a room or a metal pipe, not springs | Adjust the sweep and spacing by measurement first, then by your ear, before any animation |
| Renewing the spring sound interrupts dragging | Prepare each tank once and only reshape it for DECAY; renew less often if frames drop |
| The moving springs distract from the meters | Keep the movement small and the springs dim; judge it in Phase 3 |
| Three names crowd the selector | Check it in Phase 1 at 75% scale |
| A fix is made in only one page | The shared-code test compares every page |
