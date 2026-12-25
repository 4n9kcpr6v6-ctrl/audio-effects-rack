# BIT DUST rules

Shared rules are in the root `CLAUDE.md`. These apply only to the digitizer, `bit-dust.html`.

- The spec and plan are approved (2026-12-24). Build one phase of `plan.md` at a time on the `bit-dust` branch, ask to commit at the end of each, and stop for review.
- The sample-by-sample code lives in `core` as `createDigitizer`, self-contained, so the tests run it in Node and the worklet is built from the same code. Never keep a second copy of the DSP.
- The worklet module comes from a `data:` URL made in the page: no separate file and no network request. Not a `Blob` URL: Chrome refuses those from a page opened from disk.
- One processor for both sides: random glitches always hit left and right together.
- It distorts, so the router gives it one copy per sample (`linear: false`).
- Every glitch starts and ends with a fade; no control, glitch or POWER change may click.
- The panel shows only the VU meters as lit parts: no display or animated window.
- Its settings and sound code are in every page, identical, like every effect's.
