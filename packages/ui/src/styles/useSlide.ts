import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * For SegmentedControl and Tabs: slides the surface from the option that was chosen to the one that is now. Every option
 * has its own surface (`data-surface`) and only the chosen one shows it, so at rest nothing is measured: it is right before JavaScript runs, and follows every change
 * of width. The time and the easing are the `transition` of the surface in the CSS.
 */
export function useSlide(root: RefObject<HTMLElement | null>, value: string | undefined) {
  const last = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const from = last.current;
    const to = root.current!.querySelector<HTMLElement>(':is([data-checked], [data-active]) > [data-surface]');
    last.current = to;
    if (!from?.isConnected || !to || from === to) return;
    const start = from.getBoundingClientRect(); // where it is seen now, also in the middle of a slide
    for (const animation of from.getAnimations()) animation.cancel();
    const end = to.getBoundingClientRect();
    const { transitionDuration, transitionTimingFunction: easing } = getComputedStyle(to);
    const duration = parseFloat(transitionDuration) * 1000;
    if (!duration) return; // reduced motion
    // The edges and not a scale, which would bend the corners.
    to.animate([{ left: `${start.left - end.left}px`, right: `${end.right - start.right}px` }, { left: 0, right: 0 }], { duration, easing });
  }, [root, value]);
}
