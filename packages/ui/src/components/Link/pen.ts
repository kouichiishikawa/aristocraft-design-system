/* Draws the line under every link of the page (underline.ts says where) and keeps it in place. One observer of each kind
   serves all the links, and nothing runs while nothing changes. */
import { useLayoutEffect, useRef } from 'react';
import { forgetInk, measure, pathOf, putAway, type Underline } from './underline';

interface Pen { label: HTMLElement; svg: SVGSVGElement; block: Element; line?: Underline; frame?: number }

const pens = new Set<Pen>();
/** What moves the words of a link: its block and the size of its text (the svg is 1em wide). */
const owners = new Map<Element, Set<Pen>>();
let waiting = new Set<Pen>();
let stop: (() => void) | undefined;
let sizes: ResizeObserver;
let words: MutationObserver;

/** Reads for all the links first and writes after, so that the page is laid out once. */
function draw(some: Iterable<Pen>) {
  const list = [...some].filter((pen) => pens.has(pen));
  for (const pen of list) pen.line = measure(pen.label, pen.svg);
  putAway();
  watchFonts();
  for (const pen of list) {
    if (pen.frame === undefined) write(pen);
    pen.label.toggleAttribute('data-drawn', !!pen.line);
  }
}

function write({ svg, line }: Pen, d = line ? pathOf(line) : '') {
  const path = svg.firstElementChild!;
  if (path.getAttribute('d') !== d) path.setAttribute('d', d);
  if (line) path.setAttribute('stroke-width', `${line.thickness}`);
}

const drawAll = () => draw(pens);

let fonts: Promise<unknown> | undefined;

/** Draws again when a font arrives. `ready` is a new promise for every load. WebKit has no `loadingdone` event. */
function watchFonts() {
  if (document.fonts.status !== 'loading' || document.fonts.ready === fonts) return;
  fonts = document.fonts.ready;
  void fonts.then(() => {
    forgetInk();
    drawAll();
  });
}

function start() {
  sizes = new ResizeObserver((entries) => draw(new Set(entries.flatMap(({ target }) => [...(owners.get(target) ?? [])]))));
  words = new MutationObserver((records) => {
    const blocks = new Set<Pen>();
    for (const { target } of records) {
      for (let node: Node | null = target; node; node = node.parentNode) {
        for (const pen of owners.get(node as Element) ?? []) blocks.add(pen);
      }
    }
    draw(blocks);
  });
  window.addEventListener('resize', drawAll); // also the zoom of the page, which changes the dots of the screen
  return () => {
    sizes.disconnect();
    words.disconnect();
    window.removeEventListener('resize', drawAll);
  };
}

function own(target: Element, pen: Pen) {
  const known = owners.get(target);
  if (known) return void known.add(pen);
  owners.set(target, new Set([pen]));
  sizes.observe(target);
  if (target === pen.block) words.observe(target, { subtree: true, childList: true, characterData: true, attributeFilter: ['class', 'style'] });
}

function disown(target: Element, pen: Pen) {
  const known = owners.get(target);
  known?.delete(pen);
  if (known?.size) return;
  owners.delete(target);
  sizes.unobserve(target); // `words` lets go of the block with the last link, or when the block leaves the page
}

/** Writes the line again: a gap runs along it, and new ink follows. A line that was not there is only written. */
function rewrite(pen: Pen, wasThere: boolean) {
  const { animationDuration, animationTimingFunction: easing } = getComputedStyle(pen.svg);
  const duration = parseFloat(animationDuration) * 1000;
  if (!duration || !pen.line || pen.frame !== undefined) return;
  // Without keyframes it changes nothing: it is the clock, and applies the easing.
  const clock = pen.svg.animate(null, { duration, easing, fill: 'forwards' });
  const gap = wasThere ? 0.2 : 0;
  const step = () => {
    const progress = clock.effect!.getComputedTiming().progress ?? 0;
    if (progress >= 1 || !pens.has(pen) || !pen.line) {
      clock.cancel();
      pen.frame = undefined;
      return write(pen); // always ends whole, also when the pointer has left
    }
    write(pen, pathOf(pen.line, (from, to, total) => {
      const front = progress * (1 + gap) * total;
      const inked: [number, number] = [from, Math.min(to, front - gap * total)];
      return wasThere ? [inked, [Math.max(from, front), to]] : [inked];
    }));
    pen.frame = requestAnimationFrame(step);
  };
  step();
}

function add(label: HTMLElement, svg: SVGSVGElement) {
  stop ??= start();
  const link = svg.parentElement!;
  let block: Element = link;
  while (block.parentElement && /^(inline|contents)$/.test(getComputedStyle(block).display)) block = block.parentElement;
  const pen: Pen = { label, svg, block };
  pens.add(pen);
  own(block, pen);
  own(svg, pen);
  // All the links of one render are drawn together, before the browser paints.
  if (!waiting.size) queueMicrotask(() => {
    const list = waiting;
    waiting = new Set();
    draw(list);
  });
  waiting.add(pen);
  // Not on focus, not on press, and not for a finger.
  const enter = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') rewrite(pen, link.dataset.variant === 'default');
  };
  link.addEventListener('pointerenter', enter);
  return () => {
    link.removeEventListener('pointerenter', enter);
    if (pen.frame !== undefined) cancelAnimationFrame(pen.frame);
    pens.delete(pen);
    disown(block, pen);
    disown(svg, pen);
    label.removeAttribute('data-drawn');
    if (pens.size) return;
    stop?.();
    stop = undefined;
  };
}

/** Refs for the text of a link and the svg next to it. */
export function usePen() {
  const label = useRef<HTMLSpanElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => add(label.current!, svg.current!), []);
  return { label, svg };
}
