# Roadmap

Status: approved on 2026-12-23; steps 1-4 complete, step 5 (QUARTZ LINE) built and in review. The order in which everything agreed on 2026-12-23 gets built. Each step has its own spec and plan and is built one phase at a time, with a review after each phase.

Each step is built on its own git branch. Once the user accepts a step, it is merged into `main` locally without asking. Pushing `main` publishes the live site, so it happens only when the user asks.

| Step | What | Documents | Why here |
|---|---|---|---|
| 1 | **Kept settings**: each page remembers its knobs | `docs/presets/`, phase 1 | Small, and everything after it needs settings that survive a page switch |
| 2 | **The new sample player**: 24 square keys, up to 5 at once, the 6-position selector with on/off lamps, PLAY, STOP, CLEAR | `docs/sample-player/`, phases 1-2 | Changes the shared player on every page, so it comes before more pages are added |
| 3 | **Effects together and routing**: every effect that is on plays on any page, and each sample chooses its effects | `docs/sample-player/`, phases 3-4 | Needs kept settings and the new player |
| 4 | **SLIDE RULE**, the graphic EQ | `docs/new-effects/notes.md`, then its own spec | The simplest new sound, and it introduces sliders |
| 5 | **QUARTZ LINE**, the digital delay | as above | Reuses much of Amber Echo's code |
| 6 | **BIT DUST**, the digitizer | as above | The most new sound and visual work |
| 7 | **Presets**: database, endpoint and drawer | `docs/presets/`, phases 2-4 | Presets save samples, routes and every effect, so they come once those exist |
| Any time | **Your 16 sample files**, when you send them | `docs/sample-player/`, phase 5 | Until then, their keys show their names but are disabled |

Specs for steps 4-6 are written from the notes when each step starts. The decisions themselves are already in `docs/new-effects/notes.md`.
