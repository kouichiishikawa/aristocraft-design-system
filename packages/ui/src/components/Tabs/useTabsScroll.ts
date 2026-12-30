import { useLayoutEffect, useRef, type RefObject } from 'react';

/** Says on which sides the row goes on (`data-more-left`, `data-more-right`), for the fades in the CSS. */
function markEdges(scroller: HTMLElement) {
  const box = scroller.getBoundingClientRect();
  const row = scroller.firstElementChild!.getBoundingClientRect();
  // More than 1: positions between two pixels are rounded. The boxes and not scrollLeft, which counts down in RTL.
  scroller.toggleAttribute('data-more-left', box.left - row.left > 1);
  scroller.toggleAttribute('data-more-right', row.right - box.right > 1);
}

/** Moves the row, and never the page, until the chosen tab is clear of the fades. */
function reveal(scroller: HTMLElement, behavior: ScrollBehavior) {
  const tab = scroller.querySelector('[data-active]');
  if (!tab) return;
  const fade = parseFloat(getComputedStyle(scroller).scrollPaddingLeft);
  const box = scroller.getBoundingClientRect();
  const { left, right } = tab.getBoundingClientRect();
  const over = { left: left - (box.left + fade), right: right - (box.right - fade) };
  if (over.left < 0) scroller.scrollBy({ left: over.left, behavior });
  else if (over.right > 0) scroller.scrollBy({ left: Math.min(over.right, over.left), behavior });
}

/** For a row of tabs that does not fit: shows where it goes on, and keeps the chosen tab in sight. */
export function useTabsScroll(scroller: RefObject<HTMLElement | null>, value: string | undefined) {
  const shown = useRef<string | undefined>(undefined);
  useLayoutEffect(() => {
    // `auto` is the scroll-behavior of the CSS: smooth, or at once with reduced motion.
    reveal(scroller.current!, shown.current === undefined ? 'instant' : 'auto');
    shown.current = value;
  }, [scroller, value]);

  useLayoutEffect(() => {
    const element = scroller.current!;
    const mark = () => markEdges(element);
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      // Only when the room changed. A label or a number that changed must not take the reader back to the chosen tab.
      if (element.clientWidth !== width) reveal(element, 'instant');
      width = element.clientWidth;
      mark();
    });
    observer.observe(element);
    observer.observe(element.firstElementChild!);
    element.addEventListener('scroll', mark, { passive: true });
    mark();
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', mark);
    };
  }, [scroller]);
}
