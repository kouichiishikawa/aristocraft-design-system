// Pure color math. No dependency, so Node tests and the browser run the same code.
export interface Rgba { r: number; g: number; b: number; a: number }

/** Reads what getComputedStyle returns. Anything else stops the audit: a guess would put a wrong number in the list. */
export function parse(css: string): Rgba {
  const m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(css);
  if (!m) throw new Error(`Cannot read the color "${css}"`);
  return { r: +m[1]!, g: +m[2]!, b: +m[3]!, a: m[4] === undefined ? 1 : +m[4] };
}

/** `top` painted on an opaque `bottom`, in 8-bit sRGB like the browser. */
export function over(top: Rgba, bottom: Rgba): Rgba {
  if (bottom.a !== 1) throw new Error('The color below has to be opaque.');
  const mix = (t: number, b: number) => Math.round(t * top.a + b * (1 - top.a));
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a: 1 };
}

export const hex = ({ r, g, b }: Rgba) => `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
export const fromHex = (h: string): Rgba => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16), a: 1 });

/** WCAG 2.2 relative luminance and contrast ratio. */
export function luminance({ r, g, b }: Rgba) {
  const [R, G, B] = [r, g, b].map((c) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}
export function contrast(one: Rgba, two: Rgba) {
  const [a, b] = [luminance(one), luminance(two)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** APCA 0.0.98G-4g, for reference only. Negative = light on dark. */
export function apca(text: Rgba, ground: Rgba) {
  const y = ({ r, g, b }: Rgba) => {
    const v = 0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.072175 * (b / 255) ** 2.4;
    return v < 0.022 ? v + (0.022 - v) ** 1.414 : v;
  };
  const [t, g] = [y(text), y(ground)];
  if (Math.abs(g - t) < 0.0005) return 0;
  const c = g > t ? (g ** 0.56 - t ** 0.57) * 1.14 : (g ** 0.65 - t ** 0.62) * 1.14;
  if (Math.abs(c) < 0.1) return 0;
  return (c > 0 ? c - 0.027 : c + 0.027) * 100;
}
