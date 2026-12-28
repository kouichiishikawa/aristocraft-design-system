// The CSS variables of @aristocraft/tokens, their names in Figma, and a stand-in value for each.
// With every variable set to a value of its own, a computed style tells which variable it came from.
import { readFileSync } from 'node:fs';

const dist = new URL('../../../tokens/dist/', import.meta.url);
const kebab = (s) => s.toLowerCase().replace(/[/ ]+/g, '-');

export function loadTokens() {
  const css = readFileSync(new URL('css/tokens.css', dist), 'utf8');
  const figma = JSON.parse(readFileSync(new URL('figma/variables.json', dist), 'utf8'));
  const values = new Map(); // the first one is the light value
  for (const [, name, value] of css.matchAll(/^\s*(--ac-[\w-]+):\s*(.+?);/gm)) if (!values.has(name)) values.set(name, value);
  const resolve = (v) => { const ref = /^var\((--ac-[\w-]+)\)$/.exec(v); return ref ? resolve(values.get(ref[1])) : v; };
  const names = new Map();
  for (const v of figma.collections.flatMap((c) => c.variables)) if (!/Layer \d$/.test(v.name)) names.set(v.codeSyntax.slice(4, -1), v.name);
  for (const e of figma.effectStyles.light) names.set(e.codeSyntax.slice(4, -1), e.name);
  for (const s of figma.textStyles) for (const part of ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing']) names.set(`--ac-${kebab(s.name)}-${part}`, s.name);
  return { values: new Map([...values].map(([k, v]) => [k, resolve(v)])), names, figma };
}

/** `{ vars: { '--ac-…': stand-in }, nameOf(kind, computed) }` */
export function standIns({ values, names }) {
  const vars = {}, back = { color: new Map(), px: new Map(), weight: new Map(), number: new Map(), family: new Map(), shadow: new Map() };
  let i = 0;
  for (const [name, value] of values) {
    i += 1;
    const put = (kind, key, text = key) => { vars[name] = String(text); back[kind].set(String(key), names.get(name) ?? name); };
    if (/^(#|rgba?\()/.test(value)) { const c = 0x100000 + i * 97; put('color', `rgb(${c >> 16}, ${(c >> 8) & 255}, ${c & 255})`); }
    // A padding is "space − border", so the borders get the smaller values.
    else if (/^-?[\d.]+(px|em)$/.test(value)) { const px = (/border-width/.test(name) ? 500 : 3000) + i * 3; put('px', value.startsWith('-') ? -px : px, `${value.startsWith('-') ? -px : px}px`); }
    else if (/-weight/.test(name)) put('weight', 100 + back.weight.size);
    else if (/opacity/.test(name)) put('number', (back.number.size + 1) / 100);
    else if (/family/.test(name)) put('family', `ac-${i}`);
    else if (/shadow/.test(name)) put('shadow', `rgb(1, 2, 3) 0px 0px 0px ${i}px`, `0px 0px 0px ${i}px rgb(1, 2, 3)`);
  }
  return {
    vars,
    nameOf(kind, computed) {
      if (computed === undefined || computed === null) return null;
      if (kind === 'px') {
        const px = Math.round(parseFloat(computed) * 100) / 100;
        return back.px.get(String(px)) ?? (back.px.has(String(-px)) ? `−${back.px.get(String(-px))}` : null);
      }
      return back[kind].get(String(computed)) ?? null;
    },
  };
}

/** `rgba(18, 16, 13, 0.055)`, `#12100D0E` or a paint of reader.js → `#12100d/0.05`. Null = nothing is painted. */
export function colorOf(v) {
  if (!v) return null;
  if (Array.isArray(v)) return paint(v[1], v[2]);
  const hex = /^#([\da-f]{6})([\da-f]{2})?(?:\/([\d.]+))?$/i.exec(v);
  if (hex) return paint(`#${hex[1]}`, hex[3] !== undefined ? +hex[3] : hex[2] ? parseInt(hex[2], 16) / 255 : 1);
  const n = v.match(/[\d.]+/g).map(Number);
  return paint('#' + n.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join(''), n[3] ?? 1);
}
const paint = (hex, alpha) => { const a = Math.round((Math.round(alpha * 255) / 255) * 100) / 100; return hex.toLowerCase() + (a < 1 ? `/${a}` : ''); };
