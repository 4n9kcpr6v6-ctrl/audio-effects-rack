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
  core: ['Parameters', 'Delay settings', 'Drive settings', 'Tube glow', 'Exports'],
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

// ---- Drive ----

const RATE = 48000;
const settingsFor = (changes = {}) => {
  const store = Core.createStore(PARAMS);
  for (const [id, value] of Object.entries(changes)) store.set(id, value);
  return Core.driveSettings(store);
};
const VOICE_NAMES = ['warm', 'crunch', 'fuzz'];

// The driven sound, without filters.
function play(samples, changes) {
  const voice = changes.voice ?? 'warm';
  const { driveGain, offsets, levels } = settingsFor(changes);
  const still = Core.shapeSample(voice, offsets[voice]);
  const push = driveGain * Core.VOICES[voice].trim;
  return samples.map((x) =>
    levels[voice] * (Core.shapeSample(voice, x * push + offsets[voice]) - still));
}

// Strength of harmonics 1-9 of a steady note, relative to the first.
function harmonics(changes) {
  const size = 4800;
  const note = Float64Array.from({ length: size }, (_, i) => 0.2 * Math.sin(2 * Math.PI * 10 * i / size));
  const out = play(note, changes);
  const strength = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
    let re = 0;
    let im = 0;
    out.forEach((y, i) => {
      re += y * Math.cos(2 * Math.PI * 10 * n * i / size);
      im += y * Math.sin(2 * Math.PI * 10 * n * i / size);
    });
    return Math.hypot(re, im);
  });
  return strength.map((x) => x / strength[0]);
}

test('drive settings follow the knobs', () => {
  near(settingsFor({ drive: 0 }).driveGain, 1, 1e-9);
  near(settingsFor({ drive: 100 }).driveGain, 63.1, 0.01);
  near(settingsFor({ tone: 0 }).toneHz, 1200, 1e-6);
  near(settingsFor({ tone: 100 }).toneHz, 18000, 1e-6);
  assert.equal(settingsFor({ lowcut: 200 }).lowcutHz, 200);
  assert.deepEqual([settingsFor({ mix: 0 }).cleanGain, settingsFor({ mix: 0 }).drivenGain], [1, 0]);
  assert.equal(settingsFor({ bias: 0 }).offsets.warm, 0);
  const { levels } = settingsFor({ voice: 'fuzz' });
  assert.ok(levels.fuzz > 0 && levels.warm === 0 && levels.crunch === 0);
});

test('curves rise smoothly, stay within 1 and leave quiet sound alone', () => {
  for (const voice of VOICE_NAMES) {
    near(Core.shapeSample(voice, 0.001) / 0.001, 1, 0.01, voice);
    let last = -Infinity;
    for (let x = -8; x <= 8; x += 0.01) {
      const y = Core.shapeSample(voice, x);
      assert.ok(y >= last && Math.abs(y) <= 1, `${voice} at ${x}`);
      last = y;
    }
  }
});

test('more drive adds harmonics in every voice', () => {
  for (const voice of VOICE_NAMES) {
    const amount = (drive) => Math.hypot(...harmonics({ voice, drive }).slice(1));
    assert.ok(amount(50) > amount(0) && amount(100) > amount(50), voice);
  }
  const at = (voice) => Math.hypot(...harmonics({ voice }).slice(1));
  assert.ok(at('warm') < at('crunch') && at('crunch') < at('fuzz'), 'voices grow rougher');
});

test('BIAS 0 adds odd harmonics only; raising it adds even ones', () => {
  for (const voice of VOICE_NAMES) {
    const even = (bias) => Math.hypot(...[1, 3, 5, 7].map((i) => harmonics({ voice, bias })[i]));
    assert.ok(even(0) < 1e-9, voice);
    assert.ok(even(25) > 0.003 && even(100) > even(25), `${voice} ${even(25)} ${even(100)}`);
  }
});

// The same second-order filters the browser uses for LOW CUT and TONE.
function filter(samples, hz, isHighPass) {
  const w = 2 * Math.PI * hz / RATE;
  const c = Math.cos(w);
  const a = Math.sin(w) / Math.SQRT2;
  const edge = isHighPass ? (1 + c) / 2 : (1 - c) / 2;
  const middle = isHighPass ? -2 : 2;
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return samples.map((x) => {
    const y = (edge * (x + middle * x1 + x2) + 2 * c * y1 - (1 - a) * y2) / (1 + a);
    [x1, x2, y1, y2] = [x, x1, y, y1];
    return y;
  });
}

test('loudness stays within 3 dB across DRIVE on every clip', () => {
  const energy = (a) => a.reduce((sum, x) => sum + x * x, 0);
  const loudness = (left, right) => 10 * Math.log10(energy(left) + energy(right));
  for (const [name, clip] of Object.entries(Core.renderClips(RATE))) {
    const { lowcutHz, toneHz } = settingsFor();
    const left = filter(clip.left, lowcutHz, true);
    const right = filter(clip.right, lowcutHz, true);
    // As in the effect: distortion, removal of the constant offset, then TONE.
    const output = (samples, changes) =>
      filter(filter(play(samples, changes), 15, true), toneHz, false);
    for (const voice of VOICE_NAMES) {
      const levels = [0, 20, 40, 60, 80, 100].map((drive) =>
        loudness(output(left, { voice, drive }), output(right, { voice, drive })));
      const span = Math.max(...levels) - Math.min(...levels);
      assert.ok(span <= 3, `${name}, ${voice}: ${span.toFixed(2)} dB`);
    }
  }
});

// ---- Tube glow ----

const tone = (size, seconds) => Float32Array.from({ length: seconds * RATE }, (_, i) =>
  size * Math.sin(2 * Math.PI * 440 * i / RATE));

test('tubes rest at a faint glow and never pass full brightness', () => {
  const silence = new Float32Array(RATE);
  const rest = Core.createTubeGlow().advance(silence, silence, 0, RATE);
  assert.deepEqual({ ...rest }, { left: 0.25, right: 0.25 });
  const loud = tone(60, 1);
  assert.equal(Core.createTubeGlow().advance(loud, loud, 0, RATE).left, 1);
});

test('each tube follows its own side, heating fast and cooling slowly', () => {
  const glow = Core.createTubeGlow();
  const loud = tone(2, 1);
  const none = new Float32Array(RATE);
  const steady = { ...Core.createTubeGlow().advance(loud, none, 0, RATE) };
  assert.equal(steady.right, 0.25);
  assert.ok(steady.left > 0.6);
  const early = glow.advance(loud.slice(0, 0.05 * RATE), none.slice(0, 0.05 * RATE), 0, RATE).left;
  near(early, steady.left, 0.03, 'after 50 ms');
  const cooling = glow.fall(0.1).left;
  assert.ok(cooling < early && cooling > 0.4, 'still warm after 100 ms');
  assert.ok(glow.fall(0.2).left < 0.3, 'nearly at rest after 300 ms');
  assert.equal(glow.fall(2).left, 0.25);
});

test('reduced motion: tubes brighten gently', () => {
  const glow = Core.createTubeGlow();
  const frame = tone(2, 800 / RATE);
  let last = 0.25;
  for (let i = 0; i < 60; i++) {
    const now = glow.advance(frame, frame, 0, RATE, true).left;
    assert.ok(now - last < 0.02);
    last = now;
  }
  assert.ok(last > 0.5);
});

test('more drive glows brighter', () => {
  const { left, right } = Core.renderClips(RATE).guitar;
  const brightest = (drive) => {
    const { driveGain } = settingsFor({ drive });
    const glow = Core.createTubeGlow();
    let [a, b] = [0, 0];
    for (let i = 0; i < left.length; i += 800) {
      const now = glow.advance(left.slice(i, i + 800).map((x) => x * driveGain),
        right.slice(i, i + 800).map((x) => x * driveGain), 0, RATE);
      a = Math.max(a, now.left);
      b = Math.max(b, now.right);
    }
    return [a, b];
  };
  const [low, mid, high] = [0, 40, 100].map(brightest);
  assert.ok(low[0] < mid[0] && mid[0] < high[0]);
  assert.ok(mid[0] > mid[1] + 0.05, 'guitar leans left');
  assert.ok(low[0] > 0.3 && high[0] > 0.9, `${low[0]} to ${high[0]}`);
});
