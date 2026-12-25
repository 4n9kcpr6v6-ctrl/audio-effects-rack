// The endpoint's protection, with a stand-in for the database.
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Core } from '../server/effects.js';
import { createEndpoint } from '../server/endpoint.js';
import { presetInput } from './preset-input.mjs';

const VISITOR = '7e577e57-0000-4000-8000-000000000001';
const LIMITS = { presets: 0, maxPresets: 5, savesLeft: 5, savesReturnAt: null };
const SAVE = 'mutation ($input: PresetInput!) { savePreset(input: $input) { id name } }';

function setUp(presets = {}) {
  const logged = [];
  const endpoint = createEndpoint(() => ({ limits: async () => LIMITS, ...presets }), { log: (line) => logged.push(line) });
  async function send(body, { headers = {}, method = 'POST' } = {}) {
    const all = new Headers({
      host: 'rack.test', origin: 'https://rack.test', 'content-type': 'application/json', 'x-visitor-id': VISITOR, ...headers,
    });
    for (const [name, value] of Object.entries(headers)) if (value === null) all.delete(name);
    const response = await endpoint(new Request('https://rack.test/api/graphql', {
      method, headers: all, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    }));
    const text = await response.text();
    return { status: response.status, text, body: text ? JSON.parse(text) : null };
  }
  return { send, logged };
}

const limits = { query: '{ limits { savesLeft } }' };

test('a proper request is answered', async () => {
  const { send } = setUp();
  assert.deepEqual((await send(limits)).body, { data: { limits: { savesLeft: 5 } } });
  assert.equal((await send(limits, { headers: { origin: null } })).status, 200);
});

test('other methods, websites, types and visitor IDs are refused', async () => {
  const { send } = setUp({ limits: () => assert.fail('must not reach the database') });
  assert.equal((await send(null, { method: 'GET' })).status, 405);
  for (const origin of ['https://elsewhere.test', 'null', 'https://rack.test.elsewhere.test']) {
    assert.equal((await send(limits, { headers: { origin } })).status, 403, origin);
  }
  assert.equal((await send(limits, { headers: { 'sec-fetch-site': 'cross-site' } })).status, 403);
  for (const type of ['text/plain', 'application/graphql', 'application/jsonp']) {
    assert.equal((await send(limits, { headers: { 'content-type': type } })).status, 415, type);
  }
  for (const id of [null, '', 'me', '7e577e57-0000-1000-8000-000000000001', `${VISITOR}0`]) {
    assert.equal((await send(limits, { headers: { 'x-visitor-id': id } })).status, 400, String(id));
  }
});

test('requests over 8 KB are refused, and a full preset fits', async () => {
  const { send } = setUp({ save: async (visitor, preset) => ({ id: '1', ...preset }) });
  assert.equal((await send({ ...limits, variables: { pad: 'x'.repeat(8192) } })).status, 413);
  const body = JSON.stringify({ query: SAVE, variables: { input: presetInput(Core) } });
  assert.ok(body.length < 6000, `a preset takes ${body.length} bytes`);
  assert.equal((await send(body)).body.data.savePreset.name, 'Dub kitchen');
});

test('queries that are too deep or ask for too much are refused', async () => {
  const { send } = setUp({ limits: () => assert.fail('must not reach the database') });
  const deep = '{ __schema { types { fields { type { ofType { ofType { name } } } } } } }';
  assert.match((await send({ query: deep })).text, /at most 6 levels/);
  const hidden = `query { ...a } fragment a on Query ${deep}`;
  assert.match((await send({ query: hidden })).text, /at most 6 levels/);
  const many = `{ ${Array.from({ length: 11 }, (_, i) => `a${i}: limits { savesLeft }`).join(' ')} }`;
  assert.match((await send({ query: many })).text, /at most 10 things/);
  assert.match((await send({ query: `query { ...a } fragment a on Query ${many}` })).text, /at most 10 things/);
  const loop = '{ ...a } fragment a on Query { ...b } fragment b on Query { ...a }';
  assert.ok((await send({ query: loop })).body.errors.length > 0);
});

test('an invalid preset is refused before it reaches the database', async () => {
  const { send } = setUp({ save: () => assert.fail('must not reach the database') });
  const input = presetInput(Core, { settings: { echo: { time: 9999 } } });
  const { errors } = (await send({ query: SAVE, variables: { input } })).body;
  assert.equal(errors[0].extensions.code, 'INVALID');
  assert.match(errors[0].message, /echo time/);
});

test('database problems say "unavailable" and give nothing away', async () => {
  const broken = Object.assign(new Error('no route to secret-host.example with secret-password'), { code: 'ServiceUnavailable' });
  const { send, logged } = setUp({ limits: async () => { throw broken; } });
  const { body, text } = await send(limits);
  assert.equal(body.errors[0].extensions.code, 'UNAVAILABLE');
  assert.doesNotMatch(text, /secret/);
  assert.deepEqual(logged, ['Presets failed: ServiceUnavailable']);
});
