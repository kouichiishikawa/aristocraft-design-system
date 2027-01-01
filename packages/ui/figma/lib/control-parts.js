// Shared `use_figma` snippet (after lib/field.js) for the components that are one control with a Focus Ring: Icon Button, Link, Focus Ring.
// Like the rest of lib/field.js, it writes only what differs, so it serves both when a component is made and when it is updated.
export const CONTROL_PARTS_LIB = String.raw`
figma.skipInvisibleInstanceChildren = false; // the colours of a hidden icon must be readable
const corners = (n, name) => bind(n, { topLeftRadius: name, topRightRadius: name, bottomLeftRadius: name, bottomRightRadius: name });
const round = (n, px) => { if (n.cornerRadius !== px) write(n, 'cornerRadius', () => { n.cornerRadius = px; }); }; // not put(): corners that differ read as figma.mixed
const inkMark = (mark, ink) => { // shapes that cannot be read are reported, never taken for "no difference"
  const shapes = mark.findAll((n) => ['VECTOR', 'BOOLEAN_OPERATION', 'ELLIPSE'].includes(n.type));
  if (!shapes.length) out.changes.push(where(mark) + ': the colour cannot be read');
  for (const s of shapes) color(s, 'fills', ink);
};
// Focus Ring over the whole control, 2px larger on every side. fitRing comes last, when the control has its size.
const addRing = (c, main) => { const r = main.createInstance(); r.name = 'Focus Ring'; c.appendChild(r); r.layoutPositioning = 'ABSOLUTE'; r.constraints = { horizontal: 'STRETCH', vertical: 'STRETCH' }; };
const fitRing = (c) => {
  const r = layer(c, 'Focus Ring'), w = c.width + 4, h = c.height + 4;
  put(r, 'x', -2); put(r, 'y', -2);
  if (Math.abs(r.width - w) > 0.01 || Math.abs(r.height - h) > 0.01) write(r, 'size', () => r.resize(w, h));
  return r;
};`;
