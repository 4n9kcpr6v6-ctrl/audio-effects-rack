# Sample player rules

Shared rules are in the root `CLAUDE.md`. These apply to the shared player, the selector, effects playing together and routing.

- The spec and plan are approved. Build in the order of `docs/roadmap.md`, one phase at a time, and stop for review after each.
- Work on the `sample-player` branch. Once the user accepts the work, merge it into `main` locally without asking; push only when asked.
- The player and selector are shared code: identical in every page.
- `EFFECTS` is the only list of effects, their order and their selector positions.
- The player never knows any effect's settings. It only routes samples to effects by ID.
- `power` is the effect's on/off setting. Do not add a second flag. Off passes the sound through unchanged.
- Each effect has one store, shared by every copy. Never create per-sample settings.
- Linear effects (EQ, digital delay, Amber Echo, spring) share copies whenever the rest of the route matches; only the drive and digitizer get one copy per sample. Disconnect anything off or unrouted. Measure the worst-case load after changing routing.
- Every sample is a 10-second loop at 96 BPM in A minor, following one clock.
- At most 5 samples at once, each at 1/sqrt(n). Changes glide, never jump.
- Generated sounds are made only when first needed. Provided sounds live only in `samples.js`; the WAV originals in `samples/` are never published.
- Check clicks and processor load with live sound, with all effects on.
