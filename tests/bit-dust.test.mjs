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
