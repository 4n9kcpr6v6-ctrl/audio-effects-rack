// Tests for the graphic EQ's settings (docs/graphic-eq/spec.md, section 2).
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../graphic-eq.html', import.meta.url), 'utf8');
const Core = new Function(`${/<script id="core">([\s\S]*?)<\/script>/.exec(page)[1]}; return Core;`)();
const { PARAMS, EQ_BANDS, bandScale, quantizeBand, stepBand, formatBand, speakBand, parseBand } = Core;

test('this page shows the EQ: 15 bands, RANGE, OUT and POWER', () => {
  assert.equal(PARAMS, Core.EFFECT_PARAMS.eq);
  assert.deepEqual(EQ_BANDS.map((b) => b.hz),
    [25, 40, 63, 100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 6300, 10000, 16000]);
  assert.deepEqual(EQ_BANDS.map((b) => b.id), ['b25', 'b40', 'b63', 'b100', 'b160', 'b250', 'b400',
    'b630', 'b1k', 'b1k6', 'b2k5', 'b4k', 'b6k3', 'b10k', 'b16k']);
  assert.deepEqual(EQ_BANDS.map((b) => b.label).slice(7, 11), ['630', '1K', '1.6K', '2.5K']);
  assert.equal(EQ_BANDS[9].name, '1.6 kHz');
  assert.equal(PARAMS.b1k6.band, '1.6 kilohertz');
  for (const { id } of EQ_BANDS) {
    assert.deepEqual([PARAMS[id].min, PARAMS[id].max, PARAMS[id].default], [-12, 12, 0], id);
  }
  assert.deepEqual(PARAMS.range.options.map((o) => o.value), [12, 6]);
  assert.equal(PARAMS.range.default, 12);
  assert.deepEqual(Object.keys(PARAMS), ['power', ...EQ_BANDS.map((b) => b.id), 'range', 'output']);
});

test('RANGE keeps every slider where it is, and halves its boost', () => {
  const store = Core.createStore(PARAMS);
  store.set('b1k', 8);
  assert.equal(formatBand(store.get('b1k'), bandScale(store.get('range'))), '+8.0 dB');
  store.set('range', 6);
  assert.equal(store.get('b1k'), 8);
  assert.equal(formatBand(store.get('b1k'), bandScale(store.get('range'))), '+4.0 dB');
  assert.equal(speakBand(-8, 0.5), 'minus 4 decibels');
  assert.equal(speakBand(0, 0.5), '0 decibels');
});

test('steps are in actual decibels at either range', () => {
  const p = PARAMS.b250;
  assert.equal(stepBand(p, 0, 1, 1), 0.5);           // +0.5 dB at ±12
  assert.equal(stepBand(p, 0, 0.5, 1), 1);           // +0.5 dB at ±6: the slider moves twice as far
  assert.equal(stepBand(p, 0, 0.5, 1, true), 0.2);   // fine: +0.1 dB
  assert.equal(stepBand(p, 11.8, 1, 1), 12);         // clamped
  assert.equal(stepBand(p, 0, 1, 10), 5);            // Page Up
  assert.equal(quantizeBand(p, 3.3, 1), 3.5);
  assert.equal(quantizeBand(p, 3.3, 0.5), 3);        // 1.5 dB
  assert.equal(formatBand(0.1, 0.5), '+0.05 dB');    // a fine step at ±12, seen at ±6
  assert.equal(formatBand(-12, 1), '-12.0 dB');
  assert.equal(formatBand(-0, 1), '+0.0 dB');
});

test('typed values are actual decibels, clamped to the current range', () => {
  const p = PARAMS.b4k;
  assert.equal(parseBand(p, '3.5', 1), 3.5);
  assert.equal(parseBand(p, '+3.5 dB', 1), 3.5);
  assert.equal(parseBand(p, '\u22124 dB', 1), -4);
  assert.equal(parseBand(p, '-4', 0.5), -8);
  assert.equal(parseBand(p, '20', 0.5), 12);         // +6 dB, the top at ±6
  assert.equal(parseBand(p, '2.25', 0.5), 4.6);      // rounded to 2.3 dB, then a position
  assert.equal(parseBand(p, 'abc', 1), null);
  assert.equal(parseBand(p, '3 Hz', 1), null);
});

test('each band narrows as it moves further, and RANGE halves its boost', () => {
  const store = Core.createStore(PARAMS);
  const flat = Core.eqSettings(store);
  assert.ok(flat.bands.every((b) => b.boost === 0 && Math.abs(b.q - 0.7) < 1e-9));
  assert.equal(flat.outputGain, 1);
  store.set('b1k', 12);
  store.set('b100', -6);
  const full = Core.eqSettings(store).bands;
  assert.equal(full[8].hz, 1000);
  assert.equal(full[8].boost, 12);
  assert.ok(Math.abs(full[8].q - 2.1) < 1e-9);
  assert.equal(full[3].boost, -6);
  assert.ok(full[3].q > 0.7 && full[3].q < full[8].q, 'half a move is in between');
  store.set('range', 6);
  assert.equal(Core.eqSettings(store).bands[8].boost, 6);
  store.set('output', -6);
  assert.ok(Math.abs(Core.eqSettings(store).outputGain - 0.501) < 0.001);
});
