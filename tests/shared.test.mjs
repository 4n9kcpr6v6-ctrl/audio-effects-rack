// Each page holds its own copy of the shared code. These tests fail if the copies drift apart.
// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const scriptIn = (html, id) => new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`).exec(html)[1];
const loadCore = (html) => new Function(`${scriptIn(html, 'core')}; return Core;`)();

const first = read('index.html');
const others = ['tube-drive.html', 'spring-reverb.html', 'graphic-eq.html', 'digital-delay.html', 'bit-dust.html'];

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
  styles: [],
  core: ['Exports'], // which effect the page shows as PARAMS
  audio: [],
  ui: ['Startup', 'Animation loop: the only place that draws changes'],
};

for (const name of others) {
  test(`shared code in ${name} matches index.html`, () => {
    const page = read(name);
    for (const [block, extract] of Object.entries(blocks)) {
      const a = sections(extract(first));
      const b = sections(extract(page));
      const headings = new Set([...Object.keys(a), ...Object.keys(b)]);
      const shared = [...headings].filter((heading) => !OWN[block].includes(heading));
      assert.ok(shared.length >= 3, `${block}: found only ${shared.length} shared sections`);
      for (const heading of shared) {
        assert.ok(a[heading] === b[heading], `"${heading}" in ${block} differs`);
      }
    }
    assert.deepEqual(loadCore(page).PLAYER_PARAMS, loadCore(first).PLAYER_PARAMS);
    // Every effect's settings are on every page, for effects playing together.
    assert.deepEqual(loadCore(page).EFFECT_PARAMS, loadCore(first).EFFECT_PARAMS);
  });
}

test('every page names itself in the effect selector', () => {
  const entries = [...first.matchAll(/\{ id: '(\w+)', label: .*?page: '([\w.-]+)'/g)];
  assert.deepEqual(entries.map(([, , page]) => page).sort(), ['index.html', ...others].sort());
  // Every position on the selector is built: none is still to come.
  assert.equal([...first.matchAll(/\{ id: '\w+', label: .*?page: null/g)].length, 0);
  for (const [, id, page] of entries) assert.match(read(page), new RegExp(`data-effect="${id}"`));
});
