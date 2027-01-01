import { useCallback, useLayoutEffect, useRef, useState } from 'react';

/**
 * Whether the user has left the field with this value in it. A value that the app gave stops the form from the start,
 * but its error is only shown then. Another value is a new start. Not exported from the package.
 */
export function useLeft(value: string) {
  const [left, setLeft] = useState<string | null>(null);
  const latest = useRef(value); // `leave` may be called from a timer, which still knows the value before
  useLayoutEffect(() => { latest.current = value; }, [value]);
  const leave = useCallback(() => setLeft(latest.current), []);
  const forget = useCallback(() => setLeft(null), []);
  return { hasLeft: left === value, leave, forget };
}
