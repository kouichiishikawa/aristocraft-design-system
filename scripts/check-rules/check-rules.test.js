// Breaks each rule once on purpose, in a small copy of the repository's shape, and expects the check to say so.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { checkBoundaries } from './boundaries.js';
import { checkCoverage } from './coverage.js';
import { checkCssValues, rawValues } from './css-values.js';
import * as exceptions from './exceptions.js';

const BUTTON = 'packages/ui/src/components/Button/Button';
const STORYBOOK = 'packages/ui/.storybook/main.ts';
const A2UI_STORIES = '../../a2ui/src/**/*.stories.@(ts|tsx)';

const VALID = {
  'packages/tokens/package.json': '{ "name": "@aristocraft/tokens" }',
  'packages/tokens/build/index.js': "import fs from 'node:fs';",
  'packages/ui/package.json': '{ "name": "@aristocraft/ui", "dependencies": { "@aristocraft/tokens": "*", "@base-ui/react": "1" } }',
  [STORYBOOK]: `export default { stories: ['../src/**/*.stories.tsx', '${A2UI_STORIES}'] };`,
  'packages/ui/src/index.ts': "export { Button } from './components/Button/Button';\nexport type { ButtonProps } from './components/Button/Button';",
  [`${BUTTON}.tsx`]: "import { Button as Base } from '@base-ui/react/button';\nimport styles from './Button.module.css';\nexport const Button = () => <Base className={styles.button}>Don't</Base>;",
  [`${BUTTON}.module.css`]: '.button { color: var(--ac-color-text-default); padding: 0 var(--ac-dimension-space-100); }',
  [`${BUTTON}.stories.tsx`]: "import { expect } from 'storybook/test';\nimport { Button } from './Button';\nexport default { component: Button };",
  'packages/a2ui/package.json': '{ "name": "@aristocraft/a2ui", "dependencies": { "@aristocraft/ui": "*" } }',
  'packages/a2ui/src/catalog.tsx': "import { Button } from '@aristocraft/ui';\nexport const c = new Catalog('id', '1.0', [A2uiButton]);",
  'examples/next/package.json': '{ "name": "examples-next" }',
  'docs/components/button.md': '# Button',
};
const LISTS = { crossPackage: [{ file: STORYBOOK, specifier: A2UI_STORIES }], uiPackages: exceptions.uiPackages, uiTestPackages: exceptions.uiTestPackages };
const NO_COVERAGE = { story: {}, doc: {}, a2ui: {} };

/** Runs `check` on VALID with some files changed. `null` leaves a file out. */
function on(changes, check) {
  const root = mkdtempSync(path.join(tmpdir(), 'check-rules-'));
  try {
    for (const [file, content] of Object.entries({ ...VALID, ...changes })) {
      if (content === null) continue;
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), content);
    }
    return check(root);
  } finally {
    rmSync(root, { recursive: true });
  }
}
const boundaries = (changes, lists = LISTS) => on(changes, (root) => checkBoundaries(root, lists));
const cssValues = (css, exceptions = []) => on({ [`${BUTTON}.module.css`]: css }, (root) => checkCssValues(root, exceptions));
const coverage = (changes, exceptions = NO_COVERAGE) => on(changes, (root) => checkCoverage(root, exceptions));

function assertOne(errors, pattern) {
  assert.equal(errors.length, 1, errors.join('\n'));
  assert.match(errors[0], pattern);
}

test('the valid files pass every check', () => {
  assert.deepEqual(boundaries({}), []);
  assert.deepEqual(coverage({}), []);
  assert.deepEqual(cssValues(VALID[`${BUTTON}.module.css`]), []);
});

test('imports only go tokens ← ui ← a2ui ← examples', () => {
  const cases = [
    ['packages/tokens/build/x.js', "import '@aristocraft/ui';", /tokens depend on ui/],
    ['packages/tokens/build/x.js', "import x from '../../a2ui/src/index';", /tokens depend on a2ui/],
    [`packages/ui/src/x.ts`, "export * from '@aristocraft/a2ui';", /ui depend on a2ui/],
    ['packages/ui/src/x.ts', "const x = await import('../../../examples/next/x');", /ui depend on examples/],
    ['packages/ui/src/x.ts', "type X = import('@aristocraft/a2ui').X;", /ui depend on a2ui/],
    ['packages/ui/src/x.module.css', ".x { composes: y from '../../a2ui/src/y.module.css'; }", /ui depend on a2ui/],
    ['packages/ui/vite.config.ts', "const x = new URL('../a2ui/src/index.ts', import.meta.url);", /ui depend on a2ui/],
    ['packages/a2ui/src/x.ts', "import 'examples-next/x';", /a2ui depend on examples/],
    ['packages/a2ui/package.json', '{ "name": "@aristocraft/a2ui", "devDependencies": { "examples-next": "*" } }', /a2ui.*examples/],
  ];
  for (const [file, content, pattern] of cases) assertOne(boundaries({ [file]: content }), pattern);
});

test('the Storybook exception covers that one string in that one file, and must be in use', () => {
  assertOne(boundaries({}, { ...LISTS, crossPackage: [] }), /main\.ts: .* ui depend on a2ui/);
  assertOne(boundaries({ [STORYBOOK]: `export default ['${A2UI_STORIES}', '../../a2ui/src/index.ts'];` }), /a2ui\/src\/index\.ts/);
  assertOne(boundaries({ [STORYBOOK]: 'export default {};' }), /no longer used/);
});

test('packages/ui/src does not read the JS of tokens', () => {
  assertOne(boundaries({ 'packages/ui/src/x.ts': "import { tokens } from '@aristocraft/tokens';" }), /JS of tokens/);
  assertOne(boundaries({ 'packages/ui/src/x.ts': "import t from '../../tokens/dist/ts/tokens';" }), /JS of tokens/);
  assert.deepEqual(boundaries({ 'packages/ui/src/x.ts': "import '@aristocraft/tokens/css';" }), []);
});

test('packages/ui/src has no Tailwind and no CSS-in-JS', () => {
  const cases = [
    ['packages/ui/src/x.ts', "import styled from 'styled-components';"],
    ['packages/ui/src/x.ts', "import { css } from '@emotion/react';"],
    ['packages/ui/src/x.module.css', '@import "tailwindcss";'],
    ['packages/ui/src/x.module.css', '.x { @apply flex; }'],
    ['packages/ui/package.json', '{ "name": "@aristocraft/ui", "devDependencies": { "@tailwindcss/vite": "4" } }'],
  ];
  for (const [file, content] of cases) assertOne(boundaries({ [file]: content }), /Tailwind/);
  assertOne(boundaries({ 'packages/ui/src/x.css': '.x { color: inherit; }' }), /CSS Modules/);
});

test('Base UI is the only headless library in packages/ui', () => {
  const lib = /second headless library/;
  assertOne(boundaries({ 'packages/ui/src/x.ts': "import * as D from '@radix-ui/react-dialog';" }), lib);
  assertOne(boundaries({ 'packages/ui/src/x.ts': "import { Button } from 'react-aria-components';" }), lib);
  assertOne(boundaries({ 'packages/ui/package.json': '{ "name": "@aristocraft/ui", "dependencies": { "radix-ui": "1" } }' }), lib);
  // One nobody has heard of fails as well, and a test tool is only fine in a test file.
  assertOne(boundaries({ 'packages/ui/src/x.ts': "import 'new-headless';" }), /not in the list/);
  assertOne(boundaries({ 'packages/ui/src/x.ts': "import 'storybook/test';" }), /not in the list/);
});

test('a URL, an asset and a Node module are not npm packages', () => {
  const css = (value) => ({ 'packages/ui/src/x.module.css': value });
  const valid = [
    css('.x { mask-image: url("data:image/svg+xml,%3Csvg/%3E"); }'),
    css('.x { background: url(https://example.com/a.png); }'),
    css('.x { background: url(logo.png); }'),
    css('.x { fill: url(#gradient); }'),
    css('@import "https://example.com/a.css";'),
    { 'packages/ui/src/x.test.ts': "import fs from 'node:fs';" },
  ];
  for (const files of valid) assert.deepEqual(boundaries(files), [], JSON.stringify(files));
  assertOne(boundaries(css('.x { background: url("../../a2ui/src/a.png"); }')), /ui depend on a2ui/);
  assertOne(boundaries(css('@import "new-css-library";')), /not in the list/);
});

test('every way a CSS Module can point at another file is followed', () => {
  const y = '../../a2ui/src/y.module.css';
  const cases = [`@import "${y}";`, `@import url("${y}");`, `@import url(${y}) layer(a);`, `@import URL( ${y} );`, `@value a, b from '${y}';`, `.x { background: URL(${y}); }`];
  for (const css of cases) assertOne(boundaries({ 'packages/ui/src/x.module.css': css }), /ui depend on a2ui/);
  assertOne(boundaries({ 'packages/ui/src/x.module.css': '@import url(tailwindcss);' }), /Tailwind/);
  // A constant in quotes points at nothing.
  assert.deepEqual(boundaries({ 'packages/ui/src/x.module.css': '@value suffix: "Loading"; @value word: "from \'x\'";' }), []);
});

test('raw colors and dimensions are found', () => {
  const cases = [
    ['color', '#fff', ['#fff']],
    ['color', 'Red', ['Red']],
    ['background', 'rgb(0 0 0 / 50%) url("a-1px.png")', ['rgb(0 0 0 / 50%)']],
    ['color', 'var(--ac-color-text-default, #12100D)', ['#12100D']],
    ['background', 'color-mix(in oklab, var(--ac-a) 40%, white)', ['40%', 'white']],
    ['padding', '12px var(--ac-dimension-space-300) .5rem', ['12px', '.5rem']],
    ['margin', 'calc(var(--x)-2px)', ['-2px']],
    ['border', 'thin solid currentColor', ['thin']],
    ['line-height', '1', ['1']],
    ['--local', '8px /* 9px */', ['8px']],
    ['color', 'Highlight', ['Highlight']],
  ];
  for (const [prop, value, expected] of cases) assert.deepEqual(rawValues(prop, value), expected, `${prop}: ${value}`);
});

test('values that are not design decisions pass', () => {
  const cases = [
    ['margin', '0 auto'], ['width', '100%'], ['inset', 'calc(-1 * var(--ac-border-width-default))'], ['z-index', '2'],
    ['grid-template-columns', 'repeat(3, 1fr)'], ['background', 'transparent'], ['animation', 'red 0s'],
    ['font-size', 'var(--ac-font-size-1200)'], ['content', "'#fff 12px'"],
  ];
  for (const [prop, value] of cases) assert.deepEqual(rawValues(prop, value), [], `${prop}: ${value}`);
  assert.deepEqual(rawValues('color', 'Highlight', { forcedColors: true }), []);
});

test('raw values are reported with their place, and an exception covers only its own', () => {
  assertOne(cssValues('.a {\n  gap: 7px;\n}'), /Button\.module\.css:2: \.a { gap: 7px } has 7px/);
  assertOne(cssValues('@media (min-width: 700px) { .a { gap: 0; } }'), /@media .* has 700px/);
  assertOne(cssValues('@value accent: #f00;'), /has #f00/);
  assertOne(cssValues('@value brand #ff0000;'), /has #ff0000/);
  assertOne(cssValues('@value red: 7px;'), /has 7px/);
  // The name of a @value is not a value, even when it is also the name of a color.
  for (const css of ["white from './a.module.css'", "red, blue as navy from './a.module.css'", 'white from palette', 'red: var(--ac-color-text-default)']) {
    assert.deepEqual(cssValues(`@value ${css};`), [], css);
  }
  const exception = { file: `${BUTTON}.module.css`, where: '.a', values: { gap: ['7px'] } };
  assert.deepEqual(cssValues('.a { gap: 7px; }', [exception]), []);
  assertOne(cssValues('.a { gap: 7px; } .b { gap: 7px; }', [exception]), /\.b/);
  assertOne(cssValues('.a { gap: 0; }', [exception]), /no longer used/);
});

test('a component without a story, a doc or an A2UI registration is found', () => {
  assertOne(coverage({ [`${BUTTON}.stories.tsx`]: null }), /Button has no story/);
  assertOne(coverage({ 'docs/components/button.md': null }), /Button has no doc/);
  assertOne(coverage({ 'packages/a2ui/src/catalog.tsx': "new Catalog('id', '1.0', []);" }), /Button has no A2UI registration/);
  // A new component is checked without a list of names, also when it shares a folder.
  const index = `${VALID['packages/ui/src/index.ts']}\nexport { ButtonGroup, GROUP_SIZE } from './components/Button/ButtonGroup';`;
  assert.equal(coverage({ 'packages/ui/src/index.ts': index }).length, 3);
  assertOne(coverage({ 'packages/ui/src/components/New/New.tsx': '' }), /New\/ exports no component/);
});

test('a story may import its component from the public entry point', () => {
  const story = (from) => ({ [`${BUTTON}.stories.tsx`]: `import { Button } from '${from}';\nexport default { component: Button };` });
  assert.deepEqual(coverage(story('@aristocraft/ui')), []);
  assertOne(coverage(story('other-library')), /Button has no story/);
});

test('a component exported through the index file of its folder is found', () => {
  const files = {
    'packages/ui/src/index.ts': "export { Button } from './components/Button';",
    'packages/ui/src/components/Button/index.ts': "export { Button } from './Button';",
  };
  assert.deepEqual(coverage(files), []);
  assertOne(coverage({ ...files, [`${BUTTON}.stories.tsx`]: null }), /Button has no story/);
});

test('a coverage exception needs an existing doc and a component that still lacks it', () => {
  const elsewhere = { ...NO_COVERAGE, doc: { Button: { file: 'docs/other.md' } } };
  const moved = { 'docs/components/button.md': null };
  assert.deepEqual(coverage({ ...moved, 'docs/other.md': 'Button' }, elsewhere), []);
  assertOne(coverage(moved, elsewhere), /docs\/other\.md is missing/);
  assertOne(coverage({}, elsewhere), /no longer needed/);
  assertOne(coverage({}, { ...NO_COVERAGE, a2ui: { Gone: {} } }), /not a component/);
});

test('every exception gives a reason', () => {
  const all = [...exceptions.crossPackage, ...exceptions.rawValues, ...Object.values(exceptions.coverage).flatMap(Object.values)];
  for (const e of all) assert.ok(e.reason?.length > 10, JSON.stringify(e));
});
