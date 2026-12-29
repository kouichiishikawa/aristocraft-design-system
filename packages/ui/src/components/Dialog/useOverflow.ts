import { useLayoutEffect, useRef, useState } from 'react';

/** Less than this, about three lines, is too little to read in. */
const LEAST_ROOM = 80;

export interface Overflow {
  /** Something is scrolled out of view above / below. */
  above: boolean;
  below: boolean;
  /** The header and the footer leave no room for the body, so the whole surface has to scroll. */
  cramped: boolean;
}
const FITS: Overflow = { above: false, below: false, cramped: false };

/** Where the body of an overlay has more than it shows. Measured, because no browser but Chromium tells it to CSS. */
export function useOverflow() {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(FITS);

  useLayoutEffect(() => {
    const body = bodyRef.current!;
    const surface = body.parentElement!;
    const [header, footer] = [body.previousElementSibling as HTMLElement, body.nextElementSibling as HTMLElement];
    const measure = () => {
      const others = header.offsetHeight + footer.offsetHeight;
      // The same number whether the body shrinks or not, so it cannot flip back and forth.
      const cramped = surface.clientHeight - others < Math.min(body.scrollHeight, LEAST_ROOM);
      const above = !cramped && body.scrollTop >= 1;
      const below = !cramped && body.scrollHeight - body.clientHeight - body.scrollTop >= 1;
      setOverflow((old) => (old.above === above && old.below === below && old.cramped === cramped ? old : { above, below, cramped }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const element of [surface, header, footer, body, ...body.children]) observer.observe(element);
    body.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      body.removeEventListener('scroll', measure);
    };
  }, []);

  return [bodyRef, overflow] as const;
}
