# Rack rules

Shared rules are in the root `CLAUDE.md`. These apply to keeping effects switched on together across the separate pages.

- Parked. The user wants to keep separate pages, so the draft's single page is out; rewrite it first. The spec and plan are drafts. Write no application code until the user approves them.
- Build one phase at a time and stop for review. Do not remove the single-effect pages without the user's go-ahead.
- Each effect has its own store. Never merge them: `mix`, `tone`, `output` and `power` exist in more than one.
- Controls take their parameters from the store they are given, never from a page-wide table.
- The on/off button and POWER are one setting, `power`. Do not add a second flag.
- Off means the sound passes through unchanged, never silence.
- Sound order is drive, echo, spring, then one limiter.
- Hiding a panel must not affect its sound or settings. Skip drawing for hidden panels.
- Bright name = shown. Lit lamp = on. Keep the two separate.
- Kept settings are specified in `docs/presets/`; build on them rather than adding a second way to save.
