// Every component of packages/ui has a story, a doc and an A2UI registration.
// The components are read from packages/ui/src/index.ts, so a new one is checked without touching this file.
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { filesIn, parseCode, read, resolveFrom, walk } from './lib.js';

const SRC = 'packages/ui/src';
const INDEX = `${SRC}/index.ts`;
const CATALOG = 'packages/a2ui/src/catalog.tsx';
const DOCS = 'docs/components';

const LABELS = { story: 'story', doc: 'doc', a2ui: 'A2UI registration' };

export function checkCoverage(root, exceptions) {
  const errors = [];
  const { components, problems } = exportedComponents(root);
  errors.push(...problems);

  const has = {
    story: new Set(components.filter((c) => hasStory(root, c)).map((c) => c.name)),
    doc: new Set(components.filter((c) => hasDoc(root, c)).map((c) => c.name)),
    a2ui: registered(root),
  };
  const hints = {
    story: ({ name, folder }) => `no *.stories.tsx in ${folder}/ imports ${name}`,
    doc: (component) => `${docsFor(component).join(' or ')} must be there and name it`,
    a2ui: ({ name }) => `A2ui${name} is not in the Catalog of ${CATALOG}`,
  };

  for (const kind of Object.keys(LABELS)) {
    for (const component of components) {
      const { name } = component;
      const exception = exceptions[kind][name];
      if (has[kind].has(name)) {
        if (exception) errors.push(`exceptions.js: coverage.${kind}.${name} is no longer needed. Remove it.`);
      } else if (!exception) errors.push(`${name} has no ${LABELS[kind]}: ${hints[kind](component)}.`);
      // A doc that lives elsewhere must still exist and name the component.
      else if (exception.file && !names(root, exception.file, name)) errors.push(`${name}: ${exception.file} is missing or does not name it.`);
    }
    for (const name of Object.keys(exceptions[kind])) {
      if (!components.some((c) => c.name === name)) errors.push(`exceptions.js: coverage.${kind}.${name} is not a component of ${INDEX}. Remove it.`);
    }
  }
  return errors;
}

/** Values exported from ./components/ whose name is in PascalCase (`brands` and `BRAND_VIEWBOX` are not components). */
function exportedComponents(root) {
  const components = [];
  const problems = [];
  for (const node of parseCode(root, INDEX).body) {
    if (node.type === 'ExportAllDeclaration') {
      problems.push(`${INDEX}: "export *" from ${node.source.value} hides the names. Export them one by one.`);
    }
    if (node.type !== 'ExportNamedDeclaration' || node.exportKind === 'type' || !node.source) continue;
    // './components/Button' may be the folder itself, through its index file.
    const source = resolveFrom(INDEX, node.source.value);
    const isFolder = statSync(path.join(root, source), { throwIfNoEntry: false })?.isDirectory();
    const folder = isFolder ? source : path.posix.dirname(source);
    for (const { exported, exportKind } of node.specifiers) {
      const name = exported.name ?? exported.value;
      if (exportKind !== 'type' && /^[A-Z](?=.*[a-z])/.test(name)) components.push({ name, folder });
    }
  }
  if (components.length === 0) problems.push(`${INDEX}: no component found.`);

  // A folder nobody exports would skip every check below.
  for (const entry of readdirSync(path.join(root, SRC, 'components'), { withFileTypes: true })) {
    const folder = `${SRC}/components/${entry.name}`;
    if (entry.isDirectory() && !components.some((c) => `${c.folder}/`.startsWith(`${folder}/`))) {
      problems.push(`${folder}/ exports no component from ${INDEX}.`);
    }
  }
  return { components, problems };
}

function hasStory(root, { name, folder }) {
  return filesIn(root, folder)
    .filter((file) => /\.stories\.tsx?$/.test(file))
    .some((file) =>
      parseCode(root, file).body.some(
        (node) =>
          node.type === 'ImportDeclaration' &&
          /^\.|^@aristocraft\/ui$/.test(node.source.value) && // a relative path or the public entry point
          node.specifiers.some((s) => s.type === 'ImportSpecifier' && (s.imported.name ?? s.imported.value) === name),
      ),
    );
}

/** A component may have its own doc or share the one of its folder (BadgeCount is in badge.md). */
const docsFor = ({ name, folder }) => [...new Set([name, path.posix.basename(folder)])].map((base) => `${DOCS}/${kebab(base)}.md`);

const hasDoc = (root, component) => docsFor(component).some((file) => names(root, file, component.name));

const names = (root, file, name) => existsSync(path.join(root, file)) && new RegExp(`\\b${name}\\b`).test(read(root, file));

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** 'Button' for each A2uiButton in the array given to `new Catalog(…)`. */
function registered(root) {
  const found = new Set();
  walk(parseCode(root, CATALOG), (node) => {
    if (node.type !== 'NewExpression' || node.callee.name !== 'Catalog') return;
    for (const list of node.arguments.filter((a) => a.type === 'ArrayExpression')) {
      for (const element of list.elements) if (element?.name?.startsWith('A2ui')) found.add(element.name.slice('A2ui'.length));
    }
  });
  return found;
}
