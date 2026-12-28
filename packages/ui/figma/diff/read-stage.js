// Prints code that reads component pages of the Figma file. It writes nothing there. Give the output to `use_figma`.
//   node packages/ui/figma/diff/read-stage.js Button "Icon Button"   the values of these pages (every page without a name)
//   node packages/ui/figma/diff/read-stage.js --variables            the values of the variables and the Text Styles
//   node packages/ui/figma/diff/read-stage.js --fingerprint          only a fingerprint per section, to see whether anything changed
import { readFileSync } from 'node:fs';
import { PAGES } from './pages.js';

const source = (file) => readFileSync(new URL(file, import.meta.url), 'utf8').split('\n').filter((l) => !l.startsWith('//')).join('\n');
const args = process.argv.slice(2), names = args.filter((a) => !a.startsWith('--'));
for (const name of names) if (!PAGES[name]) throw new Error(`no page "${name}" in pages.js. Known: ${Object.keys(PAGES).join(', ')}`);
const ids = (names.length ? names : Object.keys(PAGES)).map((name) => PAGES[name]);
if (args.includes('--variables')) console.log(source('./variables-reader.js'));
else console.log(`const PAGES = ${JSON.stringify(ids)}, DATA = ${!args.includes('--fingerprint')};\n${source('./reader.js')}`);
