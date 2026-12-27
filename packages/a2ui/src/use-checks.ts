import { useState } from 'react';

/**
 * The error of a field or a choice: the one of the app, or else the first failing check. Checks fail from the start on an
 * empty required field, so they stay quiet until the user has left it. That is also why none of them gets
 * accessibilityRef: the renderer would set aria-invalid on it while any check fails, before there is an error to read.
 * Their label is required and names the control already.
 */
export function useChecks({ error, validationErrors }: { error?: string; validationErrors?: string[] }) {
  const [left, setLeft] = useState(false);
  return { leave: () => setLeft(true), error: error || (left ? validationErrors?.[0] : undefined) };
}
