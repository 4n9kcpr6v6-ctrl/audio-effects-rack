// Tests for the digitizer's settings (docs/bit-dust/spec.md, section 2).
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../bit-dust.html', import.meta.url), 'utf8');
const Core = new Function(`${/<script id="core">([\s\S]*?)<\/script>/.exec(page)[1]}; return Core;`)();
const { PARAMS, format, speak, parse, quantize, stepBy, fromPosition, dialPosition } = Core;

test('this page shows the digitizer, with the controls and defaults of section 2', () => {
  assert.equal(PARAMS, Core.EFFECT_PARAMS.bits);
  assert.deepEqual(Object.keys(PARAMS),
    ['power', 'bits', 'rate', 'filter', 'noise', 'random', 'mix', 'output']);
  const store = Core.createStore(PARAMS);
  assert.deepEqual(Object.keys(PARAMS).map((id) => store.get(id)), [true, 12, 22000, 50, 20, 0, 100, 0]);
  assert.deepEqual([PARAMS.bits.min, PARAMS.bits.max, PARAMS.rate.min, PARAMS.rate.max], [1, 16, 500, 48000]);
});

test('BITS turns smoothly, with one decimal', () => {
  const p = PARAMS.bits;
  assert.equal(format(p, 12), '12.0 bit');
  assert.equal(format(p, 7.5), '7.5 bit');
  assert.equal(speak(p, 7.5), '7.5 bits');
  assert.equal(stepBy(p, 12, -1), 11.5);
  assert.equal(stepBy(p, 12, -1, true), 11.9);
  assert.equal(quantize(p, 7.43, true), 7.4);
  assert.equal(parse(p, '6 bit'), 6);
  assert.equal(parse(p, '6.25'), 6.3);
});

test('RATE reads in kHz from 1 kHz, and in Hz below', () => {
  const p = PARAMS.rate;
  assert.deepEqual([500, 999, 1000, 4410, 9990, 10000, 22000, 48000].map((v) => format(p, v)),
    ['500 Hz', '999 Hz', '1.00 kHz', '4.41 kHz', '9.99 kHz', '10.0 kHz', '22.0 kHz', '48.0 kHz']);
  assert.equal(speak(p, 22000), '22 kilohertz');
  assert.equal(speak(p, 4410), '4.41 kilohertz');
  assert.equal(speak(p, 500), '500 hertz');
});

test('RATE steps by a share of its value: 1%, or 0.2% with Shift', () => {
  const p = PARAMS.rate;
  assert.equal(stepBy(p, 22000, 1), 22220);
  assert.equal(stepBy(p, 1000, -1), 990.1); // down divides by 1.01, so up and down cancel
  assert.equal(stepBy(p, stepBy(p, 4410, 1), -1), 4410);
  assert.equal(stepBy(p, 22000, 1, true), 22044);
  assert.equal(stepBy(p, 600, -100), 500); // stops at the ends
  assert.equal(stepBy(p, 40000, 100), 48000);
  // Drags and typed values round to three significant figures.
  assert.equal(quantize(p, fromPosition(p, 0.5)), 4900);
  assert.equal(quantize(p, 22049), 22000);
  assert.equal(quantize(p, 512.4), 512);
  // Ticks spread by the log taper: 500 Hz at the bottom, 48 kHz at the top.
  assert.deepEqual([dialPosition(p, 500), dialPosition(p, 48000)], [0, 1]);
});

test('typed rates: 8k, 8 kHz, 8000 or 8000 Hz', () => {
  const p = PARAMS.rate;
  for (const text of ['8k', '8 kHz', '8KHZ', '8000', '8000 Hz', ' 8000hz ']) assert.equal(parse(p, text), 8000, text);
  assert.equal(parse(p, '4.41k'), 4410);
  assert.equal(parse(p, '100'), 500); // clamped
  for (const text of ['', 'abc', '8 ms', '-8k', '8 kbps']) assert.equal(parse(p, text), null, text);
});

// ---- The digitizer's sound (section 9), run sample by sample in Node ----
const SR = 48000;
const settingsOf = (set = {}) => {
  const store = Core.createStore(PARAMS);
  for (const [k, v] of Object.entries(set)) store.set(k, v);
  return Core.bitDustSettings(store);
};
function run(set, signal, seconds = 1) {
  const d = Core.createDigitizer(SR, 7);
  const n = Math.round(SR * seconds);
  const inL = new Float32Array(n), inR = new Float32Array(n), outL = new Float32Array(n), outR = new Float32Array(n);
  for (let i = 0; i < n; i++) inL[i] = inR[i] = signal(i / SR);
  const s = settingsOf(set);
  for (let i = 0; i < n; i += 128) {
    d.process(inL.subarray(i, i + 128), inR.subarray(i, i + 128), outL.subarray(i, i + 128), outR.subarray(i, i + 128), s);
  }
  return { inL, outL, outR };
}
const sine = (hz, a = 0.5) => (t) => a * Math.sin(2 * Math.PI * hz * t);
const db = (x) => 20 * Math.log10(x);
const rms = (a, from = 0, to = a.length) => { let e = 0; for (let i = from; i < to; i++) e += a[i] ** 2; return Math.sqrt(e / (to - from)); };
const errorDb = ({ inL, outL }) => db(rms(inL.map((x, i) => outL[i] - x)));
function levelAt(a, hz, from = 4800) { // the size of one frequency in a signal
  let re = 0, im = 0;
  for (let i = from; i < a.length; i++) { const w = 2 * Math.PI * hz * i / SR; re += a[i] * Math.cos(w); im += a[i] * Math.sin(w); }
  return db(2 * Math.hypot(re, im) / (a.length - from));
}

test('the settings follow the controls', () => {
  const s = settingsOf();
  assert.deepEqual([s.bits, s.rate, s.filter, s.random, s.dryGain, s.wetGain], [12, 22000, 0.5, 0, Math.cos(Math.PI / 2), 1]);
  assert.ok(Math.abs(db(s.noise) - (-66 + 36 * 19 / 99)) < 1e-9);
  assert.equal(settingsOf({ noise: 0 }).noise, 0);
  assert.ok(Math.abs(db(settingsOf({ noise: 1 }).noise) + 66) < 1e-9);
  assert.ok(Math.abs(db(settingsOf({ noise: 100 }).noise) + 30) < 1e-9);
});

test('at 16 bits, 48 kHz, no noise and no randomness, the sound passes unchanged (within -90 dB)', () => {
  for (const filter of [0, 50, 100]) {
    const r = run({ bits: 16, rate: 48000, noise: 0, filter }, sine(997, 0.7));
    assert.ok(errorDb(r) < -90, `FILTER ${filter}: ${errorDb(r).toFixed(1)} dB`);
  }
});

test('BITS: about 6 dB more error for each bit removed, smoothly in between', () => {
  const err = (bits) => errorDb(run({ bits, rate: 48000, noise: 0, filter: 0 }, sine(997, 0.7), 0.5));
  for (const bits of [12, 8, 4]) {
    const more = err(bits - 1) - err(bits);
    assert.ok(more > 5 && more < 7, `${bits} to ${bits - 1}: ${more.toFixed(2)} dB`);
  }
  const between = err(7.5);
  assert.ok(between > err(8) + 2 && between < err(7) - 2, 'between whole bits');
});

test('RATE: a tone above half the rate folds back; FILTER at 100% lowers it by at least 24 dB', () => {
  // 7 kHz held at 10 kHz folds back to 3 kHz.
  const raw = run({ bits: 16, rate: 10000, noise: 0, filter: 0 }, sine(7000));
  const smooth = run({ bits: 16, rate: 10000, noise: 0, filter: 100 }, sine(7000));
  assert.ok(levelAt(raw.outL, 3000) > -16, `folded tone ${levelAt(raw.outL, 3000).toFixed(1)} dB`);
  assert.ok(levelAt(raw.outL, 3000) - levelAt(smooth.outL, 3000) >= 24,
    `FILTER lowers it by ${(levelAt(raw.outL, 3000) - levelAt(smooth.outL, 3000)).toFixed(1)} dB`);
  // A tone well under half the rate keeps its level through the filter.
  const low = run({ bits: 16, rate: 10000, noise: 0, filter: 100 }, sine(500));
  assert.ok(Math.abs(levelAt(low.outL, 500) - db(0.5)) < 0.5);
});

test('NOISE: hiss at its level while sound plays, gone within 300 ms of silence', () => {
  // A quiet low tone, then silence from 0.5 s.
  const r = run({ bits: 16, rate: 48000, noise: 100, filter: 0 }, (t) => (t < 0.5 ? 0.1 * Math.sin(2 * Math.PI * 50 * t) : 0), 1);
  const hiss = r.outL.map((y, i) => y - r.inL[i]);
  const during = db(rms(hiss, 4800, 24000));
  assert.ok(Math.abs(during - -30) < 1, `hiss while playing ${during.toFixed(1)} dBFS`);
  const after = db(rms(hiss, Math.round(0.8 * SR), SR) + 1e-12);
  assert.ok(after < -90, `300 ms after silence ${after.toFixed(1)} dBFS`);
  // and it comes back within 5 ms of sound
  const back = run({ bits: 16, rate: 48000, noise: 100, filter: 0 }, (t) => (t > 0.5 ? 0.1 * Math.sin(2 * Math.PI * 50 * t) : 0), 0.6);
  const reopened = back.outL.map((y, i) => y - back.inL[i]);
  assert.ok(db(rms(reopened, Math.round(0.505 * SR), Math.round(0.51 * SR))) > -33);
});

test('both sides are processed alike', () => {
  const r = run({ bits: 6, rate: 8000, noise: 0, filter: 30 }, sine(1234));
  assert.ok(r.outL.every((x, i) => x === r.outR[i]));
});
