// Tests for the shared sample player's samples and level rules (docs/sample-player/spec.md).
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const Core = new Function(`${/<script id="core">([\s\S]*?)<\/script>/.exec(html)[1]}; return Core;`)();

const RATE = 48000;
const db = (x) => 20 * Math.log10(x);
const near = (actual, expected, tolerance, what = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: ${actual} is not ${expected} ± ${tolerance}`);
const peakOf = (clip) => Math.max(...[clip.left, clip.right].map((c) =>
  c.reduce((most, x) => Math.max(most, Math.abs(x)), 0)));
const energy = (c) => c.reduce((sum, x) => sum + x * x, 0);

const generated = Core.PLAYER_SAMPLES.filter((s) => s.generated).map((s) => s.id);
const timings = {};
const samples = Object.fromEntries(generated.map((id) => {
  const start = performance.now();
  const clip = Core.renderSample(id, RATE);
  timings[id] = performance.now() - start;
  return [id, clip];
}));

// Energy of one frequency, by the Goertzel method.
function strength(samples, hz) {
  const w = 2 * Math.PI * hz / RATE;
  const k = 2 * Math.cos(w);
  let [a, b] = [0, 0];
  for (const x of samples) [a, b] = [x + k * a - b, a];
  return a * a + b * b - k * a * b;
}

test('24 keys in three rows, 8 of them generated, one switch each', () => {
  assert.equal(Core.PLAYER_SAMPLES.length, 24);
  assert.deepEqual(generated, ['kick-snare', 'hats', 'shaker', 'claps', 'synth-bass', 'picked-guitar',
    'e-piano', 'pad']);
  assert.equal(new Set(Core.PLAYER_SAMPLES.map((s) => s.id)).size, 24);
  for (const { id, lines, name } of Core.PLAYER_SAMPLES) {
    assert.equal(name.toUpperCase(), lines.join(' '), `${id} is spoken as printed`);
    assert.equal(Core.PLAYER_PARAMS[id].type, 'switch', id);
    assert.equal(Core.PLAYER_PARAMS[id].default, false, id);
    assert.ok(lines.length <= 2 && lines.every((line) => line.length <= 10), `${id}: ${lines}`);
  }
  assert.equal(Core.PLAYER_PARAMS.playing.default, false);
});

test('at most 5 samples, each at 1/sqrt(n)', () => {
  assert.equal(Core.MAX_SAMPLES, 5);
  near(db(Core.mixGain(0)), 0, 1e-9, 'none');
  near(db(Core.mixGain(1)), 0, 1e-9, 'one');
  near(db(Core.mixGain(2)), -3.01, 0.01, 'two');
  near(db(Core.mixGain(5)), -6.99, 0.01, 'five');
  const store = Core.createStore(Core.PLAYER_PARAMS);
  store.set('pad', true);
  store.set('hats', true);
  assert.deepEqual(Core.samplesDown(store), ['hats', 'pad']);
});

test('every generated sample is a 10-second loop', () => {
  for (const [id, clip] of Object.entries(samples)) {
    assert.equal(clip.left.length, 10 * RATE, id);
    assert.equal(clip.right.length, 10 * RATE, id);
    assert.ok(clip.left.every(Number.isFinite) && clip.right.every(Number.isFinite), id);
    for (const channel of [clip.left, clip.right]) {
      // The step across the join must be no bigger than the sound's own steps around it.
      let nearby = 0;
      for (let i = 1; i < 2000; i++) {
        nearby = Math.max(nearby, Math.abs(channel[i] - channel[i - 1]), Math.abs(channel.at(-i) - channel.at(-i - 1)));
      }
      const seam = Math.abs(channel[0] - channel.at(-1));
      assert.ok(seam < Math.max(0.005, nearby / 4), `${id} jumps by ${seam} where the loop joins`);
    }
  }
});

test('every generated sample is equally loud, with peaks below -6 dBFS', () => {
  for (const [id, clip] of Object.entries(samples)) {
    const peak = db(peakOf(clip));
    assert.ok(peak <= -6 + 1e-6, `${id} peaks at ${peak.toFixed(1)}`);
    const loudness = Core.clipLoudness(clip);
    // Quieter only when its peaks would otherwise pass -6 dBFS.
    if (peak < -6.01) near(loudness, -24, 0.05, id);
    else assert.ok(loudness < -24, `${id}: ${loudness}`);
    assert.ok(loudness > -30, `${id} is far too quiet: ${loudness.toFixed(1)}`);
  }
});

test('pitched samples stay in A minor', () => {
  const inKey = new Set([9, 11, 0, 2, 4, 5, 7]); // A B C D E F G
  for (const id of ['synth-bass', 'picked-guitar', 'e-piano', 'pad']) {
    const mono = samples[id].left.map((x, i) => x + samples[id].right[i]);
    let [inside, outside] = [0, 0];
    for (let note = 28; note <= 84; note++) {
      const amount = strength(mono, 440 * 2 ** ((note - 69) / 12));
      if (inKey.has(note % 12)) inside += amount;
      else outside += amount;
    }
    assert.ok(inside > 20 * outside, `${id}: only ${(inside / outside).toFixed(1)} times more in key`);
  }
});

test('samples sit at different places in the stereo picture', () => {
  const lean = (id) => db(energy(samples[id].right) / energy(samples[id].left)) / 2;
  assert.ok(lean('picked-guitar') < -3, 'guitar leans left');
  assert.ok(lean('e-piano') > 3, 'electric piano leans right');
  assert.ok(lean('shaker') > 3, 'shaker leans right');
  near(lean('kick-snare'), 0, 0.1, 'kick and snare in the middle');
  near(lean('synth-bass'), 0, 0.1, 'bass in the middle');
});

test('every generated sample moves a needle past -10 VU', () => {
  for (const [id, { left, right }] of Object.entries(samples)) {
    const meter = Core.createLevelMeter();
    let highest = 0;
    for (let at = 0; at < left.length; at += 800) {
      const levels = meter.advance(left.slice(at, at + 800), right.slice(at, at + 800), 0, RATE);
      highest = Math.max(highest, levels.left, levels.right);
    }
    assert.ok(db(highest) > -10, `${id} reaches only ${db(highest).toFixed(1)} VU`);
  }
});

test('samples are the same every time, and quick to make', () => {
  for (const id of generated) {
    assert.deepEqual(Core.renderSample(id, 8000).left, Core.renderSample(id, 8000).left, id);
    assert.ok(timings[id] < 250, `${id} took ${timings[id].toFixed(0)} ms`);
  }
});

test('routes: one switch per sample and effect, every sample starting dry', () => {
  const params = Core.routeParams(['drive', 'echo', 'spring']);
  assert.equal(Object.keys(params).length, 72);
  assert.equal(Core.routeId('pad', 'echo'), 'pad>echo');
  assert.ok(Object.values(params).every((p) => p.type === 'switch' && p.default === false));
  const store = Core.createStore(params);
  Core.restore(params, store, JSON.stringify({ 'pad>echo': true, 'pad>bits': true, 'hats>echo': 'yes' }));
  assert.equal(store.get('pad>echo'), true);
  assert.equal(store.get('hats>echo'), false);
});

test('routing plan: linear effects shared when the rest of the route matches, others per sample', () => {
  const linear = ['eq', 'delay', 'echo', 'spring'];
  const sorted = (edges) => edges.map((e) => e.join(' -> ')).sort();
  const dry = Core.planRoutes([{ key: 'a', sample: 'pad', route: [] }], linear);
  assert.deepEqual(dry.copies, {});
  assert.deepEqual(sorted(dry.edges), ['a -> out']);

  const plan = Core.planRoutes([
    { key: 'a', sample: 'kick-snare', route: [] },
    { key: 'b', sample: 'picked-guitar', route: ['spring'] },
    { key: 'c', sample: 'synth-bass', route: ['drive'] },
    { key: 'd', sample: 'pad', route: ['drive', 'echo', 'spring'] },
    { key: 'e', sample: 'e-piano', route: ['echo', 'spring'] },
    { key: 'f', sample: 'hats', route: ['echo'] },
  ], linear);
  assert.deepEqual(plan.copies, {
    'spring>out': 'spring', 'drive@synth-bass': 'drive', 'echo>spring>out': 'echo',
    'drive@pad': 'drive', 'echo>out': 'echo',
  });
  assert.deepEqual(sorted(plan.edges), [
    'a -> out', 'b -> spring>out', 'c -> drive@synth-bass', 'd -> drive@pad',
    'drive@pad -> echo>spring>out', 'drive@synth-bass -> out', 'e -> echo>spring>out',
    'echo>out -> out', 'echo>spring>out -> spring>out', 'f -> echo>out', 'spring>out -> out',
  ]);

  // The worst case for five samples: one reverb, at most two echoes and five drives.
  const routes = [['drive', 'echo', 'spring'], ['drive', 'echo'], ['drive', 'spring'], ['drive'], ['echo', 'spring']];
  const worst = Core.planRoutes(routes.map((route, i) => ({ key: `s${i}`, sample: `x${i}`, route })), linear);
  const count = (id) => Object.values(worst.copies).filter((x) => x === id).length;
  assert.deepEqual([count('drive'), count('echo'), count('spring')], [4, 2, 1]);
});
