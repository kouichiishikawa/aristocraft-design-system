/* Motion while the stories run as tests. `.storybook/preview.ts` calls `endMotion` before every story, so a `play` that
   changes a state reads the final value, however slow the machine is. Storybook itself (dev and published) never does. */

let style: HTMLStyleElement | undefined;

/** Ends every transition and finite animation at once. A transition only starts when its duration plus its delay is
    above 0 (CSS Transitions, "Starting of transitions"). The delay is what changes, so `transitionDuration` still reads
    the component's own value. The Spinner's endless animation goes on, with all its dots in step. */
export function endMotion() {
  if (!style) {
    style = document.createElement('style');
    const all = ['', '::before', '::after', '::backdrop', '::placeholder'].map((pseudo) => `*${pseudo}`).join();
    style.textContent = `${all} { transition-delay: -9999s !important; animation-delay: -9999s !important; }`;
  }
  document.head.append(style);
}

/** For a `play` that checks the motion itself: the component's own motion, until the next story starts. */
export function realMotion() {
  style?.remove();
}
