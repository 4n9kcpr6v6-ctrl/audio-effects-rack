// Kept settings and preset checks: snapshot, restore and checkPreset, from the pages' core script.
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { presetInput } from './preset-input.mjs';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const loadCore = (html) =>
  new Function(`${/<script id="core">([\s\S]*?)<\/script>/.exec(html)[1]}; return Core;`)();

for (const page of ['index.html', 'tube-drive.html', 'spring-reverb.html']) {
  const Core = loadCore(read(page));
  const { PARAMS } = Core;
  const fresh = () => Core.createStore(PARAMS);
  const knobs = Object.keys(PARAMS).filter((id) => PARAMS[id].type === 'knob');
  const choice = Object.keys(PARAMS).find((id) => PARAMS[id].type === 'choice');

  test(`${page}: settings survive a save and restore`, () => {
    const store = fresh();
    // As a knob would set them: rounded to the fine step.
    for (const id of knobs) {
      const value = PARAMS[id].min + (PARAMS[id].max - PARAMS[id].min) * 0.37;
      store.set(id, Core.quantize(PARAMS[id], value, true));
    }
    store.set(choice, PARAMS[choice].options.at(-1).value);
    store.set('power', false);
    const text = JSON.stringify(Core.snapshot(PARAMS, store));
    const copy = fresh();
    Core.restore(PARAMS, copy, text);
    assert.deepEqual(Core.snapshot(PARAMS, copy), Core.snapshot(PARAMS, store));
  });

  test(`${page}: damaged or missing settings keep the defaults`, () => {
    const defaults = Core.snapshot(PARAMS, fresh());
    for (const text of [null, '', '{', 'null', '42', '"text"', '[1,2]', '{}']) {
      const store = fresh();
      Core.restore(PARAMS, store, text);
      assert.deepEqual(Core.snapshot(PARAMS, store), defaults, String(text));
    }
  });

  test(`${page}: each saved value is checked like typed input`, () => {
    const [first, second] = knobs;
    const store = fresh();
    Core.restore(PARAMS, store, JSON.stringify({
      [first]: 1e9, // clamped to the range
      [second]: 'loud', // wrong type: ignored
      [choice]: 'nonsense', // not an option: ignored
      power: 'yes', // not a boolean: ignored
      unknown: 5, // not a parameter: ignored
    }));
    assert.equal(store.get(first), PARAMS[first].max);
    assert.equal(store.get(second), PARAMS[second].default);
    assert.equal(store.get(choice), PARAMS[choice].default);
    assert.equal(store.get('power'), true);
  });

  test(`${page}: restored knobs land on the fine step`, () => {
    const id = knobs[0];
    const store = fresh();
    const odd = PARAMS[id].min + PARAMS[id].fineStep * 3.4;
    Core.restore(PARAMS, store, JSON.stringify({ [id]: odd }));
    const steps = (store.get(id) - PARAMS[id].min) / PARAMS[id].fineStep;
    assert.ok(Math.abs(steps - Math.round(steps)) < 1e-9, `${store.get(id)}`);
  });
}

const Core = loadCore(read('index.html'));
const refuses = (input, message, options) => assert.throws(() => Core.checkPreset(input, options),
  (error) => error instanceof Core.PresetError && message.test(error.message), String(message));

test('a checked preset holds every effect, with its values converted and in order', () => {
  const preset = Core.checkPreset(presetInput(Core, {
    name: '  Dub   kitchen ', tags: ['slow', 'dub', 'slow'],
    settings: { echo: { time: 500, mode: 'wide', power: false }, eq: { range: 6, b1k6: -3.5 }, bits: { rate: 4410 } },
  }));
  assert.equal(preset.name, 'Dub kitchen');
  assert.deepEqual(preset.tags, ['dub', 'slow']);
  assert.deepEqual(Object.keys(preset.effects).sort(), Object.keys(Core.EFFECT_PARAMS).sort());
  assert.equal(preset.effects.echo.time, 500);
  assert.equal(preset.effects.echo.mode, 'wide');
  assert.equal(preset.effects.echo.power, false);
  assert.equal(preset.effects.eq.range, 6);
  assert.equal(preset.effects.eq.b1k6, -3.5);
  assert.equal(preset.effects.bits.rate, 4410);
  assert.deepEqual(preset.samples.map(({ sample }) => sample), ['kick-snare', 'pad']);
});

test('a checked preset survives restore unchanged, on every effect', () => {
  const { effects } = Core.checkPreset(presetInput(Core));
  for (const [id, params] of Object.entries(Core.EFFECT_PARAMS)) {
    const store = Core.createStore(params);
    Core.restore(params, store, JSON.stringify(effects[id]));
    assert.deepEqual(Core.snapshot(params, store), effects[id]);
  }
});

test('an effect is in use when it is on and a sample is routed to it', () => {
  assert.deepEqual(Core.effectsInUse(Core.checkPreset(presetInput(Core))).sort(), ['drive', 'echo', 'spring']);
  const off = Core.checkPreset(presetInput(Core, { settings: { echo: { power: false } } }));
  assert.deepEqual(Core.effectsInUse(off).sort(), ['drive', 'spring']);
  assert.deepEqual(Core.effectsInUse(Core.checkPreset(presetInput(Core, { samples: [] }))), []);
});

test('presets with anything wrong are refused, with the reason', () => {
  const settings = (over) => presetInput(Core, { settings: over });
  refuses(presetInput(Core, { name: '   ' }), /a name/);
  refuses(presetInput(Core, { name: 'x'.repeat(41) }), /40 characters/);
  refuses(presetInput(Core, { tags: ['Dub'] }), /lowercase/);
  refuses(presetInput(Core, { tags: [''] }), /lowercase/);
  refuses(presetInput(Core, { tags: ['x'.repeat(21)] }), /20 characters/);
  refuses(presetInput(Core, { tags: ['a', 'b', 'c', 'd', 'e', 'f'] }), /5 tags/);
  for (const value of ['5000', '49', 'loud', '', 'NaN', 'Infinity', '1e2', ' 350']) {
    refuses(settings({ echo: { time: value } }), /echo time is not valid/);
  }
  refuses(settings({ echo: { mode: 'sideways' } }), /echo mode/);
  for (const value of ['yes', 'constructor', '1']) refuses(settings({ echo: { power: value } }), /echo power/);

  const all = presetInput(Core).effects;
  refuses(presetInput(Core, { effects: all.slice(1) }), /missing/);
  refuses(presetInput(Core, { effects: [...all, all[0]] }), /twice/);
  refuses(presetInput(Core, { effects: [...all, { effect: 'toString', settings: [] }] }), /Unknown effect/);
  const [first, ...rest] = all;
  refuses(presetInput(Core, { effects: [{ ...first, settings: first.settings.slice(1) }, ...rest] }), /missing/);
  refuses(presetInput(Core, { effects: [{ ...first, settings: [...first.settings, { id: 'extra', value: '1' }] }, ...rest] }),
    /Unknown setting/);

  const play = (...ids) => ids.map((sample) => ({ sample, effects: [] }));
  refuses(presetInput(Core, { samples: play('kick-snare', 'hats', 'shaker', 'claps', 'pad', 'e-piano') }), /5 samples/);
  refuses(presetInput(Core, { samples: play('hats', 'hats') }), /twice/);
  refuses(presetInput(Core, { samples: play('cowbell') }), /Unknown sample/);
  refuses(presetInput(Core, { samples: [{ sample: 'hats', effects: ['fuzz'] }] }), /Unknown effect/);
});

test('an edit is checked for only the parts it holds', () => {
  assert.deepEqual(Core.checkPreset({ name: ' New ' }, { edit: true }), { name: 'New' });
  assert.deepEqual(Core.checkPreset({ tags: [], name: null }, { edit: true }), { tags: [] });
  refuses({}, /nothing to change/, { edit: true });
  refuses({ tags: ['NO'] }, /lowercase/, { edit: true });
});
