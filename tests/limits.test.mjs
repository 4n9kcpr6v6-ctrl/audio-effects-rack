// The limit rules (presets spec section 2).
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countSave, currentDay, describeLimits, siteDate } from '../server/limits.js';

const START = '2026-12-25T14:20:00.000Z';
const later = (hours) => new Date(Date.parse(START) + hours * 3600e3);
const save = (over) => countSave({
  visitor: { dayStart: START, daySaves: 1 }, presets: 1, siteSaves: 0, creating: true, now: later(1), ...over,
});

test('the first save starts the day, and later ones count toward it', () => {
  assert.deepEqual(save({ visitor: undefined, presets: 0 }), { dayStart: later(1).toISOString(), daySaves: 1 });
  assert.deepEqual(save(), { dayStart: START, daySaves: 2 });
});

test('a day lasts exactly 24 hours, then the next save starts a new one', () => {
  const visitor = { dayStart: START, daySaves: 5 };
  assert.deepEqual(save({ visitor, now: new Date(later(24) - 1) }), { problem: 'SAVE_LIMIT', savesReturnAt: later(24).toISOString() });
  assert.deepEqual(save({ visitor, now: later(24) }), { dayStart: later(24).toISOString(), daySaves: 1 });
  assert.deepEqual(currentDay(visitor, later(24)), { dayStart: null, daySaves: 0 });
});

test('a 6th preset is refused, but changing one of 5 is not', () => {
  assert.equal(save({ presets: 4 }).problem, undefined);
  assert.equal(save({ presets: 5 }).problem, 'PRESET_LIMIT');
  assert.equal(save({ presets: 5, creating: false }).problem, undefined);
});

test('the site takes 50 saves a day, by the UTC calendar', () => {
  assert.equal(save({ siteSaves: 49 }).problem, undefined);
  assert.equal(save({ siteSaves: 50 }).problem, 'SITE_LIMIT');
  assert.equal(siteDate(new Date('2026-12-25T23:59:59Z')), '2026-12-25');
  assert.equal(siteDate(new Date('2026-12-26T00:00:00Z')), '2026-12-26');
});

test('limits say how many saves are left, and when they return', () => {
  assert.deepEqual(describeLimits(undefined, 0, later(0)), { presets: 0, maxPresets: 5, savesLeft: 5, savesReturnAt: null });
  assert.deepEqual(describeLimits({ dayStart: START, daySaves: 5 }, 3, later(2)),
    { presets: 3, maxPresets: 5, savesLeft: 0, savesReturnAt: later(24).toISOString() });
  assert.equal(describeLimits({ dayStart: START, daySaves: 5 }, 3, later(25)).savesLeft, 5);
});
