# Hot Bottle rules

Shared rules are in the root `CLAUDE.md`. These apply only to the tube drive, `tube-drive.html`.

- The spec and plan are approved. Build one phase at a time and stop for review.
- The tube window is this unit's new bold element. Keep the rest of the faceplate plain.
- Tube brightness comes from the level just before the distortion, one value per side. Change it with opacity only.
- DRIVE should change character more than loudness. Recheck loudness on every clip after changing a curve.
- When DRIVE moves, whichever change lowers the level goes first (`DRIVE_FAST`, `DRIVE_SLOW`). Otherwise a big jump lets out a loud burst.
- BIAS is a constant added before the curve and cancelled after it. Changing the curve itself would click.
- Put the clean path through the same oversampling as the driven path, or MIX sounds hollow.
- Anything shared with the delay must stay identical in both pages.
