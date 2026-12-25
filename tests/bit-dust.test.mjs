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

// ---- RANDOM (section 9), with a fixed seed ----
function glitchRun(random, seconds, signal = sine(220), set = {}) {
  const d = Core.createDigitizer(SR, 42);
  const n = Math.round(SR * seconds);
  const inL = new Float32Array(n), outL = new Float32Array(n), outR = new Float32Array(n);
  const burst = new Uint8Array(n); // 1 where a noise burst may be playing
  for (let i = 0; i < n; i++) inL[i] = signal(i / SR);
  const { kinds, ...controls } = set;
  const s = { ...settingsOf({ bits: 16, rate: 48000, noise: 0, filter: 0, random: random * 100, ...controls }), kinds }; // RANDOM is stored in percent
  let before = 0;
  for (let i = 0; i < n; i += 128) {
    const bursts = d.stats.burst;
    d.process(inL.subarray(i, i + 128), inL.subarray(i, i + 128), outL.subarray(i, i + 128), outR.subarray(i, i + 128), s);
    const now = d.stats.playing === 'burst' || d.stats.burst > bursts;
    if (now || before) burst.fill(1, Math.max(0, i - 128), i + 128);
    before = now;
  }
  return { d, inL, outL, outR, burst };
}
const count = (stats) => stats.dropout + stats.stutter + stats.flicker + stats.burst;
// The largest change from one sample to the next, leaving out noise bursts, which are hiss.
const largestStep = (a, skip) => { let m = 0; for (let i = 1; i < a.length; i++) if (!skip?.[i]) m = Math.max(m, Math.abs(a[i] - a[i - 1])); return m; };

test('RANDOM 0% changes nothing', () => {
  const { d, inL, outL } = glitchRun(0, 5);
  assert.equal(count(d.stats), 0);
  assert.deepEqual([d.stats.slowest, d.stats.fastest], [1, 1]);
  assert.ok(errorDb({ inL, outL }) < -90);
});

test('up to 33%, only the rate wanders, by up to a third of an octave', () => {
  const { d } = glitchRun(1 / 3, 60, sine(220), { rate: 8000 });
  assert.equal(count(d.stats), 0);
  assert.ok(d.stats.fastest > 2 ** (1 / 6) && d.stats.fastest <= 2 ** (1 / 3) + 1e-9, `fastest ${d.stats.fastest}`);
  assert.ok(d.stats.slowest < 2 ** (-1 / 6) && d.stats.slowest >= 2 ** (-1 / 3) - 1e-9, `slowest ${d.stats.slowest}`);
  assert.ok(glitchRun(0.1, 60).d.stats.fastest <= 2 ** 0.1 + 1e-9, 'gentle at first');
});

test('above 33%, glitches come more often, up to about two a second at 100%', () => {
  const at = (r) => count(glitchRun(r, 120).d.stats) / 120;
  const half = at(0.5), most = at(0.75), all = at(1);
  assert.ok(half > 0.05 && half < 0.3, `50%: ${half.toFixed(2)} a second`);
  assert.ok(most > half && all > most, 'more often as it rises');
  assert.ok(all > 1.5 && all < 2.5, `100%: ${all.toFixed(2)} a second`);
  const kinds = glitchRun(1, 120).d.stats;
  for (const type of ['dropout', 'stutter', 'flicker', 'burst']) assert.ok(kinds[type] > 20, `${type}: ${kinds[type]}`);
});

test('left and right always glitch together', () => {
  // With the same sound on both sides, they differ only during a noise burst, whose hiss is
  // drawn for each side, like a converter's.
  const { outL, outR, burst, d } = glitchRun(1, 30);
  assert.ok(d.stats.burst > 0 && d.stats.dropout > 0 && d.stats.stutter > 0);
  for (let i = 0; i < outL.length; i++) if (!burst[i]) assert.equal(outL[i], outR[i], `apart at sample ${i}`);
});

test('no glitch steps further than the music itself does', () => {
  // Bursts are hiss, which steps by nature, so they are left out here. The rate still wanders
  // at 100%, down to 38 kHz, where each sample is held for up to two: twice the music's step.
  // A stutter crossfades over 2 ms (96 samples) between the live sound and its piece, which
  // can be opposite: at most the full swing of the music spread over those samples.
  for (const signal of [sine(220), sine(1000, 0.3), (t) => 0.4 * Math.sin(2 * Math.PI * 110 * t) + 0.2 * Math.sin(2 * Math.PI * 660 * t)]) {
    const { inL, outL, d } = glitchRun(1, 60, signal, { kinds: ['dropout', 'stutter', 'flicker'] });
    assert.ok(d.stats.dropout > 20 && d.stats.stutter > 20 && d.stats.flicker > 20 && d.stats.burst === 0);
    const own = largestStep(inL);
    const crossfade = 2 * inL.reduce((m, x) => Math.max(m, Math.abs(x)), 0) / 96;
    assert.ok(largestStep(outL) <= own * 2.1 + crossfade, `largest step ${largestStep(outL).toFixed(4)} vs the music's ${own.toFixed(4)}`);
  }
  // A noise burst fades in and out too: it rises over 2 ms, not at once.
  const { outL, inL, d } = glitchRun(1, 30, () => 0, { kinds: ['burst'] });
  assert.ok(d.stats.burst > 20);
  const start = outL.findIndex((x) => x !== 0);
  const early = Math.max(...outL.slice(start, start + 20).map(Math.abs));
  const later = Math.max(...outL.slice(start + 200, start + 400).map(Math.abs));
  assert.ok(early < later / 3, `first 20 samples ${early.toFixed(3)}, later ${later.toFixed(3)}`);
  assert.ok(inL.length === outL.length);
});
