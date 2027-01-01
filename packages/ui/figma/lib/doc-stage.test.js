// Every document page links to its story in Storybook. Without `header.storybook` the line is hidden without a word (lib/page.js,
// lib/foundation.js), so a forgotten link shows only in the file. Reads the spec that each script prints:
//   node --test packages/ui/figma/lib/*.test.js
// Whether the story exists is checked by hand: docs/checks.md.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const DIR = new URL('../', import.meta.url), STORY = /^https:\/\/kouichiishikawa\.github\.io\/aristocraft-design-system\/\?path=\/story\/[a-z0-9-]+--[a-z0-9-]+$/;
const ARGS = { 'avatar-doc-stage.js': ['avatar', 'group'], 'foundation-doc-stage.js': ['icons', 'palette'] }; // scripts that print one page at a time
const NO_STORY = {
  'Focus Ring': 'a CSS rule, not a component, so there is no story (focus-ring-doc-stage.js)',
  Palette: 'the colors come from packages/tokens and have no story (foundation-doc-stage.js palette)',
};

/** The headers in the printed script: the JSON objects after `"header":`. */
function headers(script) {
  return [...script.matchAll(/"header":(?=\{)/g)].map((m) => {
    const from = m.index + m[0].length;
    for (let to = script.indexOf('}', from); to !== -1; to = script.indexOf('}', to + 1)) { try { return JSON.parse(script.slice(from, to + 1)); } catch { /* a } inside a text */ } }
    throw new Error('the header cannot be read');
  });
}
const files = readdirSync(DIR).filter((n) => n.endsWith('-doc-stage.js'));
const pages = files.flatMap((file) => (ARGS[file] ?? [null]).flatMap((arg) => {
  const found = headers(execFileSync(process.execPath, [fileURLToPath(new URL(file, DIR)), ...(arg ? [arg] : [])], { encoding: 'utf8' }));
  return found.length ? found.map((header) => ({ file, header })) : [{ file, header: null }];
}));

test('every document script prints at least one page', () => {
  assert.ok(files.length > 0);
  assert.deepEqual(pages.filter((p) => !p.header).map((p) => p.file), []);
});

test('every page links to its story', () => {
  const wrong = pages.filter(({ header }) => header && !(header.title in NO_STORY) && !STORY.test(header.storybook ?? ''));
  assert.deepEqual(wrong.map(({ file, header }) => `${file}: ${header.title} has no header.storybook`), []);
});

test('the exceptions are still needed', () => {
  for (const title of Object.keys(NO_STORY)) assert.deepEqual(pages.filter((p) => p.header?.title === title).map((p) => p.header.storybook), [undefined], title);
});
