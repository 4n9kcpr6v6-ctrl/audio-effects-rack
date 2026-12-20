// Run with: node --test tests/core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const source = /<script id="core">([\s\S]*?)<\/script>/.exec(html)[1];
const Core = new Function(`${source}; return Core;`)();
const { PARAMS, fromPosition, toPosition, quantize, stepBy, format, speak, parse } = Core;

const near = (actual, expected, tolerance, what = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what} expected ${expected}, got ${actual}`);
const knobs = Object.entries(PARAMS).filter(([, p]) => p.type === 'knob');

test('parameters match the spec table', () => {
  const table = Object.fromEntries(knobs.map(([id, p]) =>
    [id, [p.min, p.max, p.default, p.step, p.fineStep, p.taper]]));
  assert.deepEqual(table, {
    input: [-24, 12, 0, 0.5, 0.1, 'linear'],
    time: [50, 1000, 350, 5, 1, 'log'],
    feedback: [0, 95, 35, 1, 0.1, 'linear'],
    age: [0, 100, 30, 1, 0.1, 'linear'],
    tone: [0, 100, 50, 1, 0.1, 'linear'],
    mix: [0, 100, 35, 1, 0.1, 'linear'],
    output: [-24, 12, 0, 0.5, 0.1, 'linear'],
  });
  assert.equal(PARAMS.mode.default, 'stereo');
  assert.equal(PARAMS.power.default, true);
});

test('ticks mark real values', () => {
  assert.deepEqual(PARAMS.time.ticks, [50, 100, 200, 500, 1000]);
  assert.deepEqual(PARAMS.input.ticks, [-24, -18, -12, -6, 0, 6, 12]);
  assert.equal(PARAMS.input.majorTick, 0);
  for (const id of ['feedback', 'age', 'tone', 'mix']) {
    assert.deepEqual(PARAMS[id].ticks, [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], id);
  }
});

test('feedback shares the 0-100% dial and stops at 95%', () => {
  for (const value of [0, 35, 95]) {
    near(Core.dialPosition(PARAMS.feedback, value), Core.dialPosition(PARAMS.mix, value), 1e-9);
  }
  near(Core.dialPosition(PARAMS.feedback, 95), 0.95, 1e-9);
  near(Core.dialPosition(PARAMS.time, 350), toPosition(PARAMS.time, 350), 1e-9);
});

test('tapers work in both directions', () => {
  near(fromPosition(PARAMS.time, 0.5), 223.6, 0.1);
  near(toPosition(PARAMS.time, 350), 0.65, 0.001);
  near(fromPosition(PARAMS.input, 0.5), -6, 1e-9);
  for (const [id, p] of knobs) {
    near(fromPosition(p, 0), p.min, 1e-9, id);
    near(fromPosition(p, 1), p.max, 1e-9, id);
    for (const pos of [0, 0.1, 0.37, 0.5, 0.9, 1]) {
      near(toPosition(p, fromPosition(p, pos)), pos, 1e-9, id);
    }
    assert.equal(fromPosition(p, -1), fromPosition(p, 0));
    assert.equal(fromPosition(p, 2), fromPosition(p, 1));
  }
});

test('drags round to multiples, wheel and keys add steps', () => {
  assert.equal(quantize(PARAMS.time, 352), 350);
  assert.equal(quantize(PARAMS.time, 352.4, true), 352);
  assert.equal(quantize(PARAMS.input, 0.3), 0.5);
  assert.equal(quantize(PARAMS.input, 0.31, true), 0.3);
  assert.ok(Object.is(quantize(PARAMS.input, -0.1), 0), 'no negative zero');
  assert.equal(quantize(PARAMS.feedback, 400), 95);

  assert.equal(stepBy(PARAMS.time, 351, 1), 356);
  assert.equal(stepBy(PARAMS.time, 351, -1, true), 350);
  assert.equal(stepBy(PARAMS.time, 350, 10), 400);
  assert.equal(stepBy(PARAMS.mix, 0.2, 1, true), 0.3);
  assert.equal(stepBy(PARAMS.time, 998, 1), 1000);
  assert.equal(stepBy(PARAMS.output, -24, -1), -24);
});

test('readouts and spoken values', () => {
  assert.equal(format(PARAMS.input, 0), '+0.0 dB');
  assert.equal(format(PARAMS.input, -0.04), '+0.0 dB');
  assert.equal(format(PARAMS.input, 12), '+12.0 dB');
  assert.equal(format(PARAMS.output, -6.5), '-6.5 dB');
  assert.equal(format(PARAMS.time, 350), '350 ms');
  assert.equal(format(PARAMS.mix, 35), '35%');
  assert.equal(format(PARAMS.mix, 35.4), '35.4%');
  assert.equal(speak(PARAMS.time, 350), '350 milliseconds');
  assert.equal(speak(PARAMS.input, -6.5), '-6.5 decibels');
});

test('typed values', () => {
  for (const text of ['350', '350 ms', '350ms', ' 350 MS ']) {
    assert.equal(parse(PARAMS.time, text), 350, text);
  }
  assert.equal(parse(PARAMS.time, '2000'), 1000);
  assert.equal(parse(PARAMS.time, '351.4'), 351);
  assert.equal(parse(PARAMS.input, '-6.5 dB'), -6.5);
  assert.equal(parse(PARAMS.input, '\u22123'), -3);
  assert.equal(parse(PARAMS.input, '+.5'), 0.5);
  assert.equal(parse(PARAMS.mix, '35.4%'), 35.4);
  for (const text of ['abc', '', '12abc', '350 dB', '1.2.3', '-']) {
    assert.equal(parse(PARAMS.time, text), null, text);
  }
});

test('every formatted value can be typed back in', () => {
  for (const [id, p] of knobs) {
    for (let v = p.min; v <= p.max; v = stepBy(p, v, 1, true)) {
      assert.equal(parse(p, format(p, v)), v, `${id} ${v}`);
      if (v === p.max) break;
    }
  }
});

test('store clamps, rejects bad values and notifies only on change', () => {
  const store = Core.createStore(PARAMS);
  for (const id of Object.keys(PARAMS)) assert.equal(store.get(id), PARAMS[id].default);
  const calls = [];
  const unsubscribe = store.subscribe((id, value) => calls.push([id, value]));
  store.set('time', 5000);
  store.set('time', 1000);
  store.set('time', NaN);
  store.set('mode', 'mono');
  store.set('mode', 'wide');
  store.set('power', 'off');
  store.set('power', false);
  assert.deepEqual(calls, [['time', 1000], ['mode', 'wide'], ['power', false]]);
  unsubscribe();
  store.set('time', 50);
  assert.equal(calls.length, 3);
  assert.equal(store.get('time'), 50);
});

test('needle angles match the printed scale', () => {
  const scale = { '-20': -38.6, '-10': -24.9, '-7': -16.5, '-5': -9.2, '-3': 0.1, '-2': 5.6,
    '-1': 11.8, 0: 18.7, 1: 26.5, 2: 35.2, 3: 45 };
  for (const [vu, angle] of Object.entries(scale)) {
    near(Core.needleAngle(10 ** (vu / 20)), angle, 0.06, `${vu} VU`);
  }
  assert.equal(Core.needleAngle(0), -45);
  assert.equal(Core.needleAngle(9), 45);
});

// ---- Meter levels ----

const RATE = 48000;
const toVu = (amplitude) => 20 * Math.log10(amplitude);
const sine = (dbfsRms, seconds, hz = 1000) => Float32Array.from({ length: seconds * RATE }, (_, i) =>
  Math.SQRT2 * 10 ** (dbfsRms / 20) * Math.sin(2 * Math.PI * hz * i / RATE));
const silence = (seconds) => new Float32Array(Math.round(seconds * RATE));

test('a sine wave at -18 dBFS reads 0 VU', () => {
  for (const [dbfs, vu] of [[-18, 0], [-28, -10], [-15, 3]]) {
    const levels = Core.createLevelMeter().advance(sine(dbfs, 1), silence(1), 0, RATE);
    near(toVu(levels.left), vu, 0.1, `${dbfs} dBFS`);
    assert.equal(levels.right, 0);
  }
});

test('the needle reaches 99% in about 300 ms and rests in silence', () => {
  const meter = Core.createLevelMeter();
  near(meter.advance(sine(-18, 0.3), silence(0.3), 0, RATE).left, 0.99, 0.01);
  assert.ok(meter.advance(silence(1), silence(1), 0, RATE).left < 1e-6);
});

test('only samples from the starting point are read', () => {
  const tone = sine(-18, 1);
  const whole = { ...Core.createLevelMeter().advance(tone, tone, 0, RATE) };
  const meter = Core.createLevelMeter();
  let last;
  for (let end = 800; end <= RATE; end += 800) {
    const from = Math.max(0, end - 2048); // overlapping windows, as the browser provides
    const window = tone.slice(from, end);
    last = meter.advance(window, window, window.length - 800, RATE);
  }
  near(last.left, whole.left, 1e-9);
});

test('peak lamps light at -6 dBFS and hold for 500 ms', () => {
  const meter = Core.createLevelMeter();
  const spike = silence(0.01);
  spike[5] = -0.49;
  assert.equal(meter.advance(spike, spike, 0, RATE).peakLeft, false);
  spike[5] = -0.51;
  const hit = { ...meter.advance(spike, silence(0.01), 0, RATE) };
  assert.equal(hit.peakLeft, true);
  assert.equal(hit.peakRight, false);
  assert.equal(meter.advance(silence(0.49), silence(0.49), 0, RATE).peakLeft, true);
  assert.equal(meter.advance(silence(0.02), silence(0.02), 0, RATE).peakLeft, false);
});

test('power off: needles fall gradually and lamps go out at once', () => {
  const meter = Core.createLevelMeter();
  const before = meter.advance(sine(-6, 1), sine(-6, 1), 0, RATE).left;
  const { left, peakLeft } = meter.fall(0.016);
  assert.ok(left < before && left > before / 2);
  assert.equal(peakLeft, false);
  assert.ok(meter.fall(2).left < 1e-6);
});

test('reduced motion: the needle moves gently', () => {
  const move = (reduced) =>
    Core.createLevelMeter().advance(sine(-18, 0.016), silence(0.016), 0, RATE, reduced).left;
  assert.ok(move(true) < move(false) / 20);
});

// ---- Delay settings ----

const settingsFor = (changes = {}) => {
  const store = Core.createStore(PARAMS);
  for (const [id, value] of Object.entries(changes)) store.set(id, value);
  return Core.delaySettings(store);
};

test('delay settings follow the knobs', () => {
  const d = settingsFor();
  assert.equal(d.inputGain, 1);
  assert.equal(d.timeLeft, 0.35);
  assert.equal(d.timeRight, 0.35);
  near(d.dryGain ** 2 + d.echoGain ** 2, 1, 1e-12, 'equal power');
  near(settingsFor({ output: -6 }).outputGain, 0.501, 0.001);
  near(settingsFor({ mix: 0 }).echoGain, 0, 1e-12);
  near(settingsFor({ mix: 100 }).dryGain, 0, 1e-12);
  near(settingsFor({ mode: 'wide', time: 1000 }).timeRight, 1.15, 1e-12);
  assert.equal(settingsFor({ mode: 'pingpong' }).crossed, true);
  near(settingsFor({ tone: 0 }).toneHz, 1200, 1e-6);
  near(settingsFor({ tone: 100 }).toneHz, 18000, 1e-6);
  near(settingsFor({ age: 0 }).loopHz, 14000, 1e-6);
  near(settingsFor({ age: 100 }).loopHz, 3500, 1e-6);
  assert.equal(settingsFor({ age: 0 }).wow, 0);
  assert.equal(settingsFor({ age: 100 }).wow, 0.003);
  assert.equal(settingsFor({ feedback: 95 }).feedback, 0.95);
});

test('the limiter leaves normal levels alone and never passes -1 dBFS', () => {
  const ceiling = 10 ** (-1 / 20);
  let last = -Infinity;
  for (let x = -32; x <= 32; x += 0.01) {
    const y = Core.limitSample(x);
    if (Math.abs(x) <= 0.7) assert.equal(y, x);
    assert.ok(Math.abs(y) <= ceiling + 1e-12);
    assert.ok(y >= last);
    last = y;
  }
});

// ---- Clips ----

const clips = Core.renderClips(RATE);
const peakOf = (clip) => Math.max(...[clip.left, clip.right].map((c) =>
  c.reduce((most, x) => Math.max(most, Math.abs(x)), 0)));

// Pitch of a stretch of audio, from the strongest repeat period.
function pitchOf(samples, from, length, low, high) {
  const part = samples.slice(from, from + length);
  const match = (lag) => {
    let sum = 0;
    for (let i = 0; i + lag < part.length; i++) sum += part[i] * part[i + lag];
    return sum / (part.length - lag);
  };
  let best = Math.floor(RATE / high);
  for (let lag = best; lag <= RATE / low; lag++) if (match(lag) > match(best)) best = lag;
  const [a, b, c] = [match(best - 1), match(best), match(best + 1)];
  return RATE / (best + (a - c) / (2 * (a - 2 * b + c)));
}

test('clips are 5 seconds long and peak at -10 dBFS', () => {
  assert.deepEqual(Object.keys(clips), ['drums', 'guitar', 'keys', 'all']);
  for (const [name, clip] of Object.entries(clips)) {
    assert.equal(clip.left.length, 5 * RATE, name);
    assert.equal(clip.right.length, 5 * RATE, name);
    near(20 * Math.log10(peakOf(clip)), -10, 0.01, name);
  }
});

test('clips join end to start without a jump', () => {
  for (const [name, clip] of Object.entries(clips)) {
    for (const channel of [clip.left, clip.right]) {
      assert.ok(Math.abs(channel[0] - channel.at(-1)) < 0.01, name);
    }
  }
});

test('ALL is the three parts mixed together', () => {
  const { drums, guitar, keys, all } = clips;
  let level = null;
  for (let i = 0; i < all.left.length; i += 997) {
    const sum = drums.left[i] + guitar.left[i] + keys.left[i];
    if (Math.abs(sum) < 0.01) continue;
    level ??= all.left[i] / sum;
    near(all.left[i] / sum, level, 1e-3);
  }
  assert.ok(level > 0.3 && level <= 1, `level ${level}`);
});

test('clips sit at different places in the stereo picture', () => {
  const energy = (c) => c.reduce((sum, x) => sum + x * x, 0);
  assert.ok(energy(clips.guitar.left) > 2 * energy(clips.guitar.right));
  assert.ok(energy(clips.keys.right) > 2 * energy(clips.keys.left));
});

test('guitar strings are in tune', () => {
  const sixteenth = 5 * RATE / 32;
  for (const [at, hz] of [[0, 220], [3, 261.63], [6, 329.63], [16, 174.61]]) {
    const pitch = pitchOf(clips.guitar.left, Math.round((at + 0.8) * sixteenth), 8000, hz * 0.75, hz * 1.4);
    const cents = 1200 * Math.log2(pitch / hz);
    assert.ok(Math.abs(cents) < 8, `${hz} Hz is off by ${cents.toFixed(1)} cents`);
  }
});

test('every clip moves a needle past -10 VU', () => {
  for (const [name, { left, right }] of Object.entries(clips)) {
    const meter = Core.createLevelMeter();
    let highest = 0;
    for (let at = 0; at < left.length; at += 800) {
      const levels = meter.advance(left.slice(at, at + 800), right.slice(at, at + 800), 0, RATE);
      highest = Math.max(highest, levels.left, levels.right);
    }
    assert.ok(toVu(highest) > -10, `${name} reaches only ${toVu(highest).toFixed(1)} VU`);
  }
});

test('clips are the same every time', () => {
  assert.deepEqual(Core.renderClips(8000).all.left, Core.renderClips(8000).all.left);
});
