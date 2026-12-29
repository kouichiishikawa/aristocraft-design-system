import { useCallback } from 'react';

/**
 * A ref for the viewport of an overlay. Keeps it above the software keyboard, which covers a part of the page in Safari
 * (and in Chrome since 108) without making it smaller: otherwise the buttons at the bottom would lie behind the keyboard.
 */
export function useVisibleArea() {
  return useCallback((viewport: HTMLElement | null) => {
    const visible = window.visualViewport;
    if (!viewport || !visible) return;
    const update = () => {
      // Zoomed in with two fingers, the visible part is small for another reason: the overlay stays where it is.
      const isZoomed = visible.scale > 1.01;
      const top = isZoomed ? 0 : visible.offsetTop;
      const bottom = isZoomed ? 0 : Math.max(0, document.documentElement.clientHeight - visible.offsetTop - visible.height);
      viewport.style.setProperty('--visible-top', `${top}px`);
      viewport.style.setProperty('--visible-bottom', `${bottom}px`);
    };
    update();
    visible.addEventListener('resize', update);
    visible.addEventListener('scroll', update);
    return () => {
      visible.removeEventListener('resize', update);
      visible.removeEventListener('scroll', update);
    };
  }, []);
}
