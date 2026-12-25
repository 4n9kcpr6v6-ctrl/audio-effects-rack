// The pages are the only source of the effects' settings and of the preset checks. Every page
// holds the same shared code, so this reads `Core` from one of them.
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const [, script] = /<script id="core">([\s\S]*?)<\/script>/.exec(page);

export const Core = new Function(`${script}; return Core;`)();
