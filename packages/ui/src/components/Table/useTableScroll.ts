import { useLayoutEffect, useState, type RefObject } from 'react';

/**
 * Follows whether the table is larger than its box. `data-wide` = it goes on at the side, `data-more` = and is not at the
 * end yet, for the line and the fade in the CSS. Returns true while it can be moved in any direction.
 */
export function useTableScroll(scroller: RefObject<HTMLElement | null>) {
  const [canScroll, setCanScroll] = useState(false);
  useLayoutEffect(() => {
    const element = scroller.current!, table = element.querySelector('table')!;
    const mark = () => {
      // More than 1: sizes between two pixels are rounded.
      const over = element.scrollWidth - element.clientWidth;
      element.toggleAttribute('data-wide', over > 1);
      element.toggleAttribute('data-more', over - element.scrollLeft > 1);
    };
    const measure = () => {
      mark();
      setCanScroll(element.hasAttribute('data-wide') || element.scrollHeight - element.clientHeight > 1);
      // How much the columns that stay cover: a cell that gets the focus stops beside them (scroll-padding).
      const title = table.querySelector('[data-title]');
      element.style.setProperty('--table-pinned', `${title ? title.getBoundingClientRect().right - element.getBoundingClientRect().left : 0}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(table);
    element.addEventListener('scroll', mark, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', mark);
    };
  }, [scroller]);
  return canScroll;
}
