# Amber Echo rules

Shared rules are in the root `CLAUDE.md`. These apply only to the tape delay, `index.html`.

- Phases 1-9 of `plan.md` are complete. Phase 10 awaits the user's review.
- `delaySettings` turns knob values into numbers for the sound; `createDelayAudio` applies them.
- The meters are the one bold element.
- FEEDBACK stops at 95% but uses the same 0-100 dial as the other percent knobs, so its ticks line up.
- Keep maximum feedback below 100%, or the echoes may never die away.
- Chrome and WebKit add 128 samples to each trip round the echo loop. This is known and within the spec's tolerance.
- Turning power on loads blank tape, which fades in. An abrupt start would click in the echo.
- Sound adjustments to consider are in `tuning.md`.
