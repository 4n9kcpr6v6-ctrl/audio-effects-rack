// The endpoint against a real database: the one in .env.local, or in the environment.
// Skipped without one. Visitor IDs are marked as tests and saves count toward a site day of
// their own, so real presets and limits are never touched; everything made is removed.
// Run with: node --test tests/*.test.mjs
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { connect, setUpDatabase } from '../server/database.js';
import { Core } from '../server/effects.js';
import { createEndpoint } from '../server/endpoint.js';
import { createPresets } from '../server/presets.js';
import { presetInput } from './preset-input.mjs';

try {
  process.loadEnvFile(new URL('../.env.local', import.meta.url));
} catch {
  // No file: the variables may already be set.
}
const skip = process.env.NEO4J_URI ? false : 'no database in .env.local';

const RUN = randomUUID().slice(9, 13);
const MARK = `7e577e57-${RUN}-4`;            // every test visitor's ID starts like this
const DAY = `test-${RUN}`;                   // the site day that test saves count toward
const TAG = `t-${RUN}`;                      // starts every test tag, so real tags are never touched
const visitors = [];
const newVisitor = () => {
  const id = `${MARK}000-8000-${String(visitors.length).padStart(12, '0')}`;
  visitors.push(id);
  return id;
};

let connection;
let clock = null; // the time the endpoint sees; null is the real time
let endpoint;
let day = DAY;

before(async () => {
  if (skip) return;
  connection = connect(process.env);
  await setUpDatabase(connection);
  const presets = createPresets(connection, { now: () => clock ?? new Date(), siteDay: () => day });
  endpoint = createEndpoint(() => presets);
});

const query = (text, values = {}) => connection.driver.executeQuery(text, values, { database: connection.database });

after(async () => {
  if (skip) return;
  await query('MATCH (v:Visitor) WHERE v.id IN $visitors OPTIONAL MATCH (v)-[:SAVED]->(p) DETACH DELETE v, p', { visitors });
  await query('MATCH (d:SiteDay) WHERE d.date STARTS WITH $day DETACH DELETE d', { day: DAY });
  await query('MATCH (t:Tag) WHERE t.name STARTS WITH $tag DETACH DELETE t', { tag: TAG });
  await connection.driver.close();
});

const PARTS = `id name tags created updated effectsInUse
  samples { sample effects } effects { effect settings { id value } }`;

async function ask(visitor, text, variables = {}) {
  const response = await endpoint(new Request('https://rack.test/api/graphql', {
    method: 'POST',
    headers: { host: 'rack.test', 'content-type': 'application/json', 'x-visitor-id': visitor },
    body: JSON.stringify({ query: text, variables }),
  }));
  const { data, errors } = await response.json();
  return { data, code: errors?.[0].extensions?.code, error: errors?.[0] };
}
const input = (parts) => presetInput(Core, { tags: [`${TAG}-dub`], ...parts });
const save = (visitor, parts) =>
  ask(visitor, `mutation ($input: PresetInput!) { savePreset(input: $input) { ${PARTS} } }`, { input: input(parts) });
const edit = (visitor, id, changes) =>
  ask(visitor, `mutation ($id: ID!, $edit: PresetEdit!) { editPreset(id: $id, edit: $edit) { ${PARTS} } }`, { id, edit: changes });
const remove = (visitor, id) => ask(visitor, 'mutation ($id: ID!) { deletePreset(id: $id) }', { id });
const list = async (visitor, filter) =>
  (await ask(visitor, `query ($filter: PresetFilter) { presets(filter: $filter) { ${PARTS} } }`, { filter })).data.presets;
const limits = async (visitor) =>
  (await ask(visitor, '{ limits { presets maxPresets savesLeft savesReturnAt } }')).data.limits;
const tags = async (visitor) => (await ask(visitor, '{ tags }')).data.tags;

test('a preset comes back exactly as it was saved', { skip }, async () => {
  const visitor = newVisitor();
  const sent = input({ settings: { echo: { time: 512, mode: 'wide' }, eq: { range: 6, b1k6: -3.5 }, spring: { power: false } } });
  const { data, error } = await save(visitor, sent);
  assert.equal(error, undefined);
  const [saved] = await list(visitor);
  assert.deepEqual(saved, data.savePreset);
  assert.equal(saved.name, 'Dub kitchen');
  assert.deepEqual(saved.samples, [{ sample: 'kick-snare', effects: ['drive'] }, { sample: 'pad', effects: ['echo', 'spring'] }]);
  assert.deepEqual(saved.effectsInUse.sort(), ['drive', 'echo']);
  const plain = (effects) => Object.fromEntries(effects.map(({ effect, settings }) =>
    [effect, Object.fromEntries(settings.map(({ id, value }) => [id, value]))]));
  assert.deepEqual(plain(saved.effects), plain(sent.effects));
});

test('filters work alone and together', { skip }, async () => {
  const visitor = newVisitor();
  await save(visitor, { name: 'Dub Kitchen', tags: [`${TAG}-dub`, `${TAG}-slow`] });
  await save(visitor, { name: 'Glass', tags: [`${TAG}-slow`], samples: [{ sample: 'hats', effects: ['eq'] }] });
  await save(visitor, { name: 'Dry', tags: [], samples: [] });
  const names = async (filter) => (await list(visitor, filter)).map(({ name }) => name);
  assert.deepEqual(await names(), ['Dub Kitchen', 'Glass', 'Dry']);
  assert.deepEqual(await names({ name: 'kitCH' }), ['Dub Kitchen']);
  assert.deepEqual(await names({ name: '', tags: [], samples: [], effects: [] }), ['Dub Kitchen', 'Glass', 'Dry']);
  assert.deepEqual(await names({ samples: ['hats', 'pad'] }), ['Dub Kitchen', 'Glass']);
  assert.deepEqual(await names({ tags: [`${TAG}-dub`] }), ['Dub Kitchen']);
  assert.deepEqual(await names({ effects: ['eq'] }), ['Glass']);
  assert.deepEqual(await names({ tags: [`${TAG}-slow`], samples: ['hats'], name: 'g' }), ['Glass']);
  assert.deepEqual(await names({ effects: ['eq'], samples: ['pad'] }), []);
  assert.deepEqual(await tags(visitor), [`${TAG}-dub`, `${TAG}-slow`]);
});

test('editing changes only what it holds, and unused tags go', { skip }, async () => {
  const visitor = newVisitor();
  const { id, ...before } = (await save(visitor, { tags: [`${TAG}-edit`] })).data.savePreset;
  const renamed = (await edit(visitor, id, { name: 'Renamed', tags: [`${TAG}-new`] })).data.editPreset;
  assert.equal(renamed.name, 'Renamed');
  assert.deepEqual(renamed.effects, before.effects);
  assert.deepEqual(renamed.samples, before.samples);
  assert.equal((await query('MATCH (t:Tag {name: $name}) RETURN t', { name: `${TAG}-edit` })).records.length, 0);

  const over = (await edit(visitor, id, { samples: [{ sample: 'claps', effects: ['bits'] }] })).data.editPreset;
  assert.deepEqual(over.effectsInUse, ['bits']);
  assert.equal(over.name, 'Renamed');
  assert.equal((await limits(visitor)).savesLeft, 2);
  assert.equal((await edit(visitor, id, {})).code, 'INVALID');

  assert.equal((await remove(visitor, id)).data.deletePreset, true);
  assert.deepEqual(await list(visitor), []);
  assert.equal((await query('MATCH (t:Tag {name: $name}) RETURN t', { name: `${TAG}-new` })).records.length, 0);
  assert.equal((await limits(visitor)).savesLeft, 2, 'deleting is not a save');
});

test('another visitor cannot see, change or delete a preset', { skip }, async () => {
  const [owner, other] = [newVisitor(), newVisitor()];
  const { id } = (await save(owner)).data.savePreset;
  assert.deepEqual(await list(other), []);
  assert.deepEqual(await tags(other), []);
  assert.equal((await edit(other, id, { name: 'Mine now' })).code, 'NOT_FOUND');
  assert.equal((await remove(other, id)).code, 'NOT_FOUND');
  assert.equal((await list(owner))[0].name, 'Dub kitchen');
});

test('the 6th save of a day is refused until 24 hours have passed', { skip }, async () => {
  const visitor = newVisitor();
  clock = new Date('2026-12-25T14:20:00Z');
  try {
    let id;
    for (let i = 0; i < 5; i += 1) id = (await save(visitor)).data.savePreset.id;
    assert.equal((await save(visitor)).code, 'PRESET_LIMIT');
    await remove(visitor, id);
    const { code, error } = await save(visitor);
    assert.equal(code, 'SAVE_LIMIT');
    assert.equal(error.extensions.savesReturnAt, '2026-12-26T14:20:00.000Z');
    assert.deepEqual(await limits(visitor), { presets: 4, maxPresets: 5, savesLeft: 0, savesReturnAt: '2026-12-26T14:20:00.000Z' });
    clock = new Date('2026-12-26T14:20:00Z');
    assert.equal((await save(visitor)).code, undefined);
    assert.equal((await limits(visitor)).savesLeft, 4);
    assert.equal((await save(visitor)).code, 'PRESET_LIMIT');
  } finally {
    clock = null;
  }
});

test('saves sent at the same moment cannot slip under a limit', { skip }, async () => {
  const visitor = newVisitor();
  const results = await Promise.all(Array.from({ length: 8 }, () => save(visitor)));
  assert.equal(results.filter(({ data }) => data?.savePreset).length, 5);
  assert.deepEqual(new Set(results.map(({ code }) => code).filter(Boolean)), new Set(['PRESET_LIMIT']));
  assert.equal((await list(visitor)).length, 5);
});

test('the site limit holds across visitors, also at the same moment', { skip }, async () => {
  day = `${DAY}-full`;
  try {
    await query('CREATE (:SiteDay {date: $day, saves: 48})', { day });
    const results = await Promise.all(Array.from({ length: 4 }, () => save(newVisitor())));
    assert.deepEqual(results.map(({ code }) => code ?? 'saved').sort(), ['SITE_LIMIT', 'SITE_LIMIT', 'saved', 'saved']);
  } finally {
    day = DAY;
  }
});
