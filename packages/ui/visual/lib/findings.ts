// Runs inside the page (so it uses nothing from outside): signs of a broken layout, for a person to look at.
import type { Finding } from './types.ts';

export function findings(): Finding[] {
  const found: Finding[] = [];
  const width = document.documentElement.clientWidth;
  const root = document.body;
  const name = (el: Element) => `<${el.tagName.toLowerCase()}> ${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}`;
  const shown = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const parents = (el: Element) => { const list: Element[] = []; for (let at = el.parentElement; at && at !== root; at = at.parentElement) list.push(at); return list; };
  /** Text only for screen readers: a box of 1px. */
  const spoken = (el: Element) => [el, ...parents(el)].some((at) => { const box = at.getBoundingClientRect(); return getComputedStyle(at).position === 'absolute' && box.width <= 1 && box.height <= 1; });

  const own = Math.max(document.documentElement.scrollWidth, root.scrollWidth);
  if (own > width) found.push({ kind: 'wide', what: `ページの幅 ${own} > ${width}` });

  // Every line of text, with the box that is left after the clipping of its parents.
  const lines: { el: Element; layer: Element; box: DOMRect; left: number; right: number; top: number; bottom: number }[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement!;
    if (!node.textContent!.trim() || /^(script|style|noscript)$/i.test(el.tagName) || !shown(el) || spoken(el)) continue;
    const above = [el, ...parents(el)];
    const layer = above.find((at) => ['fixed', 'absolute', 'sticky'].includes(getComputedStyle(at).position)) ?? root;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const box of range.getClientRects()) {
      let { left, right, top, bottom } = box;
      let scrolls = false;
      for (const at of above) {
        const style = getComputedStyle(at);
        if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
        const clip = at.getBoundingClientRect();
        scrolls ||= /auto|scroll/.test(style.overflowX + style.overflowY);
        left = Math.max(left, clip.left); right = Math.min(right, clip.right); top = Math.max(top, clip.top); bottom = Math.min(bottom, clip.bottom);
      }
      const cut = left - box.left > 1 || box.right - right > 1 || top - box.top > box.height / 4 || box.bottom - bottom > box.height / 4;
      if (cut && !scrolls) found.push({ kind: 'cut', what: name(el) });
      if (right - left < 1 || bottom - top < 1) continue;
      if (left < -1 || right > width + 1) found.push({ kind: 'outside', what: name(el) });
      lines.push({ el, layer, box, left, right, top, bottom });
    }
  }

  // Lines of two elements over each other. Only within one layer: a list or a dialog lies over the page on purpose.
  lines.forEach((a, i) => {
    for (const b of lines.slice(i + 1)) {
      if (a.el === b.el || a.layer !== b.layer) continue;
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 2 && y > Math.min(a.box.height, b.box.height) / 3) found.push({ kind: 'overlap', what: `${name(a.el)} ／ ${name(b.el)}` });
    }
  });

  // Boxes without text: pictures, icons, fields, buttons.
  for (const el of root.querySelectorAll('img, svg, input, textarea, button, [role]')) {
    if (!shown(el) || spoken(el) || parents(el).some((at) => /auto|scroll|hidden|clip/.test(getComputedStyle(at).overflowX))) continue;
    const box = el.getBoundingClientRect();
    if (box.width > 0 && (box.left < -1 || box.right > width + 1)) found.push({ kind: 'outside', what: name(el) });
  }

  if (!lines.length && ![...root.querySelectorAll('img, svg, input, button, [role], hr')].some(shown)) found.push({ kind: 'empty', what: '文字も部品も見えない' });
  return [...new Map(found.map((one) => [`${one.kind} ${one.what}`, one])).values()];
}
