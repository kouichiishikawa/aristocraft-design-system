// Runs in the browser: draws the cases of one Figma component with the real React components, and reads what the browser made of them.
import '@aristocraft/fonts/inter-display.css';
import '@aristocraft/tokens/css';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { read } from './measure.js';

const specs = Object.assign({}, ...Object.values(import.meta.glob('./specs/*.jsx', { eager: true, import: 'default' })));
let cases = [], spec;

/** What Node needs to know about the specs. */
window.specs = () => Object.fromEntries(Object.entries(specs).map(([name, { render, ...rest }]) => [name, {
  ...rest,
  drawn: Boolean(render),
  configs: (rest.configs ?? [{}]).map((c) => ({ switches: {}, ...c })),
}]));

/** Draws every case and marks the elements whose state (`:hover`, …) has to be forced. Returns the states in use. */
window.draw = async (name, list) => {
  spec = specs[name];
  cases = list;
  const stage = document.getElementById('root');
  flushSync(() => createRoot(stage).render(cases.map((c) => (
    <div key={c.key} data-case={c.key} style={{ width: spec.width ?? c.width, ...spec.around }}>
      {spec.render({ v: c.variant, on: (s) => c.on[s] ?? false, text: (path) => c.texts[path], main: (path) => c.mains[path], shown: (path) => c.shown[path] ?? false })}
    </div>
  ))));
  await document.fonts.ready;
  await new Promise((done) => setTimeout(done, 100)); // Base UI sets some attributes after the first frame
  const states = new Set();
  for (const c of cases) {
    const force = spec.states?.[c.variant.State];
    if (!force) continue;
    for (const [selector, pseudo] of Object.entries(force)) {
      const el = wrapper(c.key).querySelector(selector);
      if (!el) throw new Error(`${name} ${c.key}: no ${selector} to put in the state ${c.variant.State}`);
      el.setAttribute('data-force', pseudo);
      states.add(pseudo);
    }
  }
  if (states.has('visited')) showVisited();
  return [...states];
};

/** The browser hides the look of `:visited` from scripts, so its rules are repeated for the marked elements. */
function showVisited() {
  for (const sheet of document.styleSheets) {
    for (const rule of [...sheet.cssRules]) if (rule.selectorText?.includes(':visited')) sheet.insertRule(rule.cssText.replaceAll(':visited', '[data-force="visited"]'), sheet.cssRules.length);
  }
}

const wrapper = (key) => document.querySelector(`[data-case="${key}"]`);

/** `{ caseKey: { layer: { light, dark, names } } }`. All in one task, so that no frame falls between the three readings. */
window.measure = (keys, standIns) => {
  const html = document.documentElement, out = {};
  const pass = (mode) => {
    for (const key of keys) {
      const { isText } = cases.find((c) => c.key === key);
      const scope = spec.scope === 'page' ? document : wrapper(key);
      const root = [...scope.querySelectorAll(spec.root)].find((e) => e.getClientRects().length);
      if (!root) throw new Error(`${key}: no ${spec.root}`);
      out[key] ??= {};
      const rings = new Set(Object.values(spec.layers).filter((rule) => rule.ring === true).map((rule) => find(root, rule.at)));
      for (const [layer, rule] of Object.entries(spec.layers)) {
        if (rule.skip) continue;
        const el = find(root, rule.at);
        if (el) (out[key][layer] ??= {})[mode] = read(el, rule, root, isText[layer], rings.has(el));
      }
    }
  };
  pass('light');
  html.setAttribute('data-theme', 'dark');
  pass('dark');
  html.setAttribute('data-theme', 'light');
  // The stand-ins are huge: nothing may shrink to fit.
  const still = document.head.appendChild(document.createElement('style'));
  still.textContent = '* { flex-shrink: 0 !important; }';
  for (const [name, value] of Object.entries(standIns)) html.style.setProperty(name, value);
  pass('names');
  still.remove();
  html.removeAttribute('style');
  return out;
};

/** The first of the selectors that is on the screen. `''` = the root itself. */
function find(root, at = '') {
  for (const selector of [at].flat()) {
    const found = selector === '' ? [root] : [...root.querySelectorAll(selector)];
    const el = found.find((e) => e.getClientRects().length);
    if (el) return el;
  }
  return null;
}

window.ready = true;
