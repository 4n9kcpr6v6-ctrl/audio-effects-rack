# THE RACK: Implementation Plan

**Superseded in part (2026-12-23):** the user wants to keep a separate HTML page for each effect, so the single page below is out. Kept settings moved to `docs/presets/`. What remains to decide here is whether effects stay switched on together across pages, with on/off buttons beside the selector names. Rewrite this draft before building anything.

Builds `rack.html` as described in `spec.md` in this folder. Each phase ends with something to review, and the next starts only after your go-ahead. Interaction and the frame loop follow the delay's plan.

## State

This is the part most affected by one page, and the existing design mostly covers it:

```
echo store  ─┐
drive store ─┼─> each feeds its own panel and its own sound
spring store ┘
rack store  ───> which panel is shown
player store ──> sample and playback (unchanged)
```

- There is one store per effect, as now. Nothing merges, so settings cannot collide.
- A hidden panel keeps its store and its sound. Only its display is hidden, which is why settings stay.
- The on/off button and POWER both read and write `power` in the same store, so they cannot disagree.
- Saving listens to the stores. The controls know nothing about it.

### What has to change
| Today | In the rack |
|---|---|
| Knobs, mode levers and POWER read ranges from one page-wide `PARAMS` | They read them from the store they are given |
| Startup finds the page's only panel and connects one effect | The same steps run for each panel |
| POWER off mutes each effect | A shared bypass passes the sound around it |
| The selector opens another page and stops playback | It changes `shown` |

## Files

```
audio01/
├── rack.html              all three effects (new; becomes index.html in Phase 3)
├── index.html             unchanged until Phase 3
├── tube-drive.html        unchanged, then removed in Phase 3
├── spring-reverb.html     unchanged, then removed in Phase 3
├── docs/rack/             spec, plan and rules
└── tests/
    └── rack.test.mjs      rack tests (new)
```

While both exist, the old pages are frozen: changes go only into `rack.html`.

## Phases

### Phase 1: One page, with the selector and on/off buttons
- **Build:** `rack.html` with all three panels and their stores, the selector knob, and the three buttons linked to POWER. The sound is dry, as in the first phase of each effect.
- **Test:** settings kept while switching, no shared settings between effects, button and POWER always matching, knob directions, keyboard use, and screenshots at 700, 1000 and 2000 px wide.
- **Your review:** the buttons' size and position, and whether "bright name = shown, lamp = on" is clear.

### Phase 2: Effects playing together
- **Build:** `createBypass`, `createChain`, and the meters and tubes following their own units.
- **Test:** all eight on/off combinations, all off against the clean sample, each effect alone against its old page, loudest settings, clicks and gaps with live sound, and processor load with everything on.
- **Your review:** play GUITAR with all three on, then switch each one off and on.

### Phase 3: Saved settings and acceptance
- **Build:** saving and loading. After you accept the rack, it becomes `index.html`; the two other pages go, and the tests and documents are updated to match.
- **Test:** reload, damaged and blocked storage, section 8 of the spec, and each effect's earlier checks inside the rack.
- **Your review:** set up a sound, reload, and find it as you left it. Removing the old pages needs your go-ahead.

### Afterwards
Phase 3 of the spring reverb (moving springs) is built in the rack if it has not been done by then. If it has, it moves across with the rest of the reverb.

## Risks

| Risk | Response |
|---|---|
| Three effects at once overload the processor and the sound breaks up | Measure in Phase 2. If needed, stop feeding and disconnect effects that are off |
| The drive's path is slightly delayed, so fading to the direct path sounds hollow for a moment | Keep the fade to a few milliseconds and check it with live sound |
| The SPRING button sits close to PLAY | Check the click areas in Phase 1 at 75% scale |
| Echo and reverb build up and sound muddy together | Listen in Phase 2; lower the default MIX if needed |
| Combining the code changes an effect's sound | Compare each effect with its old page in Phase 2 |
