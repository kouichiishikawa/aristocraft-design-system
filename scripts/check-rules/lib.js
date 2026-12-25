// Shared by the checks: find files, parse TS / CSS, name the package a path or an import belongs to.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

// No dependency of its own: Vite (a devDependency of packages/ui) parses TS / TSX, and PostCSS is the one Vite uses.
const fromUi = createRequire(new URL('../../packages/ui/package.json', import.meta.url));
const vitePath = fromUi.resolve('vite');
const { parseSync } = await import(vitePath);
export const postcss = createRequire(vitePath)('postcss');

export const CODE = /\.[cm]?[jt]sx?$/;
export const STYLE = /\.(css|scss|sass|less|styl|pcss)$/;
/** Files that never reach the published build. */
export const TEST_FILE = /\.(stories|test|testing|types)\.[cm]?[jt]sx?$/;

const SKIPPED_DIRS = new Set(['node_modules', 'dist', 'storybook-static', 'coverage', '.next', '.astro']);

/** Every file under `dir`, as paths relative to `root` with forward slashes. */
export function filesIn(root, dir) {
  const absolute = path.join(root, dir);
  if (!existsSync(absolute)) return [];
  return readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return SKIPPED_DIRS.has(entry.name) ? [] : filesIn(root, file);
    return [file];
  });
}

export const read = (root, file) => readFileSync(path.join(root, file), 'utf8');

export function parseCode(root, file) {
  // .js files here have no JSX, but .jsx could: parse every JavaScript file as JSX, which is a superset.
  const lang = /\.[cm]?js$/.test(file) ? { lang: 'jsx' } : {};
  const code = read(root, file);
  let { program, errors } = parseSync(file, code, lang);
  // Snippets for Figma's use_figma are the body of an async function: they await and return at the top level.
  if (errors.length > 0) ({ program, errors } = parseSync(file, `async () => {${code}\n}`, lang));
  if (errors.length > 0) throw new Error(`${file}: ${errors[0].message}`);
  return program;
}

export function walk(node, visit) {
  if (Array.isArray(node)) node.forEach((child) => walk(child, visit));
  else if (node && typeof node.type === 'string') {
    visit(node);
    for (const value of Object.values(node)) if (value && typeof value === 'object') walk(value, visit);
  }
}

/** Every string in the code. Imports, require, import.meta.glob, new URL and Storybook's globs are all strings. */
export function stringsIn(program) {
  const strings = [];
  walk(program, (node) => {
    if (node.type === 'Literal' && typeof node.value === 'string') strings.push(node.value);
    if (node.type === 'TemplateLiteral') strings.push(node.quasis[0].value.cooked ?? '');
  });
  return strings;
}

/** 'ui' for packages/ui/…, 'examples' for examples/…, otherwise undefined. */
export function areaOf(file) {
  const [top, name] = file.split('/');
  if (top === 'examples') return 'examples';
  return top === 'packages' ? name : undefined;
}

/** '@scope/name/sub' → '@scope/name', 'name/sub' → 'name'. */
export const packageOf = (specifier) => specifier.split('/').slice(0, specifier.startsWith('@') ? 2 : 1).join('/');

/** The repository path a relative specifier written in `file` points to. */
export const resolveFrom = (file, specifier) =>
  path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier.replace(/[?#].*$/, '')));
