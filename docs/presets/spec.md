# Presets and Kept Settings: Specification

Status: approved on 2026-12-23; phase 1 (kept settings) complete; phases 2-4 come at step 7 of `docs/roadmap.md`. Written from the interview with the user.

## 1. Overview

Two related features for every effect page:

1. **Kept settings.** Each page remembers its knob positions in the browser, so they are still there after switching pages or reloading.
2. **Presets.** People can save the current settings as a named preset, then browse, filter, load, edit and delete their presets. Presets are stored in a Neo4j AuraDB graph database, through one GraphQL endpoint, `/api/graphql`, running as a Vercel serverless function.

Presets appear in a drawer that slides out of the rack, below the sample player, styled as a studio recall card file.

This is also a portfolio piece: it should show Neo4j and GraphQL clearly to potential employers.

### Goals
- Settings survive page switches and reloads, without any click.
- Any visitor can save up to 5 presets, without signing in, and see only their own.
- Presets work for all three effects, and for effects added later without changing the database.
- The database password never leaves the server.
- The pages still work opened from disk; only presets need the live site.

### Non-goals
Accounts and sign-in, sharing presets with other people, presets that follow a visitor to another browser or computer, effects staying on together across pages (still undecided, see section 10), and a phone layout.

### Technical constraints
- The effect pages stay separate, self-contained HTML files with no dependencies. Their only network request is to `/api/graphql` on the same site.
- Only the serverless function in `api/` has dependencies, installed by npm on Vercel.
- The database's address, username and password are Vercel environment variables, and on the Mac a git-ignored `.env.local`. Never in the pages, GitHub or chat.

## 2. Data

### Kept settings (browser only)
| Key in `localStorage` | Holds |
|---|---|
| `rack:settings:<effect>` | Every parameter of that effect, including POWER |
| `rack:visitor` | This browser's random visitor ID, created the first time presets are used |

- Settings are saved 300 ms after the last change, and when the page closes.
- On load, each saved value goes through the same checks as typed input. Missing or invalid values keep their default.
- If the browser blocks storage, the page works normally without saving.
- The selected sample and playback are not saved.

### A preset
| Field | Rule |
|---|---|
| `id` | Made by the server |
| `name` | 1 to 40 characters, trimmed. Names may repeat |
| `effect` | `echo`, `drive` or `spring`, or a later effect |
| `settings` | Every parameter of that effect except POWER, each checked against the effect's `PARAMS` |
| `samples` | The samples down when it was saved, none up to 5, each with the effects it was routed to. Names are checked against the player's sample list and the effects list |
| `tags` | 0 to 5 tags, each 1 to 20 characters of lowercase letters, digits and hyphens |
| `created`, `updated` | Set by the server |

### Limits
| Limit | Value |
|---|---|
| Presets kept per browser | 5 |
| Saves per browser per day | 5. Creating, overwriting and editing name or tags count; deleting does not |
| A "day" | Starts with the first save and lasts 24 hours; the next save after that starts a new day |
| Saves across the whole site | 50 per calendar day (UTC), because visitor IDs can be faked. Enough for a portfolio proof of concept |

The server enforces every limit. The drawer shows them, but never relies on them.

## 3. Layout

### Drawer front
- A third 1U-styled unit, 1000 x 32 px, 4 px below the sample player, with the same ears, screws and metal.
- A steel pull handle in the middle (x = 440-560), with `PRESETS` lettering to its left.
- Right side, in readout style: the count, such as `3 OF 5 CARDS`.

### Open drawer
- Opening slides the front down 230 px, revealing a tray behind it. The rack grows from 272 px to 502 px high and the page scrolls if needed.
- The tray is a dark felt-lined box (x = 40-960) holding a card file:

| Area | x range | Contents |
|---|---|---|
| Filters | 54-290 | Name search field; a sample filter matching presets that use any chosen sample (its form depends on the 24-sample player, `docs/sample-player/spec.md`); this browser's tags as small keys; THIS UNIT / ALL UNITS switch |
| Cards | 300-946 | Five card slots, 124 x 196 px each, 6 px apart |
| Message line | 300-946, along the tray's top edge | Saves left today, and any error or confirmation |

### A card
Top to bottom: the preset's name (up to two lines), the unit's name (`AMBER ECHO`), a row of small dials showing each setting's pointer position, its samples and tags, then four small keys: LOAD, EDIT, OVERWRITE, DELETE.

An empty slot shows a blank card with `SAVE CURRENT SETTINGS`. Pressing it turns the blank card into a form with a name field and a tags field, plus SAVE and CANCEL.

## 4. Visual design

The concept is a **studio recall card file**: engineers used printed sheets with blank knob circles to note down a desk's settings. Each preset is such a card.

- Cards are cream paper (`--ink`) with dark brown printing (`--meter-ink`), the only light-colored surfaces in the rack. The dials on each card are printed circles with a drawn pointer, the card's memorable detail.
- The tray is near black with a faint felt texture, made in CSS, with no image files.
- Amber stays for lights only. The drawer has no lamp.
- Cards that don't match the filters stay in their slot but fade to 35% opacity, so the slots never jump around.
- A card from another unit is marked with that unit's name, and its LOAD key reads `OPEN`.
- The drawer slides over 250 ms, easing out. With reduced motion requested, it opens and closes at once.
- No hover effects except the readout-style underline on text fields.

## 5. Interaction

### Drawer
- Clicking the front or its handle, or pressing Enter or Space on it, opens or closes the drawer. It is a button with `aria-expanded`.
- When it opens, focus moves to the name search field. Escape closes it and returns focus to the front.
- The drawer stays open or closed across page switches.

### Cards
| Action | Result |
|---|---|
| LOAD | The preset's settings are applied to the panel, smoothly, as if the knobs were turned quickly, and the sample keys change to its samples and their routes, in time. Playback continues |
| OPEN (another unit's card) | The preset becomes that page's kept settings, then that page opens |
| EDIT | The card becomes a form for its name and tags; SAVE or CANCEL |
| OVERWRITE | Replaces the card's settings and samples with the current ones. It asks once: the key reads `SURE?` for 3 seconds |
| DELETE | Same two-step confirmation, then the card is removed and its slot is empty |

- Loading a preset does not count as a save, and never changes POWER.
- Filters apply as you type or press, with no search button. The name search ignores case.
- Tab order: drawer front, then (when open) filters, then each card's keys, left to right.
- Every key works by mouse, touch and keyboard, with visible focus. Messages are announced through a polite live region.

### Messages
| Situation | Message |
|---|---|
| Opened from disk | `Presets work on the live site.` with a link to it |
| 5 cards already | `Delete a card to save a new one.` |
| No saves left today | `No saves left today. Saving opens again at 14:20.` (local time) |
| Site-wide limit reached | `The preset library is busy today. Try again tomorrow.` |
| Server or network problem | `Presets are unavailable right now. Your settings are kept in this browser.` |
| Invalid input | Says which field and why, such as `Tags use lowercase letters, digits and hyphens.` |

## 6. Meters

Unchanged.

## 7. Code structure

### Pages (shared code, identical in every page)
| Part | Where | Responsibility |
|---|---|---|
| `snapshot`, `restore` | `core`, section "Presets" | Turn a store into plain settings and back, checking every value |
| `checkPreset` | `core`, section "Presets" | Checks a preset's name, tags and settings. The server uses the same function |
| `createSettingsMemory` | `ui` | Saves and loads kept settings |
| `createPresetClient` | `ui` | Sends GraphQL requests with the visitor ID |
| `createPresetDrawer` | `ui` | The drawer, filters and cards |

### Server (`api/`)
| File | Responsibility |
|---|---|
| `api/graphql.js` | The endpoint: GraphQL Yoga with the schema below |
| `api/lib/effects.js` | Reads each page's `PARAMS` and `checkPreset` from its `core` script, so the pages remain the only source |
| `api/lib/presets.js` | The Cypher queries |
| `api/lib/limits.js` | The limit rules, as pure functions |

### GraphQL schema
```graphql
type Preset {
  id: ID!
  name: String!
  effect: String!
  samples: [SampleRoute!]!
  tags: [String!]!
  settings: [Setting!]!
  created: String!
  updated: String!
}
type Setting { id: String!, value: String! }
type SampleRoute { sample: String!, effects: [String!]! }
type Limits { presets: Int!, maxPresets: Int!, savesLeft: Int!, savesReturnAt: String }

input PresetFilter { effect: String, samples: [String!], tags: [String!], name: String }
input SettingInput { id: String!, value: String! }
input SampleRouteInput { sample: String!, effects: [String!]! }
input PresetInput { name: String!, effect: String!, samples: [SampleRouteInput!]!, tags: [String!]!, settings: [SettingInput!]! }
input PresetEdit { name: String, tags: [String!], samples: [SampleRouteInput!], settings: [SettingInput!] }

type Query {
  presets(filter: PresetFilter): [Preset!]!
  tags: [String!]!
  limits: Limits!
}
type Mutation {
  savePreset(input: PresetInput!): Preset!
  editPreset(id: ID!, edit: PresetEdit!): Preset!
  deletePreset(id: ID!): Boolean!
}
```

- Every request carries the visitor ID in an `X-Visitor-Id` header. It must be a version 4 UUID.
- Each query and mutation sees only that visitor's presets.
- Errors carry a code: `INVALID`, `NOT_FOUND`, `PRESET_LIMIT`, `SAVE_LIMIT`, `SITE_LIMIT` or `UNAVAILABLE`.

### Graph
```
(:Visitor {id, dayStart, daySaves})-[:SAVED]->(:Preset {id, name, settings, created, updated})
(:Preset)-[:TAGGED]->(:Tag {name})
(:Preset)-[:MADE_WITH {effects}]->(:Sample {name})   one link per sample, up to 5; `effects` lists its routes
(:Preset)-[:FOR]->(:Effect {id})
(:SiteDay {date, saves})
```

- Uniqueness constraints on `Visitor.id`, `Preset.id`, `Tag.name`, `Sample.name` and `Effect.id`.
- Settings are stored on the preset as JSON text, so a new effect needs no schema change. The effect's parameters live in its page, not the database.
- Limit checks and the write happen in one transaction, so two saves at once cannot both slip under a limit.
- Tags no longer used by any preset are removed.

### Request protection
- POST with JSON only, and at most 8 KB per request.
- Queries at most 6 levels deep.
- Requests from other websites are refused.
- One database driver is reused across requests, with a 10 second time limit per request.

## 8. Acceptance criteria

### Kept settings
- [x] Settings survive page switches and reloads on every page, and each page keeps its own.
- [x] Damaged, missing or blocked storage gives defaults, with no errors.

### Presets
- [ ] Save, browse, load, edit, overwrite and delete work for all three effects.
- [ ] Filtering by name, samples and tags works, alone and together.
- [ ] Loading a preset sets its samples, their routes and its knobs, without clicks.
- [ ] A 6th preset and a 6th save in one day are refused, by the server as well as the drawer.
- [ ] Another browser, with a different ID, cannot see or change these presets.
- [ ] Invalid input is refused by the server even when sent without the page.
- [ ] Loading a preset while playing gives no clicks or loud bursts.
- [ ] The database password appears nowhere in the pages, the repository or the browser.

### Look and use
- [ ] The drawer matches sections 3 and 4 at 1000 px wide, with nothing clipped from 75% to 200%.
- [ ] Everything works by keyboard, with no automated accessibility violations.
- [ ] Opened from disk, the pages work and the drawer explains that presets need the live site.

### Delivery
- [ ] Every page passes its earlier checks.
- [ ] No console errors, and the only network requests go to `/api/graphql`, in Chrome.
- [ ] Later: the same in Firefox and Safari.

## 9. Audio and switching

Unchanged. Loading a preset changes the store, and the sound follows with its usual smoothing.

## 10. Still open

- Should effects stay switched on across pages, so several play at once? This spec does not depend on it.
