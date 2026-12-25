// A preset as the pages send it, for the tests: every effect at its defaults, changed by `settings`,
// such as { echo: { time: 500 } }.
export function presetInput(Core, { settings = {}, ...parts } = {}) {
  return {
    name: 'Dub kitchen',
    tags: ['dub', 'slow'],
    samples: [
      { sample: 'pad', effects: ['spring', 'echo'] },
      { sample: 'kick-snare', effects: ['drive'] },
    ],
    effects: Object.entries(Core.EFFECT_PARAMS).map(([effect, params]) => ({
      effect,
      settings: Object.entries(params).map(([id, param]) =>
        ({ id, value: String(settings[effect]?.[id] ?? param.default) })),
    })),
    ...parts,
  };
}
