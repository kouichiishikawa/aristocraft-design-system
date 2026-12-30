import { useState, type PointerEvent } from 'react';

/** Pressing a button with Enter, Space or a screen reader makes a click without a count. */
const isFromKeyboard = (event: Event) => event.type.startsWith('key') || (event.type === 'click' && (event as MouseEvent).detail === 0);

/**
 * For list.module.css: whether the keyboard moved the highlight last. Browsers keep `:focus-visible` when the mouse
 * takes over, because Base UI moves the focus by script (Chromium and WebKit, 2026-12-30).
 * `onOpen` takes the event that opened the list. `props` go to the element with `.surface`.
 */
export function useListKeyboard() {
  const [isKeyboard, setKeyboard] = useState(false);
  return {
    onOpen: (event: Event) => setKeyboard(isFromKeyboard(event)),
    props: {
      'data-keyboard': isKeyboard ? '' : undefined,
      onKeyDown: () => setKeyboard(true),
      onPointerDown: () => setKeyboard(false),
      // WebKit also sends a move when the list scrolls under a mouse that rests.
      onPointerMove: (event: PointerEvent) => { if (event.movementX || event.movementY) setKeyboard(false); },
    },
  };
}
