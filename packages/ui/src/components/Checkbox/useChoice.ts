import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/**
 * The value of a Checkbox or a group. It is kept here even when the caller does not control it: Base UI does not follow
 * a form reset, so the screen would keep the old choice while the form sends the first one.
 * `reset` is what a reset leads to: the first value, or the present one when the caller controls it.
 */
export function useChoiceValue<T>(root: RefObject<HTMLElement | null>, value: T | undefined, defaultValue: T) {
  const [own, setOwn] = useState(defaultValue);
  const [first] = useState(defaultValue);
  useEffect(() => {
    const { ownerDocument } = root.current!;
    const onReset = (event: Event) => {
      // A canceled reset changes nothing.
      if (!event.defaultPrevented && event.target === root.current?.querySelector('input')?.form) setOwn(first);
    };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [root, first]);
  return value === undefined ? { current: own, reset: first, setOwn } : { current: value, reset: value, setOwn };
}

/**
 * For the hidden `<input>` of an option: tells the browser what a form reset leads to. React writes that only once, when
 * the option appears, and that is wrong for a controlled one and for one that appears later.
 */
export function useResetTo(checked: boolean, reset: boolean) {
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    // `checked` first: until it is set by hand, a change of `defaultChecked` would change the choice too.
    input.current!.checked = checked;
    input.current!.defaultChecked = reset;
  }, [checked, reset]);
  return input;
}
