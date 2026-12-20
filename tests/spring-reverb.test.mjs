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

// ---- Reverb settings ----

const settingsFor = (changes = {}) => {
  const store = Core.createStore(PARAMS);
  for (const [id, value] of Object.entries(changes)) store.set(id, value);
  return Core.reverbSettings(store);
};

test('reverb settings follow the knobs', () => {
  const d = settingsFor();
  near(d.dryGain ** 2 + d.wetGain ** 2, 1, 1e-12, 'equal power');
  near(settingsFor({ mix: 0 }).wetGain, 0, 1e-12);
  near(settingsFor({ mix: 100 }).dryGain, 0, 1e-12);
  near(settingsFor({ tone: 0 }).toneHz, 1000, 1e-6);
  near(settingsFor({ tone: 100 }).toneHz, 8000, 1e-6);
  const loudness = (dwell) => settingsFor({ dwell }).strike * settingsFor({ dwell }).ease;
  assert.ok(loudness(0) < loudness(50) && loudness(50) < loudness(100));
});

// ---- Spring sound ----

const RATE = 48000;
const tanks = Object.fromEntries(Object.keys(Core.TANKS).map((name) =>
  [name, Core.prepareTank(RATE, name)]));
const energy = (a) => a.reduce((sum, x) => sum + x * x, 0);

// Time to fade by 60 dB, from the slope between -5 and -25 dB.
function fadeTime(sound) {
  let left = energy(sound);
  const total = left;
  let start = null;
  for (let i = 0; i < sound.length; i++) {
    left -= sound[i] ** 2;
    if (start === null && left < total * 10 ** -0.5) start = i;
    if (left < total * 10 ** -2.5) return (i - start) / RATE * 3;
  }
  return Infinity;
}

// When one note of the first echo arrives, in seconds.
function arrival(sound, hz, until) {
  const w = 2 * Math.PI * hz / RATE;
  const a = Math.sin(w) / 6;
  let [x1, x2, y1, y2, level, highest, at] = [0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < until * RATE; i++) {
    const y = (a * (sound[i] - x2) + 2 * Math.cos(w) * y1 - (1 - a) * y2) / (1 + a);
    [x1, x2, y1, y2] = [sound[i], x1, y, y1];
    level += (Math.abs(y) - level) * 0.01;
    if (level > highest) [highest, at] = [level, i / RATE];
  }
  return at;
}

test('springs fade by 60 dB in the DECAY time', () => {
  for (const [name, tank] of Object.entries(tanks)) {
    for (const decay of [0.5, 2, 5]) {
      for (const drip of [0, 0.5, 1]) {
        const { left, right } = Core.renderSpring(tank, decay, drip);
        near(fadeTime(left) / decay, 1, 0.1, `${name} ${decay} s left`);
        near(fadeTime(right) / decay, 1, 0.1, `${name} ${decay} s right`);
      }
    }
  }
});

test('echoes arrive at the tank spacing and sweep upwards', () => {
  for (const [name, { spacing }] of Object.entries(Core.TANKS)) {
    const { left } = Core.renderSpring(tanks[name], 2, 1);
    const low = arrival(left, 500, spacing * 1.9);
    const high = arrival(left, 3000, spacing * 1.9);
    near(low, spacing, 0.005, name);
    assert.ok(high > low + 0.005, `${name}: ${low} then ${high}`);
    const early = left.slice(0, Math.round(spacing * 0.8 * RATE));
    assert.ok(energy(early) < 1e-4, `${name}: silent before the first echo`);
  }
});

test('springs carry the same energy at any setting, and differ left to right', () => {
  for (const tank of Object.values(tanks)) {
    for (const [decay, drip] of [[0.5, 0], [2, 0.5], [5, 1]]) {
      const { left, right } = Core.renderSpring(tank, decay, drip);
      near(energy(left), 1, 0.35);
      near(energy(right), 1, 0.35);
      const alike = left.reduce((sum, x, i) => sum + x * right[i], 0);
      assert.ok(Math.abs(alike) < 0.3, `sides alike: ${alike}`);
    }
  }
});

// ---- Spring movement ----

test('springs are still in silence, and louder reverb moves them further', () => {
  const silence = new Float32Array(RATE / 2);
  const at = (db) => {
    const sound = silence.map((_, i) => 10 ** (db / 20) * Math.sin(i / 20));
    return Core.createSpringShake().advance(sound, silence, 0, RATE);
  };
  assert.deepEqual(Core.createSpringShake().advance(silence, silence, 0, RATE), { left: 0, right: 0 });
  assert.ok(at(-40).left > 0 && at(-40).left < at(-25).left && at(-25).left < at(0).left);
  assert.equal(at(0).left, 1);
  assert.equal(at(0).right, 0, 'each spring follows its own side');
});

test('springs settle within half a second, and reduced motion keeps them still', () => {
  const loud = new Float32Array(RATE / 2).fill(0.3);
  const shake = Core.createSpringShake();
  assert.ok(shake.advance(loud, loud, 0, RATE).left > 0.9);
  assert.ok(shake.fall(0.1).left > 0, 'not at once');
  assert.equal(shake.fall(0.4).left, 0);
  assert.equal(Core.createSpringShake().advance(loud, loud, 0, RATE, true).left, 0);
});
