# HOT BOTTLE: Implementation Plan

Builds `tube-drive.html` as described in `spec.md` in this folder. Each phase ends with something to review, and the next starts only after your go-ahead. State, scaling, the frame loop and interaction follow sections 4-6 of the delay's plan.

## Files

```
audio01/
├── index.html                   the tape delay
├── tube-drive.html              the tube drive (new)
├── docs/
│   ├── tape-delay/
│   └── tube-drive/              spec, plan and rules for this effect
└── tests/
    ├── core.test.mjs            delay tests
    └── tube-drive.test.mjs      drive tests (new)
```

Each page is complete in itself, so shared code exists twice. A test compares the shared functions in both pages and fails if they drift apart.

## Phases

### Phase 1: Panel and controls (complete)
- **Build:** `tube-drive.html` from the delay's shared parts, with the new parameters, zones, lettering and an unlit tube window. Two small changes to the delay page, with no visible effect, let both pages share code: the lever accepts any parameter, and the limiter curve gets its own section. The player works, but the sound is still clean.
- **Test:** parameter and scaling tests, the shared-code test, every input method, and screenshots at 700, 1000 and 2000 px wide.
- **Your review:** the name, the layout and the tube window.

### Phase 2: The drive (complete)
- **Build:** `shapeSample`, `driveSettings` and `createDriveAudio`, with every control connected.
- **Test:** harmonics, loudness across DRIVE, MIX at 50%, worst-case level, and clicks with live sound.
- **Your review:** play every clip through each voice. Expect a round of adjustment by ear.

### Phase 3: Effect selector (complete)
Moved ahead of the tubes, and changed from two keys to a knob, at the user's request.
- **Build:** the selector knob on both pages.
- **Test:** switching by knob, name, keyboard and the Back button, from disk, and the delay's earlier checks.
- **Your review:** the look and feel of the knob.

### Phase 4: Glowing tubes and acceptance (complete)
- **Build:** tube glow that follows each side, warm-up, power off and reduced motion.
- **Test:** GUITAR lights the left tube more and KEYS the right; both rest in silence; 60 fps while dragging.
- Then the full checklist: section 8 of the spec, plus all the delay's earlier checks, in Chrome. Firefox and Safari follow later.
- **Your review:** the strength and movement of the glow, and the finished pair.

## Risks

| Risk | Response |
|---|---|
| The tube window crowds the meters | Judge it in Phase 1, before adding the glow |
| Loudness jumps between voices | Measure each voice on every clip and set its level from that |
| Browsers delay oversampled sound differently | Send the clean signal through an identical, undistorted stage, and measure the result |
| A fix is made in only one page | The shared-code test fails |
