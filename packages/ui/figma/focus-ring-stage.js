// Prints the `use_figma` script that builds or updates the single "Focus Ring" component on the "Focus Ring" page.
//   node figma/focus-ring-stage.js [--check] → use_figma
// Design: docs/components/focus-ring.md (Atlassian style): 2px clear gap around the element, then a 2px ring whose corner
// radius is the element's radius + 2px. ONE component with corner radius 0 (decision 2026-10-05): the radius depends on
// the element it wraps, so each instance overrides it (Button rounded sm 8 → 10, md / lg 12 → 14, pill → 9999).
// The ring is an empty frame with an OUTSIDE stroke bound to Border/Width/Focused and Color/Border/Focused. Place it over
// the element, absolutely positioned, 2px larger on every side (x −2, y −2, w +4, h +4), constraints STRETCH / STRETCH.
// Most controls hold an instance of it, so an existing component is updated in place, also inside the document frame or renamed
// "(old)"; --check only lists the differences (lib/field.js). A variant set of that name (the form before 2026-10-05) stops the script.
import { CONTROL_PARTS_LIB } from './lib/control-parts.js';
import { fieldLib } from './lib/field.js';

const SPEC = {
  size: 40,
  width: 'Border/Width/Focused',
  color: 'Color/Border/Focused',
  description: 'フォーカスリング（Atlassian 式）: 要素から 2px 空けて 2px のリング。角丸は 0 で置いてあるので、インスタンスで「要素の角丸 + 2px（space.050）」に上書きする（Button rounded sm 8 → 10、md / lg 12 → 14、pill → 9999）。使い方: 要素の上に絶対配置、上下左右 2px 大きく（x −2, y −2, w +4, h +4）、constraints は左右・上下とも伸縮。ストロークは外側（幅 Border/Width/Focused、色 Color/Border/Focused）。CSS: outline 2px + outline-offset 2px（角丸は自動で追従）。',
};

const script = String.raw`
const SPEC = __SPEC__, W = SPEC.width;
v(W); v(SPEC.color); // fail before anything is made
let x = 0;
if (!CHECK && !await findLabelSet({ name: 'Focus Ring', variant: false })) { // a new one goes to the right of what is on the page
  let page = figma.root.children.find((p) => p.name === 'Focus Ring');
  if (!page) { page = figma.createPage(); page.name = 'Focus Ring'; }
  await figma.setCurrentPageAsync(page);
  x = page.children.reduce((m, n) => Math.max(m, n.x + n.width), -200) + 200;
}
out.component = await buildField({
  page: 'Focus Ring', name: 'Focus Ring', description: SPEC.description, x, y: 0, isSet: false, size: [SPEC.size, SPEC.size], items: [{ name: 'Focus Ring', layers: [] }], links: [],
  create: () => { const c = figma.createComponent(); c.resize(SPEC.size, SPEC.size); return c; },
  update: (c) => {
    color(c, 'fills'); color(c, 'strokes', SPEC.color); put(c, 'strokeAlign', 'OUTSIDE');
    // frames keep per-side weights: binding 'strokeWeight' is silently ignored, the four side keys are what the UI shows as bound
    bind(c, { strokeTopWeight: W, strokeRightWeight: W, strokeBottomWeight: W, strokeLeftWeight: W });
    round(c, 0);
  },
});
return report();`;

process.stdout.write(`${fieldLib()}${CONTROL_PARTS_LIB}${script.replace('__SPEC__', () => JSON.stringify(SPEC))}`);
