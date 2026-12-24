# Presets rules

Shared rules are in the root `CLAUDE.md`. These apply to kept settings, the preset drawer and the `api/` endpoint.

- The spec and plan are approved. Build in the order of `docs/roadmap.md`, one phase at a time, and stop for review after each.
- Work on the `presets` branch. Once the user accepts the work, merge it into `main` locally without asking. Push only when the user asks, because pushing `main` publishes the live site.
- The database address, username and password exist only in Vercel's environment variables and in the git-ignored `.env.local`. Never write them into a page, a commit, a log or the chat, and never ask the user to paste them.
- Only `api/` has dependencies. The pages stay self-contained and work from disk.
- The pages' `PARAMS` are the only source of the effects' settings. The server reads them from the pages; never copy them into `api/`.
- The server enforces every limit and check. The drawer only shows them.
- Every query and mutation is limited to the visitor in `X-Visitor-Id`.
- Limit checks and writes go in one transaction.
- Tests use marked visitor IDs and remove their data. Never delete real presets in a test.
- Loading a preset goes through the stores, never straight to the sound: the effect's settings and the player's samples. It never changes POWER.
- Cards are cream paper; amber is still only for lights.
- Shared page code stays identical in every page.
