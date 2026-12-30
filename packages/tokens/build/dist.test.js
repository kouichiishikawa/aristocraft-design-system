// Checks the generated dist/ (run after `npm run build`): `node --test build/`
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const css = {
  primitives: read('dist/css/primitives.css'),
  semantic: read('dist/css/semantic.css'),
  light: read('dist/css/color.light.css'),
  dark: read('dist/css/color.dark.css'),
  all: read('dist/css/tokens.css'),
};
const declared = (s) => [...s.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]);
const flat = JSON.parse(read('dist/json/tokens.json')).tokens;
const figma = JSON.parse(read('dist/figma/variables.json'));
// Figma-only tokens ($extensions."ac.figmaOnly", docs/pf-08-token-naming.md §2): Figma variables, never CSS / TS / flat JSON.
const FIGMA_ONLY = [{ path: 'dimension.radius.shape.figmaSmoothing', css: '--ac-dimension-radius-shape-figma-smoothing', figma: 'Dimension/Radius/Shape/Figma Smoothing' }];

test('css has no leaked objects, references, $root or $ signs', () => {
  for (const [name, s] of Object.entries(css)) {
    assert.doesNotMatch(s, /\[object Object\]/, `${name}: object leaked`);
    assert.doesNotMatch(s, /\{[a-z]/, `${name}: unresolved {reference}`);
    assert.doesNotMatch(s, /-root:/, `${name}: $root leaked into a name`);
    assert.doesNotMatch(s, /\$/, `${name}: $ in output`);
    assert.doesNotMatch(s, /NaN|undefined/, `${name}: NaN/undefined`);
  }
});

test('every var(--x) used in css is declared in tokens.css', () => {
  const defined = new Set(declared(css.all));
  const used = new Set([...css.all.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]));
  const missing = [...used].filter((v) => !defined.has(v));
  assert.deepEqual(missing, []);
});

test('css counts: 271 primitives, light and dark declare the same names twice for dark', () => {
  assert.equal(declared(css.primitives).length, 271); // 272 source primitives − 1 Figma-only
  const l = declared(css.light);
  const d = declared(css.dark);
  assert.equal(l.length, 263); // 258 colours + 5 shadows (2026-12-30: 3 scrims and the text shadow for Card)
  assert.equal(d.length, 526, 'dark = data-theme block + prefers-color-scheme block');
  assert.deepEqual([...new Set(d)].sort(), [...l].sort());
  assert.match(css.dark, /\[data-theme="dark"\]/);
  assert.match(css.dark, /@media \(prefers-color-scheme: dark\)/);
});

test('every theme block declares its color-scheme once, light with `only`', () => {
  const schemes = (s) => [...s.matchAll(/^ *([^\s@/][^{}\n]*) \{\n([^{}]*)\}/gm)].map(([, selector, body]) => [
    selector,
    [...body.matchAll(/^ *color-scheme: ([^;]+);/gm)].map((m) => m[1]),
  ]);
  const light = [[':root', ['light only']]];
  const dark = [['[data-theme="dark"]', ['dark']], [':root:not([data-theme="light"])', ['dark']]];
  assert.deepEqual(schemes(css.light), light);
  assert.deepEqual(schemes(css.dark), dark);
  assert.deepEqual(schemes(css.all), [[':root', []], [':root', []], ...light, ...dark], 'primitives and semantic have no theme');
});

test('the text shadow has no spread, which text-shadow does not take; the box shadows keep theirs', () => {
  const values = (name) => [...css.all.matchAll(new RegExp(`^ *--ac-elevation-shadow-${name}: ([^;]+);`, 'gm'))].map((m) => m[1]);
  assert.deepEqual(values('text'), Array(3).fill('0px 0px 2px #0000004D, 0px 0px 10px #00000066'), 'the same in light and dark');
  assert.match(values('rest')[0], /^0px 1px 2px 0px #/);
});

test('flat json: 595 public names (dark merged as a mode), themed entries carry light and dark', () => {
  const names = Object.keys(flat);
  assert.equal(names.length, 595);
  assert.ok(!names.some((n) => n.includes('$root')));
  const themed = names.filter((n) => flat[n].$set === 'semantic/color.light');
  assert.equal(themed.length, 263);
  for (const n of themed) assert.deepEqual(Object.keys(flat[n].$value), ['light', 'dark'], n);
  assert.equal(flat['color.text.brand'].$ref.light, '{color.blue.700}');
  assert.ok(figma.collections.some((c) => c.variables.some((v) => v.name === 'Color/Text/Brand')), 'Figma names are Title Case');
});

test('figma json: aliases resolve, styles and skips are accounted for', () => {
  const names = new Set(figma.collections.flatMap((c) => c.variables.map((v) => v.name)));
  for (const c of figma.collections) {
    for (const v of c.variables) {
      assert.deepEqual(Object.keys(v.values), c.modes, v.name);
      for (const val of Object.values(v.values)) {
        if (val && typeof val === 'object') assert.ok(names.has(val.alias), `${v.name} → ${val.alias}`);
      }
    }
  }
  assert.deepEqual(figma.collections.map((c) => c.name), ['Primitives', 'Semantic - Typography', 'Semantic - Layout', 'Semantic - Border', 'Semantic - Color']);
  assert.equal(figma.textStyles.length, 24);
  assert.equal(figma.effectStyles.light.length, 5);
  assert.equal(figma.effectStyles.dark.length, 5);
  const layerVars = [...names].filter((n) => /^Elevation\/Shadow\/.*\/Layer \d$/.test(n)).length;
  assert.equal(layerVars, 10, 'shadow layers become themed colour variables');
  const total = names.size - layerVars + figma.textStyles.length + figma.effectStyles.light.length + figma.skipped.length;
  assert.equal(total, Object.keys(flat).length + FIGMA_ONLY.length, 'every public name (and every Figma-only token) is a variable, a style, or an explicit skip');
  for (const c of figma.collections) for (const v of c.variables) {
    assert.ok(Array.isArray(v.scopes), `${v.name} scopes`);
    assert.match(v.codeSyntax, /^var\(--[a-z0-9-]+\)$/, `${v.name} codeSyntax`);
  }
  for (const s of figma.textStyles) assert.ok(s.figmaFont.family && s.figmaFont.style, s.name);
  for (const s of figma.effectStyles.light) for (const e of s.effects) assert.ok(names.has(e.colorVariable), e.colorVariable);
});

test('figma-only tokens stay out of css / ts / flat json and remain Figma variables', async () => {
  const mod = await import(path.join(ROOT, 'dist/ts/tokens.ts'));
  const names = new Set(figma.collections.flatMap((c) => c.variables.map((v) => v.name)));
  for (const t of FIGMA_ONLY) {
    assert.ok(!declared(css.all).includes(t.css), `${t.css} must not be a CSS variable`);
    assert.ok(!(t.path in flat), `${t.path} must not be in flat json`);
    const leaf = t.path.split('.').reduce((o, k) => o?.[k], mod.primitives);
    assert.equal(leaf, undefined, `${t.path} must not be in the TS module`);
    assert.ok(names.has(t.figma), `${t.figma} must stay a Figma variable`);
  }
});

test('typescript module loads and mirrors the css values', async () => {
  const mod = await import(path.join(ROOT, 'dist/ts/tokens.ts'));
  assert.equal(mod.color.light.color.text.brand.DEFAULT, mod.primitives.color.blue['700']);
  assert.equal(mod.color.light.color.text.brand.bold, mod.primitives.color.blue['800']);
  assert.equal(mod.primitives.dimension.space['100'], '4px');
  assert.equal(mod.primitives.typography.letterSpacing.sm, '-0.02em');
  assert.equal(mod.semantic.layout.container.full, '100%');
  assert.equal(mod.semantic.font.heading.md.letterSpacing, '0em');
  assert.equal(typeof mod.semantic.layout.grid.columns.lg, 'number');
  assert.equal(mod.color.dark.elevation.surface.default, mod.primitives.color.neutral['950']);
});
