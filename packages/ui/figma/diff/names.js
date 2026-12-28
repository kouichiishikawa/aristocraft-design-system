// Compares the names of Figma's properties, their values and their defaults with the props of the code (docs/components/README.md §2.1).
import { SIZE } from './specs/shared.js';

const WORDS = Object.fromEntries(Object.entries(SIZE).map(([figma, code]) => [code, figma]));
/** `iconBefore` → `Icon Before`, `xs` → `Extra Small` */
export const titleCase = (s) => WORDS[s] ?? s.replace(/([A-Z])/g, ' $1').trim().replace(/^./, (c) => c.toUpperCase());
/** Names that §2.1 gives to the state of the value, and how its values read. */
const VALUE_STATES = { Checked: ['checked', { false: 'Off', true: 'On', indeterminate: 'Mixed' }], Selected: ['pressed', { false: 'False', true: 'True' }] };
const POINTER_STATES = ['Default', 'Hovered', 'Pressed', 'Focused', 'Visited'];
const ORDER = ['Variant', 'Size', 'Shape', 'Orientation', 'Filled', 'Multiple', 'Checked', 'Selected', 'State'];

/** `rows`: `[{ what, figma, code, ok, why }]`. `ok: null` = nothing to compare, for the reason in `why`. */
export function compareNames({ set, rule, props, fallback = {} }) {
  const rows = [], used = new Set();
  const add = (what, figma, code, ok, why) => rows.push({ what, figma, code, ok, why });
  const own = Object.fromEntries(Object.entries(set.props).map(([key, def]) => [key.split('#')[0], def]));

  const axes = Object.keys(own).filter((name) => own[name].type === 'VARIANT');
  // §2.1 says nothing about Color, Status and Emphasis, so only the others are looked at.
  const known = axes.filter((name) => ORDER.includes(name)), sorted = known.toSorted((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  if (known.length > 1) add('軸の順番', known.join('、'), sorted.join('、'), known.join() === sorted.join());

  for (const [name, def] of Object.entries(own)) {
    if (name === 'State') {
      add('State: Default', def.default, 'Default', def.default === 'Default');
      for (const value of def.options.filter((o) => !POINTER_STATES.includes(o))) {
        const prop = rule.states?.[value];
        used.add(prop);
        if (prop === null) add(`State: ${value}`, value, '擬似クラスかdata属性', null, '操作で決まる状態。propは無い');
        else add(`State: ${value}`, value, prop ?? 'なし', prop in props || Boolean(rule.html?.includes(prop)));
      }
      continue;
    }
    if (rule.inGroup?.[name]) { add(name, valuesOf(def), rule.inGroup[name], null, 'まとまりや親の部品で決まる'); continue; }
    const prop = rule.props[name];
    if (prop === null) { add(name, valuesOf(def), 'なし', false); continue; }
    if (!prop) { add(name, valuesOf(def), 'なし', false); continue; }
    used.add(prop);
    if (rule.html?.includes(prop)) { add(`${name}: 名前`, name, prop, readsAs(prop, name)); continue; }
    if (!(prop in props)) { add(name, name, `${prop}（コードに無い）`, false); continue; }
    const [stateProp, stateWords] = VALUE_STATES[name] ?? [];
    const word = (v) => (stateProp === prop ? stateWords[v] : titleCase(v));
    add(`${name}: 名前`, name, prop, stateProp === prop || readsAs(prop, name));
    if (def.type === 'VARIANT') {
      const extra = prop === 'checked' && 'indeterminate' in props ? ['indeterminate'] : [];
      const code = props[prop].values && [...props[prop].values, ...extra].map(word);
      if (!code) { add(`${name}: 値`, valuesOf(def), '文字列', null, '値の一覧が無いprop'); continue; }
      const [a, b] = [def.options, code].map((list) => list.toSorted().join('、'));
      add(`${name}: 値`, a, b, a === b);
      const isSwitch = props[prop].values.join() === 'false,true';
      const start = props[prop].default ?? fallback[prop]?.default ?? (isSwitch ? 'false' : undefined);
      if (start === undefined) { add(`${name}: 既定`, def.default, 'なし', null, '渡さなければ何も出ないprop'); continue; }
      const first = word(start);
      add(`${name}: 既定`, def.default, first, def.default === first);
    } else if (def.type === 'BOOLEAN' && props[prop].values?.join() === 'false,true') {
      const code = (props[prop].default ?? 'false') === 'true', isInverse = prop.startsWith('hide');
      add(`${name}: 既定`, String(def.default), `${prop} = ${code}`, def.default === (isInverse ? !code : code));
    }
  }
  return { rows, unused: Object.keys(props).filter((p) => !used.has(p)) };
}
/** `Show Label` ↔ `hideLabel`, `Label` ↔ `children`, `Remove` ↔ `onRemove` say the same. */
const readsAs = (prop, name) => [titleCase(prop), titleCase(prop.replace(/^(hide|on)(?=[A-Z])/, '')), ...(prop === 'children' ? ['Label'] : [])].some((n) => n === name || `Show ${n}` === name);
const valuesOf = (def) => def.options?.join('、') ?? def.type;
