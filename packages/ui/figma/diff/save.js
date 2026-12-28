// Saves what `use_figma` returned for the code of read-stage.js: one file per page in values/.
//   node packages/ui/figma/diff/save.js <file with the returned JSON> [...]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { splitPages, unpack } from './snapshot.js';

const dir = new URL('./values/', import.meta.url);
mkdirSync(dir, { recursive: true });
for (const file of process.argv.slice(2)) {
  const returned = JSON.parse(readFileSync(file, 'utf8'));
  if (returned.lines) {
    const table = (text) => Object.fromEntries(text.split('\n').map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
    writeFileSync(new URL('variables.json', dir), `${JSON.stringify({ variables: table(returned.lines), styles: table(returned.styles), effects: table(returned.effects), aliases: table(returned.aliases), bindings: table(returned.bindings) }, null, 1)}\n`);
    console.log(`variables: ${returned.vars}`);
    continue;
  }
  for (const page of splitPages(returned.packed ? unpack(returned.packed) : returned)) {
    if (page.unread) throw new Error(`${page.page}: ${page.unread} layers could not be read. Read the page again.`);
    writeFileSync(new URL(`${page.page.toLowerCase().replaceAll(' ', '-')}.json`, dir), format(page));
    console.log(`${page.page}: ${page.sets.map((s) => `${s.name} ${Object.keys(s.variants).length}`).join(', ')}`);
  }
}

/** One node per line, so that git shows which layer changed. */
function format({ table, sets, ...page }) {
  const lines = (list) => list.map((x) => `    ${JSON.stringify(x)}`).join(',\n');
  return `{\n  "page": ${JSON.stringify(page)},\n  "sets": [\n${lines(sets)}\n  ],\n  "table": [\n${lines(table)}\n  ]\n}\n`;
}
