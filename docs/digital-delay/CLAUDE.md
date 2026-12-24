# QUARTZ LINE rules

Shared rules are in the root `CLAUDE.md`. These apply only to the digital delay, `digital-delay.html`.

- The spec and plan are approved (2026-12-24), and all three phases are built; phase 3 is in review. Work on the `quartz-line` branch.
- Times are note lengths at the samples' fixed 96 BPM. Never add free milliseconds or tempo sync.
- Clean and exact: no saturation, wobble or noise. That is Amber Echo's job.
- Changing TIME or FEEL crossfades between two read-outs; never glide the delay time, which would bend the pitch.
- The delay lines are one block (`LOOP_BLOCK`) short, because Chrome adds that block to any feedback loop. Keep the compensation, and recheck it in Firefox and Safari.
- Keep it linear (delays, filters and gains only), so the router can share its copies.
- The panel shows only the VU meters as lit parts: no time display.
- Its settings and sound code are in every page, identical, like every effect's.
