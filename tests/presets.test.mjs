// Kept settings: snapshot and restore, run against every page's own core script.
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
