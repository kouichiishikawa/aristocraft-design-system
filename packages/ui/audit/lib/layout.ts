// Runs in the page: finds text and controls that are cut off, stick out or cover each other after zooming.
export interface Problem { kind: 'はみ出し（画面）' | 'はみ出し（部品）' | '切れる' | '…で省く'; what: string; px: number }

const nameOf = (el: Element) => {
  const words = (el.textContent || (el as HTMLInputElement).value || el.getAttribute('aria-label') || '').trim();
  const kind = el.closest('[data-size]')?.getAttribute('data-size');
  return `${words.slice(0, 10)}${words.length > 10 ? '…' : ''}${kind ? `（${kind}）` : ''}`;
};
/** A box without width that still has something in it is not hidden: the whole text has been cut away. */
const hidden = (el: Element) => { const s = getComputedStyle(el); return s.visibility === 'hidden' || s.clipPath !== 'none' || (el.getBoundingClientRect().width === 0 && el.scrollWidth === 0); };

/** What does not fit in here can be scrolled to. The walk with Tab checks that the focus does so. */
const scrollsSideways = (el: Element) => /auto|scroll/.test(getComputedStyle(el).overflowX);

/** How far the glyphs reach above and below the baseline, and how far the font does. */
function measure(el: Element, text: string) {
  const style = getComputedStyle(el);
  const context = document.createElement('canvas').getContext('2d')!;
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return context.measureText(text);
}
/** The text of an <input> is not a node, so no range can measure it. */
const inkHeight = (el: HTMLInputElement) => { const m = measure(el, el.value); return m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; };

export function layoutProblems(at = '[data-sample]'): Problem[] {
  const root = document.querySelector(at)!;
  const width = document.documentElement.clientWidth;
  const problems: Problem[] = [];
  const add = (kind: Problem['kind'], el: Element, px: number) => { if (px > 1) problems.push({ kind, what: nameOf(el), px: Math.round(px) }); };

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement!;
    if (!node.textContent!.trim() || el.matches('textarea') || [...ancestors(el, root)].some(hidden)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const { left, right, top, bottom } = range.getBoundingClientRect();
    const m = measure(el, node.textContent!);
    // The range has the height of the font. What counts is the ink.
    const rect = { left, right, top: top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent, bottom: bottom - m.fontBoundingBoxDescent + m.actualBoundingBoxDescent };
    let clipped = false;
    for (const box of ancestors(el, root)) {
      const style = getComputedStyle(box);
      const edge = box.getBoundingClientRect();
      if (/auto|scroll/.test(style.overflowY)) { clipped = true; break; } // the rest can be scrolled to
      if (style.textOverflow === 'ellipsis' && box.scrollWidth > box.clientWidth) { add('…で省く', el, box.scrollWidth - box.clientWidth); clipped = true; }
      if (scrollsSideways(box)) clipped = true; // the same, but only sideways
      // Once something has cut the text to its width, only the height can still be wrong.
      const over = Math.max(...(clipped ? [] : [rect.right - edge.right, edge.left - rect.left]), rect.bottom - edge.bottom, edge.top - rect.top);
      if (style.overflowX !== 'visible') { add('切れる', el, over); clipped = true; if (over > 1) break; }
      // A part with a ground or a line of its own (the box of a field has it on ::before): text must stay inside.
      const frame = getComputedStyle(box, '::before');
      if (style.backgroundColor !== 'rgba(0, 0, 0, 0)' || (frame.content !== 'none' && frame.borderTopStyle === 'solid')) { add('はみ出し（部品）', el, over); break; }
    }
    if (!clipped && ![...ancestors(el, root)].some(scrollsSideways)) add('はみ出し（画面）', el, rect.right - width);
  }
  for (const el of root.querySelectorAll<HTMLInputElement>('input:not([type="checkbox"], [type="radio"], [type="hidden"], [aria-hidden="true"])')) {
    add('切れる', el, inkHeight(el) - el.clientHeight);
    add('…で省く', el, el.scrollWidth - el.clientWidth);
  }
  for (const el of root.querySelectorAll('textarea')) add('切れる', el, Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth));
  for (const el of root.querySelectorAll('button, a, input, textarea, [role="checkbox"], [role="radio"], [role="img"], [role="status"], svg')) {
    if (!hidden(el) && el.getAttribute('aria-hidden') !== 'true' && ![...ancestors(el, root)].some(scrollsSideways)) add('はみ出し（画面）', el, el.getBoundingClientRect().right - width);
  }
  return problems.filter((p, i) => problems.findIndex((q) => q.kind === p.kind && q.what === p.what) === i);
}

function* ancestors(from: Element, root: Element) { for (let el: Element | null = from; el && el !== root; el = el.parentElement) yield el; }

/** Whether the element with the focus (or the one at `at`) can be seen: inside the window, and with nothing on top of it (2.4.11). */
export function focusProblem(at?: string): string | null {
  const el = at ? document.querySelector(at)! : document.activeElement!;
  const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
  const name = nameOf(el);
  if (Math.min(right, innerWidth) - Math.max(left, 0) < Math.min(width, innerWidth) - 1) return `${name}の横が画面の外`;
  if (Math.min(bottom, innerHeight) - Math.max(top, 0) < Math.min(height, innerHeight) - 1) return `${name}の縦が画面の外`;
  const hit = document.elementFromPoint((Math.max(left, 0) + Math.min(right, innerWidth)) / 2, (Math.max(top, 0) + Math.min(bottom, innerHeight)) / 2);
  return hit && (el.contains(hit) || hit.contains(el)) ? null : `${name}の上に別の物がある`;
}
