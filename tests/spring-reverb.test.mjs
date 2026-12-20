// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../spring-reverb.html', import.meta.url), 'utf8');
const source = /<script id="core">([\s\S]*?)<\/script>/.exec(html)[1];
const Core = new Function(`${source}; return Core;`)();
const { PARAMS, fromPosition, toPosition, stepBy, format, speak, parse } = Core;

const near = (actual, expected, tolerance, what = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what} expected ${expected}, got ${actual}`);

// ---- Parameters ----

test('parameters match the spec table', () => {
  const table = Object.fromEntries(Object.entries(PARAMS).filter(([, p]) => p.type === 'knob')
    .map(([id, p]) => [id, [p.min, p.max, p.default, p.step, p.fineStep, p.taper]]));
  assert.deepEqual(table, {
    dwell: [0, 100, 50, 1, 0.1, 'linear'],
    decay: [0.5, 5, 2, 0.1, 0.1, 'log'],
    drip: [0, 100, 50, 1, 0.1, 'linear'],
    tone: [0, 100, 50, 1, 0.1, 'linear'],
    mix: [0, 100, 35, 1, 0.1, 'linear'],
    output: [-24, 12, 0, 0.5, 0.1, 'linear'],
  });
  assert.equal(PARAMS.tank.default, 'medium');
  assert.deepEqual(PARAMS.tank.options.map((o) => o.value), ['short', 'medium', 'long']);
  assert.equal(PARAMS.power.default, true);
});

test('DECAY: taper, ticks, readout and typing in seconds', () => {
  const p = PARAMS.decay;
  near(fromPosition(p, 0.5), 1.581, 0.001);
  near(toPosition(p, 5), 1, 1e-9);
  assert.deepEqual(p.ticks, [0.5, 1, 2, 5]);
  assert.equal(format(p, 2), '2.0 s');
  assert.equal(format(p, 0.5), '0.5 s');
  assert.equal(speak(p, 2), '2 seconds');
  for (const text of ['3.2', '3.2 s', '3.2s']) assert.equal(parse(p, text), 3.2, text);
  assert.equal(parse(p, '60'), 5);
  assert.equal(parse(p, '3 ms'), null);
  assert.equal(stepBy(p, 4.9, 10), 5);
});
