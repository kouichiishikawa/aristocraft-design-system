import { useEffect, useState, type RefObject } from 'react';

type Control = HTMLInputElement | HTMLTextAreaElement;

/**
 * The text in the control, for the count and the clear button. The control itself stays controlled or uncontrolled as
 * the caller made it. An uncontrolled one also changes without an event: when the form is reset, and when the browser
 * restores what was typed before React started.
 */
export function useFieldText(control: RefObject<Control | null>, value: string | undefined, defaultValue: string | undefined) {
  const [typed, setTyped] = useState(defaultValue ?? '');
  useEffect(() => {
    const { ownerDocument } = control.current!;
    setTyped(control.current!.value);
    const onReset = (event: Event) => {
      // Fires before the values change, so this reads the value they change to. A canceled reset changes nothing.
      if (!event.defaultPrevented && event.target === control.current?.form) setTyped(control.current!.defaultValue);
    };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [control]);
  return [value ?? typed, setTyped] as const;
}

/** Empties the control as if the user had done it: onChange fires, controlled or not. */
export function clearControl(control: HTMLInputElement) {
  // React keeps its own copy of `value` on the element, so only the prototype's setter makes it see a change.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(control, '');
  control.dispatchEvent(new Event('input', { bubbles: true }));
}
