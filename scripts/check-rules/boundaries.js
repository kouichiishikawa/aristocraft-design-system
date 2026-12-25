// The four package rules in AGENTS.md. Each returned line starts with the file and names the rule it breaks.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { CODE, STYLE, TEST_FILE, areaOf, filesIn, packageOf, parseCode, postcss, read, resolveFrom, stringsIn, walk } from './lib.js';

/** tokens ← ui ← a2ui ← examples: what each package must not reach. */
const FORBIDDEN = { tokens: ['ui', 'a2ui', 'examples'], ui: ['a2ui', 'examples'], a2ui: ['examples'] };

const CSS_IN_JS =
  /^(tailwind.*|@tailwindcss\/.*|@unocss\/.*|unocss|twind|twin\.macro|styled-.*|@emotion\/.*|@stitches\/.*|@linaria\/.*|linaria|@vanilla-extract\/.*|@pandacss\/.*|@stylexjs\/.*|@griffel\/.*|@compiled\/.*|goober|jss|react-jss|restyle|aphrodite|glamor)$/;
const HEADLESS =
  /^(@radix-ui\/.*|radix-ui|react-aria.*|@react-aria\/.*|react-stately|@react-stately\/.*|@headlessui\/.*|@ariakit\/.*|@ark-ui\/.*|@zag-js\/.*|@reach\/.*|@floating-ui\/.*|downshift|reakit)$/;
const TAILWIND_AT_RULES = new Set(['tailwind', 'apply', 'theme', 'utility', 'variant', 'custom-variant', 'source', 'plugin', 'config', 'reference']);

const DEPENDENCY_FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies', 'devDependencies'];

export function checkBoundaries(root, { crossPackage, uiPackages, uiTestPackages }) {
  const errors = [];
  const used = new Set();
  const names = packageNames(root);

  // The package an import or a path leads to, or undefined when it stays inside or leaves the monorepo.
  const target = (file, specifier) =>
    /^\.\.?\//.test(specifier) ? areaOf(resolveFrom(file, specifier)) : names.get(packageOf(specifier));

  const checkDirection = (area, file, specifier) => {
    const to = target(file, specifier);
    if (!FORBIDDEN[area].includes(to)) return;
    const exception = crossPackage.find((e) => e.file === file && e.specifier === specifier);
    if (exception) used.add(exception);
    else errors.push(`${file}: "${specifier}" makes ${area} depend on ${to}. The direction is tokens ← ui ← a2ui ← examples.`);
  };

  const checkUiImport = (file, specifier) => {
    if (target(file, specifier) === 'tokens') {
      const css = specifier.startsWith('.') ? specifier.endsWith('.css') : /^@aristocraft\/tokens\/css(\/|$)/.test(specifier);
      if (!css) errors.push(`${file}: "${specifier}" reads the JS of tokens. packages/ui/src may only use the CSS variables (--ac-*).`);
      return;
    }
    // Paths, and anything with a scheme: https:, data:, node:.
    if (/^[./#]|^[a-z][a-z0-9+.-]*:/i.test(specifier)) return;
    const name = packageOf(specifier);
    if (names.has(name)) return;
    if (uiPackages.includes(name)) return;
    if (TEST_FILE.test(file) && uiTestPackages.includes(name)) return;
    errors.push(`${file}: ${explain(name)}`);
  };

  for (const area of Object.keys(FORBIDDEN)) {
    const dir = `packages/${area}`;
    for (const file of filesIn(root, dir)) {
      const inUiSrc = file.startsWith('packages/ui/src/');
      if (inUiSrc && STYLE.test(file) && !file.endsWith('.module.css')) {
        errors.push(`${file}: styles in packages/ui/src are CSS Modules, so the name must end in .module.css.`);
      }
      if (CODE.test(file)) {
        const program = parseCode(root, file);
        for (const text of new Set(stringsIn(program))) checkDirection(area, file, text);
        if (inUiSrc) for (const specifier of importsIn(program)) checkUiImport(file, specifier);
      } else if (file.endsWith('.css')) {
        const { specifiers, assets, tailwind } = cssReferences(read(root, file), file);
        for (const asset of assets) checkDirection(area, file, asset);
        for (const specifier of specifiers) {
          checkDirection(area, file, specifier);
          if (inUiSrc) checkUiImport(file, specifier);
        }
        if (inUiSrc) for (const rule of tailwind) errors.push(`${file}: @${rule} is Tailwind. packages/ui uses CSS Modules only.`);
      }
    }
    errors.push(...checkManifest(root, `${dir}/package.json`, area, names, uiPackages));
  }

  for (const exception of crossPackage) {
    if (!used.has(exception)) errors.push(`exceptions.js: crossPackage "${exception.specifier}" in ${exception.file} is no longer used. Remove it.`);
  }
  return errors;
}

function explain(name) {
  if (CSS_IN_JS.test(name)) return `"${name}" is Tailwind or CSS-in-JS. packages/ui uses CSS Modules and the CSS variables of tokens.`;
  if (HEADLESS.test(name)) return `"${name}" is a second headless library. packages/ui builds on Base UI only.`;
  return `"${name}" is not in the list of packages that packages/ui may use. If it is neither a styling nor a headless library, add it to uiPackages in exceptions.js.`;
}

function checkManifest(root, file, area, names, uiPackages) {
  if (!existsSync(path.join(root, file))) return [];
  const manifest = JSON.parse(read(root, file));
  return DEPENDENCY_FIELDS.flatMap((field) =>
    Object.keys(manifest[field] ?? {}).flatMap((name) => {
      if (FORBIDDEN[area].includes(names.get(name))) return [`${file}: ${field} has "${name}". The direction is tokens ← ui ← a2ui ← examples.`];
      if (area !== 'ui' || names.has(name)) return [];
      // Build and test tools are free to change, so devDependencies only fail on a known styling or headless library.
      const wrong = field === 'devDependencies' ? CSS_IN_JS.test(name) || HEADLESS.test(name) : !uiPackages.includes(name);
      return wrong ? [`${file}: ${field}: ${explain(name)}`] : [];
    }),
  );
}

/** npm name → 'tokens' | 'ui' | 'a2ui' | 'fonts' | 'examples', read from the package.json files. */
function packageNames(root) {
  const manifests = ['packages', 'examples'].flatMap((dir) => filesIn(root, dir)).filter((f) => /^[^/]+\/[^/]+\/package\.json$/.test(f));
  return new Map(manifests.map((file) => [JSON.parse(read(root, file)).name, areaOf(file)]));
}

function importsIn(program) {
  const found = new Set();
  const add = (node) => {
    if (node?.type === 'Literal' && typeof node.value === 'string') found.add(node.value);
    if (node?.type === 'TemplateLiteral') found.add(node.quasis[0].value.cooked ?? '');
  };
  const visit = (node) => {
    if (/^(Import|Export(Named|All))Declaration$|^ImportExpression$|^TSImportType$/.test(node.type)) add(node.source ?? node.argument);
    if (node.type === 'TSExternalModuleReference') add(node.expression);
    if (node.type === 'CallExpression' && isRequire(node.callee)) add(node.arguments[0]);
  };
  walk(program, visit);
  return found;
}

const isRequire = (callee) => callee.name === 'require' || (callee.object?.name === 'require' && callee.property?.name === 'resolve');

function cssReferences(css, file) {
  const specifiers = new Set();
  const assets = new Set(); // url(…) is a file or an address, never an npm package to check against uiPackages
  const tailwind = new Set();
  const root = postcss.parse(css, { from: file });
  root.walkAtRules((rule) => {
    if (TAILWIND_AT_RULES.has(rule.name)) tailwind.add(rule.name);
    if (/^import$/i.test(rule.name)) {
      for (const [, , text] of rule.params.matchAll(/(["'])(.*?)\1/g)) specifiers.add(text);
      for (const [, text] of rule.params.matchAll(/url\(\s*([^"')\s]+)/gi)) specifiers.add(text);
    }
    // CSS Modules: `@value a, b from "path"` imports constants, `@value a: "text"` defines one.
    if (/^value$/i.test(rule.name)) {
      const from = /^[^"':]*\sfrom\s*(["'])(.*?)\1/i.exec(rule.params);
      if (from) specifiers.add(from[2]);
      for (const [, text] of rule.params.matchAll(/url\(\s*["']?([^"')]+)/gi)) assets.add(text);
    }
  });
  root.walkDecls((decl) => {
    if (decl.prop === 'composes') for (const [, , text] of decl.value.matchAll(/(["'])(.*?)\1/g)) specifiers.add(text);
    for (const [, text] of decl.value.matchAll(/url\(\s*["']?([^"')]+)/gi)) assets.add(text);
  });
  return { specifiers, assets, tailwind };
}
