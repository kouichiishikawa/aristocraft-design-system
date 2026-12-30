// Runs in the page: reads the painted colors of one target.
import type { Sample, Target } from '../define.ts';
import { apca, contrast, hex, over, parse, type Rgba } from './color.ts';

export interface Reading { fg: string; bg: string; ratio: number; lc: number; need: number | null; pass: boolean | null; fontSize?: number }

/** `:scope` is the root itself: the box of what has opened. */
const find = (root: ParentNode, at: string) => {
  const found = at === ':scope' ? (root as HTMLElement) : root.querySelector<HTMLElement | SVGElement>(at);
  if (!found) throw new Error(`Nothing matches "${at}"`);
  return found;
};

/** The grounds from `start` up to the first opaque one, on top of each other. `surface` lies on the ground of its parent. */
function groundOf(start: Element | null, surface?: Element): Rgba {
  const layers: Rgba[] = [];
  for (let el = start; el; el = el.parentElement) {
    const style = getComputedStyle(el);
    if (style.opacity !== '1') throw new Error(`opacity ${style.opacity} on <${el.tagName.toLowerCase()} class="${el.getAttribute('class')}">`);
    if (style.backgroundImage !== 'none') throw new Error('A background image: read the pixels instead.');
    const colors = [parse(style.backgroundColor)];
    if (surface?.parentElement === el) colors.unshift(parse(getComputedStyle(surface).backgroundColor));
    for (const color of colors) if (color.a > 0 && layers.at(-1)?.a !== 1) layers.push(color);
    if (layers.at(-1)?.a === 1) return layers.reduceRight((below, top) => over(top, below));
  }
  throw new Error('No opaque ground');
}

export function read(root: ParentNode, target: Target): Reading {
  const { at, prop, pseudo } = target.fg;
  const el = find(root, at);
  const style = getComputedStyle(el, pseudo);
  if (prop === 'outlineColor' && (style.outlineStyle !== 'solid' || parseFloat(style.outlineWidth) === 0)) throw new Error(`No outline on "${at}"`);
  const raw = parse(style[prop]);
  // An outline and a ground are painted on what is outside; text, icons and lines on the element's own ground.
  const surface = target.surface === undefined ? undefined : find(root, target.surface);
  const below = prop === 'outlineColor' || prop === 'backgroundColor' ? groundOf(el.parentElement) : groundOf(el, surface);
  const fg = over(raw, below);
  const bg = 'behind' in target.bg ? groundOf(find(root, target.bg.behind), surface)
    : 'page' in target.bg ? groundOf(document.querySelector('main'))
    : 'outside' in target.bg ? groundOf(find(root, target.bg.outside).parentElement)
    : parse(getComputedStyle(find(root, target.bg.paint.at), target.bg.paint.pseudo)[target.bg.paint.prop]);
  return judge(target, fg, bg, parseFloat(style.fontSize), +style.fontWeight);
}

/** Not rounded before the comparison: 4.496 does not pass. */
export function judge(target: Target, fg: Rgba, bg: Rgba, fontSize: number, fontWeight: number): Reading {
  const large = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
  const need = target.rule === 'text' ? (large ? 3 : 4.5) : target.rule === 'graphic' ? 3 : null;
  const ratio = contrast(fg, bg);
  return { fg: hex(fg), bg: hex(bg), ratio, lc: apca(fg, bg), need, pass: need === null ? null : ratio >= need, fontSize: target.rule === 'text' ? fontSize : undefined };
}

export const readSample = (root: ParentNode, sample: Sample) =>
  sample.targets.map((target) => {
    try { return read(root, target); } catch (error) { return { error: `${target.id}: ${(error as Error).message}` }; }
  });
