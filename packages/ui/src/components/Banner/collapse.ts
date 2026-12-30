/** An element with `display: contents` has no box of its own. The A2UI renderer puts such ones around every component. */
const isContents = (element: Element) => getComputedStyle(element).display === 'contents';

function boxOf(element: Element): DOMRect | undefined {
  if (!isContents(element)) return element.getClientRects()[0];
  for (const child of element.children) {
    const box = boxOf(child);
    if (box) return box;
  }
  return undefined;
}

/** Where the content after `element` starts: the next box in the same parent, or the lower edge of the parent. Counted from the top of the parent, so a scroll does not matter. */
function below(element: HTMLElement) {
  let node: Element = element;
  for (;;) {
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
      const box = boxOf(next);
      if (box) return box.top - topOf(element);
    }
    node = node.parentElement!;
    if (!isContents(node)) return node.getBoundingClientRect().bottom - topOf(element);
  }
}
function topOf(element: HTMLElement) {
  let parent = element.parentElement!;
  while (isContents(parent)) parent = parent.parentElement!;
  return parent.getBoundingClientRect().top;
}

/**
 * Shrinks `element` to nothing, together with the gap that goes away with it, so that the content below does not jump when
 * it is taken out. The time and the easing are the `transition` of `[data-closing]` in the CSS; with none (reduced motion) it
 * is over at once. False when it was closing already, or was taken out before the end.
 */
export async function collapse(element: HTMLElement): Promise<boolean> {
  if (element.dataset.closing !== undefined) return false;
  const { style } = element;
  const { height } = element.getBoundingClientRect();
  style.position = 'absolute'; // out of the flow without losing the focus
  const without = below(element);
  style.position = '';
  // The shrunken box still has the gap and the margins around it, and margins may overlap. So look, and take back what is left.
  Object.assign(style, { overflow: 'hidden', height: '0px', marginBlockEnd: '0px' });
  const left = below(element) - without;
  Object.assign(style, { height: `${height}px`, marginBlockEnd: '' });
  element.getBoundingClientRect(); // the start of the transition
  element.dataset.closing = '';
  Object.assign(style, { height: '0px', marginBlockEnd: `${-left}px` });
  try {
    await Promise.all(element.getAnimations().map((animation) => animation.finished));
  } catch {
    return false; // cancelled: it is no longer in the page
  }
  return element.isConnected;
}
