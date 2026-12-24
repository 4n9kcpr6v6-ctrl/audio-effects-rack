# Hot Bottle rules

Shared rules are in the root `CLAUDE.md`. These apply only to the tube drive, `tube-drive.html`.

- All phases of `plan.md` are complete.
- The tube window was removed on 2026-12-24. Don't add it back without asking; the meters are the lit element, and the rest of the faceplate stays plain.
- DRIVE should change character more than loudness. Recheck loudness on every clip after changing a curve.
- When DRIVE moves, whichever change lowers the level goes first (`DRIVE_FAST`, `DRIVE_SLOW`). Otherwise a big jump lets out a loud burst.
- BIAS is a constant added before the curve and cancelled after it. Changing the curve itself would click.
- Put the clean path through the same oversampling as the driven path, or MIX sounds hollow.
- Anything shared with the delay must stay identical in both pages.
