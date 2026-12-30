export const bannersIn = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>('[data-status]')];

/** The parts of a Banner. CSS Modules changes the class names, so they are found by their place. */
export function partsOf(banner: HTMLElement) {
  const box = banner.firstElementChild as HTMLElement;
  const [icon, main, close] = [...box.children] as [SVGElement, HTMLElement, HTMLElement?];
  const [words, actions] = [...main.children] as [HTMLElement, HTMLElement?];
  return { box, icon, words, actions, close };
}

/** Where one box lies inside another: top, right, bottom, left, in whole pixels. */
export function gaps(inner: Element, outer: Element) {
  const [a, b] = [inner.getBoundingClientRect(), outer.getBoundingClientRect()];
  return [a.top - b.top, b.right - a.right, b.bottom - a.bottom, a.left - b.left].map(Math.round);
}
