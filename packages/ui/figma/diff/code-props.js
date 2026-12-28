// The props of the React components, read from their TypeScript: names, values and defaults. The code is parsed, never run.
import { globSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseSync } from 'vite';

/** `propsOf('Button')` → `{ size: { values: ['sm', …], default: 'md' }, … }`: what the design system declares, not what comes from HTML or Base UI. */
export function readCode(dir) {
  const files = globSync('**/*.{ts,tsx}', { cwd: dir }).filter((f) => !/\.(stories|test|testing)\./.test(f)).map((f) => {
    const { program, errors } = parseSync(f, readFileSync(join(dir, f), 'utf8'));
    if (errors.length) throw new Error(`${f}: ${errors[0].message}`);
    const types = new Map(), functions = new Map();
    for (const node of program.body) {
      const d = node.declaration ?? node;
      if (/^TS(Interface|TypeAlias)Declaration$/.test(d.type)) types.set(d.id.name, d);
      if (d.type === 'FunctionDeclaration') functions.set(d.id.name, d);
    }
    return { name: basename(f).split('.')[0], types, functions };
  });
  const find = (kind, name, file) => {
    const home = file?.[kind].has(name) ? file : files.find((f) => f[kind].has(name));
    return home && { node: home[kind].get(name), file: home };
  };

  /** The members of a type: `{ name: type node }`. What is not declared here (HTML, Base UI) gives nothing. */
  const members = (type, file) => {
    if (!type) return {};
    switch (type.type) {
      case 'TSInterfaceDeclaration':
        return { ...Object.assign({}, ...type.extends.map((e) => named(e.expression.name, e.typeArguments, file))), ...own(type.body.body, file) };
      case 'TSTypeAliasDeclaration': return members(type.typeAnnotation, file);
      case 'TSTypeLiteral': return own(type.members, file);
      case 'TSParenthesizedType': return members(type.typeAnnotation, file);
      case 'TSIntersectionType': return Object.assign({}, ...type.types.map((t) => members(t, file)));
      case 'TSUnionType': return type.types.map((t) => members(t, file)).reduce(join2, {});
      case 'TSTypeReference': return named(type.typeName.name, type.typeArguments, file);
      default: return {};
    }
  };
  /** In a union, `never` says that the prop belongs to the other branch. */
  const join2 = (a, b) => { 
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) out[k] = !a[k] || isEmpty(a[k].type) ? v : isEmpty(v.type) ? a[k] : { type: { type: 'TSUnionType', types: [a[k].type, v.type] }, file: v.file };
    return out;
  };
  const isEmpty = (t) => /^TS(Never|Undefined)Keyword$/.test(t?.type);
  const own = (list, file) => Object.fromEntries(list.filter((m) => m.type === 'TSPropertySignature').map((m) => [m.key.name ?? m.key.value, { type: m.typeAnnotation.typeAnnotation, file }]));
  /** The names in the second part of an `Omit`. */
  const keys = (type, file) => {
    if (type.type === 'TSUnionType') return type.types.flatMap((t) => keys(t, file));
    return type.type === 'TSTypeOperator' ? Object.keys(members(type.typeAnnotation, file)) : [String(type.literal?.value)];
  };
  const named = (name, args, file) => {
    if (name === 'Omit') { const gone = keys(args.params[1], file); return Object.fromEntries(Object.entries(members(args.params[0], file)).filter(([k]) => !gone.includes(k))); }
    if (/^(Required|Partial|Readonly)$/.test(name)) return members(args.params[0], file);
    const found = find('types', name, file);
    return found ? members(found.node, found.file) : {};
  };

  /** The values that a type allows, when they can be counted. */
  const values = (type, file) => {
    if (!type) return null;
    if (type.type === 'TSBooleanKeyword') return ['false', 'true'];
    if (type.type === 'TSLiteralType') return [String(type.literal.value)];
    if (type.type === 'TSUnionType') { const all = type.types.map((t) => values(t, file)); return all.includes(null) ? null : all.flat(); }
    if (type.type !== 'TSTypeReference') return null;
    if (type.typeName.name === 'Extract') return values(type.typeArguments.params[1], file);
    const found = find('types', type.typeName.name, file);
    return found?.node.type === 'TSTypeAliasDeclaration' ? values(found.node.typeAnnotation, found.file) : null;
  };
  const table = (list, defaults = {}) => Object.fromEntries(Object.entries(list).filter(([, m]) => m.type.type !== 'TSNeverKeyword').map(([name, m]) => [name, { values: values(m.type, m.file), default: defaults[name] }]));

  return {
    propsOf(component) {
      const file = files.find((f) => f.name === component);
      const fn = file?.functions.get(component);
      if (!fn) throw new Error(`${component}: no function of this name in ${component}.tsx`);
      const [param] = fn.params;
      const defaults = Object.fromEntries(param.properties.filter((p) => p.value?.type === 'AssignmentPattern').map((p) => [p.key.name, literal(p.value.right)]));
      // What the function names by itself (`disabled`, `children`) counts too, wherever its type comes from.
      const named = Object.fromEntries(param.properties.filter((p) => p.type === 'Property').map((p) => [p.key.name, { values: null, default: defaults[p.key.name] }]));
      return { ...named, ...table(members(param.typeAnnotation.typeAnnotation, file), defaults) };
    },
    membersOf: (type) => { const found = find('types', type); return table(members(found.node, found.file)); },
  };
}
const literal = (node) => (node.type === 'Literal' ? String(node.value) : undefined);
