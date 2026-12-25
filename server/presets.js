// Everything the endpoint does with the graph (presets spec section 7):
//
//   (:Visitor)-[:SAVED]->(:Preset)-[:TAGGED]->(:Tag)
//                        (:Preset)-[:MADE_WITH {effects}]->(:Sample)
//                        (:Preset)-[:USES]->(:Effect)
//   (:SiteDay)
//
// Every query starts from the visitor, so nobody can reach another visitor's presets.
import { randomUUID } from 'node:crypto';
import neo4j from 'neo4j-driver';
import { Core } from './effects.js';
import { refusal } from './errors.js';
import { countSave, describeLimits, siteDate } from './limits.js';

const TIME_LIMIT = { timeout: 8000 }; // ms for each transaction

const REFUSALS = {
  PRESET_LIMIT: 'Delete a card to save a new one.',
  SAVE_LIMIT: 'No saves left today.',
  SITE_LIMIT: 'The preset library is busy today. Try again tomorrow.',
};

// What a query returns for each preset `p`.
const PRESET = `p {
  .id, .name, .settings, .created, .updated,
  tags: COLLECT { MATCH (p)-[:TAGGED]->(t:Tag) RETURN t.name ORDER BY t.name },
  samples: COLLECT { MATCH (p)-[m:MADE_WITH]->(s:Sample) RETURN {sample: s.name, effects: m.effects} }
} AS preset`;

const SAMPLE_ORDER = Core.PLAYER_SAMPLES.map(({ id }) => id);

// A preset from the graph, with its settings as an object and its samples in key order.
function readPreset({ settings, samples, ...rest }) {
  return {
    ...rest,
    effects: JSON.parse(settings),
    samples: samples.toSorted((a, b) => SAMPLE_ORDER.indexOf(a.sample) - SAMPLE_ORDER.indexOf(b.sample)),
  };
}

const presetsIn = ({ records }) => records.map((record) => readPreset(record.get('preset')));

// `siteDay` names the day that a save counts toward; the tests use one of their own.
export function createPresets({ driver, database }, { now = () => new Date(), siteDay = siteDate } = {}) {
  async function transact(mode, work) {
    const session = driver.session({ database });
    try {
      return await session[mode](work, TIME_LIMIT);
    } finally {
      await session.close();
    }
  }
  const read = (work) => transact('executeRead', work);
  const write = (work) => transact('executeWrite', work);

  const findPreset = async (tx, visitor, id) => presetsIn(await tx.run(
    `MATCH (:Visitor {id: $visitor})-[:SAVED]->(p:Preset {id: $id}) RETURN ${PRESET}`, { visitor, id }))[0];

  async function visitorState(tx, visitor) {
    const { records } = await tx.run(
      `MATCH (v:Visitor {id: $visitor})
       RETURN v.dayStart AS dayStart, v.daySaves AS daySaves, COUNT { (v)-[:SAVED]->(:Preset) } AS presets`,
      { visitor });
    return records[0]?.toObject() ?? { dayStart: null, daySaves: 0, presets: 0 };
  }

  // Checks the limits and counts one save. Writing to the visitor and to the site's day first
  // locks them until the transaction ends, so a save sent at the same moment waits here and
  // then sees this one.
  async function spendSave(tx, visitor, creating) {
    const at = now();
    const date = siteDay(at);
    await tx.run('MERGE (v:Visitor {id: $visitor}) SET v.lastSeen = $at', { visitor, at: at.toISOString() });
    const site = await tx.run(
      `MERGE (d:SiteDay {date: $date}) SET d.lastSave = $at
       WITH d RETURN coalesce(d.saves, 0) AS saves`, { date, at: at.toISOString() });
    const state = await visitorState(tx, visitor);
    const result = countSave({
      visitor: { dayStart: state.dayStart, daySaves: state.daySaves ?? 0 },
      presets: state.presets,
      siteSaves: site.records[0].get('saves'),
      creating,
      now: at,
    });
    if (result.problem) {
      const { problem, savesReturnAt } = result;
      throw refusal(problem, REFUSALS[problem], savesReturnAt ? { savesReturnAt } : {});
    }
    await tx.run(
      `MATCH (v:Visitor {id: $visitor}) SET v.dayStart = $dayStart, v.daySaves = $daySaves
       WITH v MATCH (d:SiteDay {date: $date}) SET d.saves = coalesce(d.saves, 0) + 1`,
      { visitor, date, dayStart: result.dayStart, daySaves: neo4j.int(result.daySaves) });
    return at.toISOString();
  }

  // Links a preset to its tags, its samples and the effects it is heard through.
  async function link(tx, id, preset) {
    await tx.run('MATCH (:Preset {id: $id})-[r:TAGGED|MADE_WITH|USES]->() DELETE r', { id });
    await tx.run(
      `MATCH (p:Preset {id: $id}) UNWIND $tags AS name
       MERGE (t:Tag {name: name}) CREATE (p)-[:TAGGED]->(t)`, { id, tags: preset.tags });
    await tx.run(
      `MATCH (p:Preset {id: $id}) UNWIND $samples AS made
       MERGE (s:Sample {name: made.sample}) CREATE (p)-[:MADE_WITH {effects: made.effects}]->(s)`,
      { id, samples: preset.samples });
    await tx.run(
      `MATCH (p:Preset {id: $id}) UNWIND $effects AS effect
       MERGE (e:Effect {id: effect}) CREATE (p)-[:USES]->(e)`, { id, effects: Core.effectsInUse(preset) });
  }

  // Removes those of `tags` that no preset has any more. The write locks each tag first, so
  // one that is being linked at this moment is kept.
  const removeUnused = (tx, tags) => tx.run(
    `UNWIND $tags AS name MATCH (t:Tag {name: name}) SET t.checked = true
     WITH t WHERE NOT EXISTS { (t)<-[:TAGGED]-() } DELETE t`, { tags });

  return {
    list: (visitor, { name = null, samples = null, tags = null, effects = null } = {}) =>
      read(async (tx) => presetsIn(await tx.run(
        `MATCH (:Visitor {id: $visitor})-[:SAVED]->(p:Preset)
         WHERE ($name IS NULL OR toLower(p.name) CONTAINS toLower($name))
           AND ($samples IS NULL OR EXISTS { (p)-[:MADE_WITH]->(s:Sample) WHERE s.name IN $samples })
           AND ($tags IS NULL OR EXISTS { (p)-[:TAGGED]->(t:Tag) WHERE t.name IN $tags })
           AND ($effects IS NULL OR EXISTS { (p)-[:USES]->(e:Effect) WHERE e.id IN $effects })
         RETURN ${PRESET} ORDER BY p.created, p.id`,
        {
          visitor,
          name: name?.trim() || null,
          samples: samples?.length ? samples : null,
          tags: tags?.length ? tags : null,
          effects: effects?.length ? effects : null,
        }))),

    tags: (visitor) => read(async (tx) => {
      const { records } = await tx.run(
        `MATCH (:Visitor {id: $visitor})-[:SAVED]->(:Preset)-[:TAGGED]->(t:Tag)
         RETURN DISTINCT t.name AS name ORDER BY name`, { visitor });
      return records.map((record) => record.get('name'));
    }),

    limits: (visitor) => read(async (tx) => {
      const { presets, dayStart, daySaves } = await visitorState(tx, visitor);
      return describeLimits({ dayStart, daySaves: daySaves ?? 0 }, presets, now());
    }),

    // `preset` has been through Core.checkPreset.
    save: (visitor, preset) => write(async (tx) => {
      const at = await spendSave(tx, visitor, true);
      const id = randomUUID();
      await tx.run(
        `MATCH (v:Visitor {id: $visitor})
         CREATE (v)-[:SAVED]->(:Preset {id: $id, name: $name, settings: $settings, created: $at, updated: $at})`,
        { visitor, id, name: preset.name, settings: JSON.stringify(preset.effects), at });
      await link(tx, id, preset);
      return findPreset(tx, visitor, id);
    }),

    // `changes` holds only the parts to change, checked in the same way.
    edit: (visitor, id, changes) => write(async (tx) => {
      const at = now().toISOString();
      // Locks the preset, so that two edits at once cannot mix.
      await tx.run(
        'MATCH (:Visitor {id: $visitor})-[:SAVED]->(p:Preset {id: $id}) SET p.updated = $at', { visitor, id, at });
      const before = await findPreset(tx, visitor, id);
      if (!before) throw refusal('NOT_FOUND', 'That preset is no longer there.');
      await spendSave(tx, visitor, false);
      const after = { ...before, ...changes };
      await tx.run(
        'MATCH (p:Preset {id: $id}) SET p.name = $name, p.settings = $settings',
        { id, name: after.name, settings: JSON.stringify(after.effects) });
      await link(tx, id, after);
      await removeUnused(tx, before.tags);
      return findPreset(tx, visitor, id);
    }),

    remove: (visitor, id) => write(async (tx) => {
      const before = await findPreset(tx, visitor, id);
      if (!before) throw refusal('NOT_FOUND', 'That preset is no longer there.');
      await tx.run(
        'MATCH (:Visitor {id: $visitor})-[:SAVED]->(p:Preset {id: $id}) DETACH DELETE p', { visitor, id });
      await removeUnused(tx, before.tags);
      return true;
    }),
  };
}
