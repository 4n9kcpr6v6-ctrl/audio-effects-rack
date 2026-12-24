// Tests for the digital delay's settings (docs/digital-delay/spec.md, sections 2 and 5).
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../digital-delay.html', import.meta.url), 'utf8');
const Core = new Function(`${/<script id="core">([\s\S]*?)<\/script>/.exec(page)[1]}; return Core;`)();
const { PARAMS, NOTE_LENGTHS, delaySeconds, formatNote, speakNote, parseNote } = Core;

test('this page shows the digital delay, with the controls and defaults of section 2', () => {
  assert.equal(PARAMS, Core.EFFECT_PARAMS.delay);
  assert.deepEqual(Object.keys(PARAMS),
    ['power', 'time', 'feel', 'feedback', 'tone', 'stereo', 'mix', 'output']);
  const store = Core.createStore(PARAMS);
  assert.deepEqual(Object.keys(PARAMS).map((id) => store.get(id)),
    [true, 2, 'dotted', 35, 100, 50, 30, 0]);
  assert.deepEqual(NOTE_LENGTHS.map((n) => n.label), ['1/32', '1/16', '1/8', '1/4', '1/2', '1 bar']);
  assert.deepEqual(PARAMS.feel.options.map((o) => o.name), ['Straight', 'Dotted', 'Triplet']);
  assert.equal(PARAMS.feedback.max, 95);
});

test('every note and feel gives the time of section 2, at 96 BPM', () => {
  const ms = (feel) => NOTE_LENGTHS.map((_, i) => delaySeconds(i, feel) * 1000);
  const close = (actual, expected) => actual.forEach((a, i) => assert.ok(Math.abs(a - expected[i]) < 1e-9, `${a} ${expected[i]}`));
  close(ms('straight'), [78.125, 156.25, 312.5, 625, 1250, 2500]);
  close(ms('dotted'), [117.1875, 234.375, 468.75, 937.5, 1875, 3750]);
  close(ms('triplet'), [625 / 12, 625 / 6, 625 / 3, 1250 / 3, 2500 / 3, 5000 / 3]);
});

test('the readout shows the note, its feel and the milliseconds', () => {
  assert.equal(formatNote(2, 'dotted'), '1/8.\u2002469 ms');
  assert.equal(formatNote(3, 'triplet'), '1/4 3\u2002417 ms');
  assert.equal(formatNote(5, 'straight'), '1 bar\u20022500 ms');
  assert.equal(formatNote(0, 'triplet'), '1/32 3\u200252 ms');
  assert.equal(speakNote(2, 'dotted'), 'dotted eighth note, 469 milliseconds');
  assert.equal(speakNote(5, 'straight'), 'bar, 2500 milliseconds');
});

test('TIME clicks between six positions, by drag, wheel and keys', () => {
  const p = PARAMS.time;
  // 200 px covers all six positions: one every 40 px.
  assert.equal(Core.quantize(p, Core.fromPosition(p, 0.19)), 1);
  assert.equal(Core.quantize(p, Core.fromPosition(p, 0.21)), 1);
  assert.equal(Core.quantize(p, Core.fromPosition(p, 0.31)), 2);
  assert.equal(Core.quantize(p, Core.fromPosition(p, 0.31), true), 2); // Shift also clicks
  assert.equal(Core.stepBy(p, 2, 1), 3);
  assert.equal(Core.stepBy(p, 2, -1, true), 1);
  assert.equal(Core.stepBy(p, 2, 10), 5); // Page Up: the longest note
  assert.equal(Core.stepBy(p, 2, -10), 0);
  // Ticks at each position, evenly round the 270° sweep.
  assert.deepEqual(p.ticks.map((v) => -135 + 270 * Core.dialPosition(p, v)), [-135, -81, -27, 27, 81, 135]);
});

test('typing a note sets TIME; anything else changes nothing', () => {
  assert.equal(parseNote('1/32'), 0);
  assert.equal(parseNote(' 1/2 '), 4);
  for (const text of ['1', '1 bar', 'BAR', '1  bar']) assert.equal(parseNote(text), 5, text);
  for (const text of ['', '1/3', '469', '469 ms', '1/8.', 'abc']) assert.equal(parseNote(text), null, text);
});

test('a kept TIME from an older or edited setting still names a note', () => {
  assert.equal(formatNote(2.4, 'straight'), formatNote(2, 'straight'));
  assert.equal(formatNote(9, 'straight'), formatNote(5, 'straight'));
  assert.equal(formatNote(1, 'nonsense'), formatNote(1, 'straight'));
});

test('the sound settings follow the controls (section 9)', () => {
  const store = Core.createStore(PARAMS);
  let s = Core.digitalDelaySettings(store, 48000);
  assert.equal(s.seconds, 0.46875);
  assert.equal(s.feedback, 0.35);
  assert.equal(s.toneHz, 24000); // TONE 100%: half the sample rate, where nothing is filtered
  store.set('tone', 0);
  assert.equal(Core.digitalDelaySettings(store, 48000).toneHz, 1500);
  store.set('tone', 50);
  assert.ok(Math.abs(Core.digitalDelaySettings(store, 48000).toneHz - 6000) < 1e-9); // logarithmic
  store.set('stereo', 0);
  s = Core.digitalDelaySettings(store);
  assert.ok(Math.abs(s.leftGain - s.rightGain) < 1e-12); // centred
  store.set('stereo', 100);
  s = Core.digitalDelaySettings(store);
  assert.deepEqual([s.leftGain, Math.round(s.rightGain * 1e12)], [1, 0]); // all on the left first
  for (const stereo of [0, 25, 50, 100]) {
    store.set('stereo', stereo);
    s = Core.digitalDelaySettings(store);
    assert.ok(Math.abs(s.leftGain ** 2 + s.rightGain ** 2 - 1) < 1e-12, 'equal power');
  }
  store.set('mix', 0);
  assert.deepEqual([Core.digitalDelaySettings(store).dryGain, Core.digitalDelaySettings(store).wetGain], [1, 0]);
  store.set('feedback', 200);
  assert.equal(Core.digitalDelaySettings(store).feedback, 0.95);
  store.set('time', 5);
  assert.equal(Core.digitalDelaySettings(store).seconds, 3.75);
});
