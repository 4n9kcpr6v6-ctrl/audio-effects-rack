// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const delayPage = read('index.html');
const drivePage = read('tube-drive.html');
const scriptIn = (html, id) => new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`).exec(html)[1];
const loadCore = (html) => new Function(`${scriptIn(html, 'core')}; return Core;`)();
const Core = loadCore(drivePage);
const { PARAMS, fromPosition, toPosition, format, speak, parse } = Core;

const near = (actual, expected, tolerance, what = '') =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${what} expected ${expected}, got ${actual}`);

// ---- Shared code ----

// Splits code at its "---- Name ----" headings. Notes in parentheses are not part of a name.
function sections(code) {
  const parts = code.split(/^\s*(?:\/\/|\/\*) ---- (.+?) -{4,}(?: \*\/)?$/m);
  const found = {};
  for (let i = 1; i < parts.length; i += 2) {
    found[parts[i].replace(/\s*\(.*\)$/, '')] = parts[i + 1].trim();
  }
  return found;
}

const blocks = {
  styles: (html) => /<style>([\s\S]*?)<\/style>/.exec(html)[1],
  core: (html) => scriptIn(html, 'core'),
  audio: (html) => scriptIn(html, 'audio'),
  ui: (html) => scriptIn(html, 'ui'),
};

// The only sections that may differ between the pages. Anything else must match exactly.
const OWN = {
  styles: ['Tubes'],
  core: ['Parameters', 'Delay settings', 'Drive settings', 'Exports'],
  audio: ['The delay', 'The drive', 'Exports'],
  ui: ['Tubes', 'Startup', 'Animation loop: the only place that draws changes'],
};

test('shared code is identical in both pages', () => {
  for (const [block, extract] of Object.entries(blocks)) {
    const delay = sections(extract(delayPage));
    const drive = sections(extract(drivePage));
    const names = new Set([...Object.keys(delay), ...Object.keys(drive)]);
    const shared = [...names].filter((name) => !OWN[block].includes(name));
    assert.ok(shared.length >= 3, `${block}: found only ${shared.length} shared sections`);
    for (const name of shared) {
      assert.ok(delay[name] === drive[name], `"${name}" in ${block} differs between the pages`);
    }
  }
  assert.deepEqual(Core.PLAYER_PARAMS, loadCore(delayPage).PLAYER_PARAMS);
});

// ---- Parameters ----

test('parameters match the spec table', () => {
  const table = Object.fromEntries(Object.entries(PARAMS).filter(([, p]) => p.type === 'knob')
    .map(([id, p]) => [id, [p.min, p.max, p.default, p.step, p.fineStep, p.taper]]));
  assert.deepEqual(table, {
    drive: [0, 100, 40, 1, 0.1, 'linear'],
    bias: [0, 100, 25, 1, 0.1, 'linear'],
    lowcut: [20, 500, 80, 5, 1, 'log'],
    tone: [0, 100, 60, 1, 0.1, 'linear'],
    mix: [0, 100, 100, 1, 0.1, 'linear'],
    output: [-24, 12, 0, 0.5, 0.1, 'linear'],
  });
  assert.equal(PARAMS.voice.default, 'warm');
  assert.deepEqual(PARAMS.voice.options.map((o) => o.value), ['warm', 'crunch', 'fuzz']);
  assert.equal(PARAMS.power.default, true);
});

test('LOW CUT: taper, ticks, readout and typing', () => {
  const p = PARAMS.lowcut;
  near(fromPosition(p, 0.5), 100, 1e-9);
  near(toPosition(p, 500), 1, 1e-9);
  assert.deepEqual(p.ticks, [20, 50, 100, 200, 500]);
  assert.equal(format(p, 80), '80 Hz');
  assert.equal(speak(p, 80), '80 hertz');
  for (const text of ['120', '120 Hz', '120hz']) assert.equal(parse(p, text), 120, text);
  assert.equal(parse(p, '9000'), 500);
  assert.equal(parse(p, '120 ms'), null);
});
