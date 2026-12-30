import { useLayoutEffect, useRef, type RefObject } from 'react';

/** Says on which sides the row goes on (`data-more-left`, `data-more-right`), for the fades in the CSS. */
function markEdges(scroller: HTMLElement) {
  const box = scroller.getBoundingClientRect();
  const row = scroller.firstElementChild!.getBoundingClientRect();
  // More than 1: positions between two pixels are rounded. The boxes and not scrollLeft, which counts down in RTL.
  scroller.toggleAttribute('data-more-left', box.left - row.left > 1);
  scroller.toggleAttribute('data-more-right', row.right - box.right > 1);
}

/** Where the row has to be so that the tab is clear of the fades. */
function placeFor(scroller: HTMLElement, tab: Element) {
  const fade = parseFloat(getComputedStyle(scroller).scrollPaddingLeft);
  const box = scroller.getBoundingClientRect();
  const { left, right } = tab.getBoundingClientRect();
  const over = { left: left - (box.left + fade), right: right - (box.right - fade) };
  return scroller.scrollLeft + (over.left < 0 ? over.left : over.right > 0 ? Math.min(over.right, over.left) : 0);
}

/**
 * For a row of tabs that does not fit: shows where it goes on, and keeps the chosen tab and the one with the focus in
 * sight. It moves the row, and never the page. The frames are set one by one: the smooth scrolling of WebKit sometimes
 * does not start, and the tab then stays out of sight (seen with WebKit 26 of Playwright, 2026-12-30).
 */
export function useTabsScroll(scroller: RefObject<HTMLElement | null>, value: string | undefined) {
  const slide = useRef<(tab: Element | null) => void>(null);

  useLayoutEffect(() => {
    const element = scroller.current!;
    const chosen = () => element.querySelector('[data-active]');
    const jump = (tab: Element | null) => { if (tab) element.scrollLeft = placeFor(element, tab); };
    let run: Animation | undefined;
    let seen = 0; // where the row was painted last. The browser has already jumped to a tab that got the focus

    slide.current = (tab) => {
      run?.cancel();
      const from = seen;
      jump(tab);
      const to = element.scrollLeft; // within the row
      if (!tab || from === to) return;
      // As long as the face slides, which is not at all with reduced motion.
      const { transitionDuration, transitionTimingFunction: easing } = getComputedStyle(tab.querySelector('[data-surface]')!);
      const duration = parseFloat(transitionDuration) * 1000;
      if (!duration) return;
      const mine = (run = element.animate([], { duration, easing }));
      let put = 0; // apart from `seen`, which also follows the reader
      const place = (left: number) => { element.scrollLeft = left; put = seen = element.scrollLeft; };
      const step = () => {
        // Another slide has started, or the reader moves the row.
        if (run !== mine || mine.playState === 'idle' || Math.abs(element.scrollLeft - put) > 1) return;
        const progress = mine.effect!.getComputedTiming().progress;
        place(progress == null ? to : from + (to - from) * progress);
        if (progress != null) requestAnimationFrame(step);
      };
      place(from);
      requestAnimationFrame(step);
    };

    const mark = () => {
      seen = element.scrollLeft;
      markEdges(element);
    };
    // Not for the pointer: with `manual`, a tab that moves away while it is pressed would miss the click.
    const follow = ({ target }: FocusEvent) => { if ((target as Element).matches('[role="tab"]:focus-visible')) slide.current!(target as Element); };
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      // Only when the room changed. A label or a number that changed must not take the reader back to the chosen tab.
      if (element.clientWidth !== width) jump(chosen());
      width = element.clientWidth;
      mark();
    });
    observer.observe(element);
    observer.observe(element.firstElementChild!);
    element.addEventListener('scroll', mark, { passive: true });
    element.addEventListener('focusin', follow);
    jump(chosen());
    mark();
    return () => {
      run?.cancel();
      observer.disconnect();
      element.removeEventListener('scroll', mark);
      element.removeEventListener('focusin', follow);
    };
  }, [scroller]);

  // After the one above, so at first the row is already in its place.
  useLayoutEffect(() => slide.current!(scroller.current!.querySelector('[data-active]')), [scroller, value]);
}
