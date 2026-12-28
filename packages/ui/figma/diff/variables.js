// Compares the values of Figma's variables, Text Styles and Effect Styles with those that @aristocraft/tokens builds.
import { colorOf } from './tokens.js';

/** `figma` = values/variables.json, `tokens` = dist/figma/variables.json. Returns checks like compareVariant. */
export function compareVariables(figma, tokens) {
  const all = new Map(tokens.collections.flatMap((c) => c.variables).map((v) => [v.name, v]));
  const resolve = (v, mode) => {
    const value = v.values[mode] ?? v.values.Value;
    return value?.alias ? resolve(all.get(value.alias), mode) : value;
  };
  const plain = (value) => (/^#/.test(value) ? colorOf(value) : typeof value === 'number' ? String(Math.round(value * 1000) / 1000) : String(value));
  const both = (values) => [...new Set(values.map(plain))].join(' · ');
  const checks = [];
  const add = (layer, key, a, b) => checks.push({ layer, key, figma: a ?? null, code: b ?? null, ok: a === b });

  for (const name of new Set([...Object.keys(figma.variables), ...all.keys()])) {
    const a = figma.variables[name], b = all.get(name);
    add(name, '変数の値', a && both(a.split('|')), b && both([resolve(b, 'Light'), resolve(b, 'Dark')]));
    const to = b && [...new Set(['Light', 'Dark'].map((mode) => (b.values[mode] ?? b.values.Value)?.alias ?? ''))].join('|');
    if (to || figma.aliases[name]) add(name, '変数の参照先', figma.aliases[name], to || null);
  }
  const styles = new Map(tokens.textStyles.map((s) => [s.name, s]));
  for (const name of new Set([...Object.keys(figma.styles), ...styles.keys()])) {
    const s = styles.get(name.replace(/ Underlined$/, ''));
    const line = name.endsWith(' Underlined') ? 'UNDERLINE' : 'NONE';
    add(name, 'Text Styleの値', figma.styles[name], s && [s.fontSize, unit(s.lineHeight), unit(s.letterSpacing), s.figmaFont.style, line].join('|'));
    add(name, 'Text Styleの変数', figma.bindings[name], s && ['fontFamily', 'fontSize', 'fontWeight'].map((k) => s.bindings?.[k] ?? '').join('|'));
  }
  const shadows = new Map(tokens.effectStyles.light.map((s) => [s.name, s]));
  for (const name of new Set([...Object.keys(figma.effects), ...shadows.keys()])) {
    const line = (e) => `${e.type} ${e.offset.x} ${e.offset.y} ${e.radius} ${e.spread} ${colorOf(e.color)}`;
    add(name, 'Effect Styleの値', figma.effects[name], shadows.get(name)?.effects.map(line).join(', '));
    add(name, 'Effect Styleの変数', figma.bindings[name], shadows.get(name)?.effects.map((e) => e.colorVariable ?? '').join('|'));
  }
  return checks;
}
const unit = ({ unit: u, value }) => `${value}${u === 'PERCENT' ? '%' : 'px'}`;
