/* Helpers for the `play` functions of the underline. */

export function penOf(link: HTMLElement) {
  const svg = link.querySelector<SVGSVGElement>(':scope > svg')!;
  return { label: link.querySelector<HTMLElement>('span')!, svg, path: svg.querySelector('path')! };
}

/** The parts of the line with their round ends, in px from the svg. */
export function parts(path: SVGPathElement) {
  const half = Number(path.getAttribute('stroke-width')) / 2;
  return [...(path.getAttribute('d') ?? '').matchAll(/M(\S+) (\S+)H([\d.-]+)/g)]
    .map(([, from, y, to]) => ({ from: Number(from) - half, y: Number(y), to: Number(to) + half }));
}

/** The characters among `letters` with a part of the line under their middle. */
export function overlaps(label: HTMLElement, path: SVGPathElement, letters: string) {
  const text = label.firstChild as Text;
  const origin = path.ownerSVGElement!.getBoundingClientRect().left;
  return [...text.data].filter((letter, i) => {
    if (!letters.includes(letter)) return false;
    const range = document.createRange();
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const box = range.getBoundingClientRect();
    const middle = (box.left + box.right) / 2 - origin;
    return parts(path).some(({ from, to }) => from < middle && middle < to);
  });
}

/** Where the ink of the text ends, in px from the top of the svg. Asks the font, not underline.ts. */
export function inkBottom(label: HTMLElement, svg: SVGSVGElement) {
  const context = document.createElement('canvas').getContext('2d')!;
  const metrics = (element: HTMLElement, text: string) => {
    context.font = getComputedStyle(element).font;
    return context.measureText(text);
  };
  const baseline = label.getBoundingClientRect().top + Math.round(metrics(label, 'x').fontBoundingBoxAscent);
  const deepest = Math.max(...[...label.childNodes].map((node) => (
    metrics(node instanceof HTMLElement ? node : label, node.textContent!).actualBoundingBoxDescent
  )));
  return baseline + deepest - svg.getBoundingClientRect().top;
}

/** Paper or forced colors, through Chromium: only in the tests. */
export async function withMedia(media: object, run: () => Promise<void>) {
  const { cdp } = await import('vitest/browser');
  const set = (params: object) => cdp().send('Emulation.setEmulatedMedia' as never, params as never);
  await set(media);
  try {
    await run();
  } finally {
    await set({ media: '', features: [] });
  }
}
