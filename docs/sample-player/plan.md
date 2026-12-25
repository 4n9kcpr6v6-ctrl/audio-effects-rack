# SAMPLE PLAYER: Implementation Plan

Builds `spec.md` in this folder, after kept settings (step 1 of `docs/roadmap.md`). Each phase ends with something to review, and the next starts only after your go-ahead. Work happens on the branch `sample-player`.

## Files

```
audio01/
├── index.html, tube-drive.html, spring-reverb.html   new player, selector and routing (shared code)
├── samples.js            the 16 provided sounds (phase 5)
├── samples/              your original WAV files; not published (phase 5)
├── scripts/
│   └── pack-samples.mjs  compresses samples/ into samples.js and checks the loops (phase 5)
└── tests/
    └── sample-player.test.mjs   samples, levels and routes (new)
```

## Phases

### Phase 1: 24 keys and the transport
- **Build:** the taller player, the key grid, the 8 generated 4-bar sounds, up to 5 at once with the level rule, the count readout, and PLAY, STOP and CLEAR. Using the `frontend-design` skill.
- **Test:** each sound's length, key and loop; level from 1 to 5 samples; joining in time; no clicks; keyboard use of the grid; screenshots at 700, 1000 and 2000 px wide.
- **Your review:** the look of the new player, and the 8 generated sounds.

### Phase 2: The new selector
- **Build:** the 6-position knob, the names, the dots for effects not built yet, and the on/off lamps linked to POWER. Off still silences the effect in this phase.
- **Test:** clicking each side of the knob; lamps and POWER matching on every page; keyboard use.
- **Your review:** the selector and lamps.

### Phase 3: Effects together
- **Build:** every page carries every effect's sound code. Effects that are on play in order on any page, with their kept settings. Off passes the sound through, and disconnects the effect. The audio context uses playback latency.
- **Test:** each effect on each page sounds like its own page; all combinations of on and off; no clicks; processor load with all three on, and none from effects that are off.
- **Your review:** set up the reverb, switch to the delay page, and hear both.

### Phase 4: Routing per sample
- **Build:** the corner lamps and `createRouter`: shared copies of the linear effects, one copy per sample of the drive, and unused effects disconnected.
- **Test:** each sample is heard only through its effects, and sounds the same as with separate copies; five different routes at once; copies are removed after their tails; processor load in the worst case at most 20% of a core; 60 fps while dragging.
- **Your review:** route the drums dry, the guitar through the spring, and the bass through the drive, then play them together.

### Phase 5: Your samples (whenever they arrive)
- **You:** put your 16 WAV files in `samples/`, named after their keys.
- **Build:** `pack-samples.mjs` and `samples.js`. The provided keys are enabled.
- **Test:** every loop is seamless, the right length and the same loudness; `samples.js` size; everything still works from disk.
- **Your review:** listen to each one in the player.

### Phase 6: Layout update (approved 2026-12-24, in progress)
- **Build:** in every page, the keys move to x 54, the title moves over the selector, the selector moves to (598, 104), the count readout becomes a hidden announcement, and PLAY, STOP and CLEAR become one recessed strip of three icons under the meters. Using the `frontend-design` skill. The shared code changes in `index.html` and is copied to the other five pages.
- **Test:** positions against section 3 of the spec; the transport by mouse, touch and keyboard; the announcements; a refused 6th key; every earlier player, selector and routing check; screenshots at 700, 1000 and 2000 px wide; no console errors.
- **Your review:** the new player layout and the icons.

## Risks

| Risk | Response |
|---|---|
| The processor load is higher than expected on slower computers | Shared copies, disconnected unused effects and a larger buffer are built in. If measurements need more, run only the drive's selected voice |
| Compressed audio adds silence at the start, which breaks loops | Measure each file's offset against the original WAV and store it in `samples.js`. Or use FLAC, which has no offset but is larger |
| `samples.js` is too large and slow to load | Aim for under 5 MB. Load it only when the first provided key is pressed |
| Every page gets much bigger with all effects' code | Measure; the shared-code test keeps the copies identical. A build step stays out of scope unless you decide otherwise |
| The corner lamps are too small to hit | Check the click area at 75% scale; the keyboard alternative is E |
| Generated sounds don't sound good enough | Expect a round of adjustment by ear for each in phase 1 |
