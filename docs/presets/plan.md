# PRESETS: Implementation Plan

Builds kept settings and the preset drawer as described in `spec.md` in this folder. Each phase ends with something to review, and the next starts only after your go-ahead.

The work happens on a git branch, `presets`, so the live site stays as it is until you accept the result. Vercel builds each push to that branch as a preview at its own address, which only you can open.

## Files

```
audio01/
├── *.html (six pages)        kept settings, checkPreset and the drawer (shared code)
├── api/graphql.js            the endpoint; Vercel publishes every file in api/
├── server/                   endpoint.js, effects.js, presets.js, limits.js, database.js
├── scripts/
│   ├── dev.mjs               runs the pages and the endpoint on the Mac, reading .env.local
│   └── setup-database.mjs    creates the constraints and the six effects
├── package.json              dependencies for the server only
├── .env.example              the variable names, without values
├── .gitignore                adds .env.local and node_modules
├── vercel.json               installs dependencies and includes a page in the function
└── tests/
    ├── presets.test.mjs      snapshot, restore and checkPreset
    ├── limits.test.mjs       the limit rules
    ├── endpoint.test.mjs     request protection, without a database
    └── api.test.mjs          the endpoint against the database; skipped without .env.local
```

## What you do yourself

These steps involve your accounts and the database password, so they are yours. I will give step-by-step instructions at the start of Phase 2.

1. Create a free Neo4j AuraDB database at console.neo4j.io and download its credentials file.
2. Copy the address, username and password into `.env.local` on your Mac, using `.env.example` as the pattern.
3. Add the same three values in Vercel under **Settings → Environment Variables**, for Production and Preview.

Never paste the password into the chat.

## Phases

### Phase 1: Kept settings (complete)
- **Build:** `snapshot`, `restore` and `createSettingsMemory` on all three pages. No network and no database yet.
- **Test:** each page keeps its own settings across switching and reloading; damaged and blocked storage; the shared-code test; every page's earlier checks.
- **Your review:** set up each effect, switch between them and reload.

### Phase 2: Database and endpoint (built; waiting for the Aura database)
Built and tested on 2026-12-25 against a temporary Neo4j on the Mac. Left to do: create the Aura database, run `npm run setup-database` and the tests against it, and check the function on a Vercel preview.
- **You:** create the database and the variables, as above.
- **Build:** `api/`, `server/`, `checkPreset`, the limits, `scripts/setup-database.mjs` and `scripts/dev.mjs`.
- **Test:** every query and mutation; each limit, including two saves at the same moment; a second visitor cannot see or change the first one's presets; invalid input sent directly; oversized and too-deep requests. Test data uses visitor IDs marked as tests and is removed afterwards.
- **Your review:** I show the graph in the Aura console and a few example requests. Nothing changes on the pages yet.

### Phase 3: The drawer
- **Build:** the drawer front, tray, filters and cards, using the `frontend-design` skill, connected to the endpoint.
- **Test:** every action and message, with the endpoint simulated in the browser tests, so no real presets are needed; keyboard use; accessibility scan; screenshots at 700, 1000 and 2000 px wide; 60 fps while the drawer moves and knobs turn.
- **Your review:** the look of the cards and drawer, and whether saving and loading feel right. Expect a round of adjustments.

### Phase 4: Live and acceptance
- **Build:** fixes from section 8 of the spec; updates to the README and `CLAUDE.md`.
- **Test:** section 8 on the Vercel preview, then every page's earlier checks.
- **Your review:** try it on the preview. Once you accept it, I merge `presets` into `main` locally; it is published when you ask me to push.

## Risks

| Risk | Response |
|---|---|
| Aura's free database pauses after a few days without use | The drawer shows "unavailable" and the pages keep working; check the current rules when creating it, and resume it from the Aura console |
| Free AuraDB allows only one database, so tests share it with real presets | Test data uses marked visitor IDs and its own site day, both removed after each run, so test saves don't count toward the site limit |
| Vercel does not build `api/` alongside the copied pages | Check with the first preview in Phase 2; adjust `vercel.json` if needed |
| Someone fills the database with fake visitor IDs | The site-wide daily limit, and a way to delete presets in bulk if needed |
| Loading a preset jumps the sound | Changes go through the store and the usual smoothing; checked with live sound |
| The drawer crowds the page at 75% scale | Checked with screenshots in Phase 3 |
| The pages gain a network dependency | Presets are optional: with no endpoint, everything else works |
