// What a file in samples/ describes. One file per component is all that a new component needs (README.md).
import type { ReactNode } from 'react';

type Paint = 'color' | 'backgroundColor' | 'borderTopColor' | 'outlineColor' | 'fill';
/** `at` is a CSS selector inside the sample. With `own`, inside what has opened. */
interface Where { at: string; prop: Paint; pseudo?: string }
/** `behind`: the grounds of the element and of everything around it, on top of each other. `outside`: without its own.
    `page`: the surface of the sample, for what lies over it but is drawn at the end of the page. */
type Ground = { behind: string } | { outside: string } | { page: true } | { paint: Where };

/**
 * `text` 4.5, or 3 when the text is large (1.4.3). `graphic` 3 (1.4.11).
 * `exempt`: measured, but WCAG does not ask for a ratio (disabled). `reference`: measured, but nobody needs it to use the
 * component (a line around a button with a label). Both need `why`.
 */
export type Rule = 'text' | 'graphic' | 'exempt' | 'reference';

export interface Target {
  id: string; fg: Where; bg: Ground; rule: Rule; why?: string;
  /** A ground that lies below the element without being around it, such as the face of the chosen tab. It may be translucent. */
  surface?: string;
}

export type Act =
  | { do: 'hover' | 'press' | 'focus'; at: string }
  /** Focuses `at` and presses the keys. For what only shows after them, such as an open list. */
  | { do: 'keys'; at: string; keys: string[] };

export interface Sample {
  /** Variant, color or value. */
  look: string;
  /** The name of the column in docs/components/README.md 2.2, plus the ones that a document adds. */
  state: string;
  node: ReactNode;
  act?: Act;
  /** What opens has a surface of its own, so the one below it does not matter: measured once per theme. */
  own?: Own;
  /** `:visited`: getComputedStyle hides it, so the color is read from the pixels. */
  visited?: true;
  targets: Target[];
}

/** What opens at the end of the page, outside of the sample. */
export type Own = 'list' | 'menu' | 'tooltip' | 'dialog' | 'toast';
export const OWN: Record<Own, string> = {
  list: '[data-open]:has(> [role="listbox"])',
  menu: '[data-open][role="menu"]:not([data-nested])', // the first level
  tooltip: '[data-open]:has(> [data-open][aria-hidden="true"])',
  dialog: '[data-open]:is([role="dialog"], [role="alertdialog"])',
  toast: '[data-toast]:not([data-ending-style])',
};

/** What takes the focus in an open list or menu. */
export const ITEMS: Record<'list' | 'menu', string> = { list: '[role="option"]', menu: '[role^="menuitem"]' };

export interface Step {
  keys?: string[];
  type?: string;
  /** All of these have to be true after the keys. */
  focus?: string;
  log?: string;
  shown?: string;
  gone?: string;
  /** [selector, attribute, value]; `value` reads the property. */
  has?: [string, string, string];
}
export interface KeyTest {
  id: string;
  node: (log: (text: string) => void) => ReactNode;
  /** The focus starts on a button before the sample. Afterwards, Tab has to reach a button after it. */
  steps: Step[];
  /** Tab presses needed to leave after the last step. Default 1. */
  leave?: number;
  /** The element inside the sample that has the ring as its `outline`, when it is not the focused one: a card around its link. */
  ring?: string;
}

export interface Entry {
  /** The name in packages/ui/src/index.ts. */
  component: string;
  samples: Sample[];
  /** A text says why there is nothing to operate. */
  keyboard: KeyTest[] | string;
  /** Every size. `opens`: the controls that open something, which is then checked too. */
  layout: { normal: ReactNode; long: ReactNode; opens?: { at: string; what: Own } };
}

export const text = (id: string, at: string, more: Partial<Target> = {}): Target =>
  ({ id, fg: { at, prop: 'color' }, bg: { behind: at }, rule: 'text', ...more });
export const icon = (id: string, at: string, more: Partial<Target> = {}): Target => ({ ...text(id, at), rule: 'graphic', ...more });
export const line = (id: string, at: string, pseudo?: string, more: Partial<Target> = {}): Target =>
  ({ id, fg: { at, prop: 'borderTopColor', pseudo }, bg: { outside: at }, rule: 'graphic', ...more });
export const ground = (id: string, at: string, more: Partial<Target> = {}): Target =>
  ({ id, fg: { at, prop: 'backgroundColor' }, bg: { outside: at }, rule: 'graphic', ...more });
/** The Focus Ring. It stands on what is outside of the element, on both of its sides. */
export const ring = (at: string): Target => ({ id: 'フォーカスの輪', fg: { at, prop: 'outlineColor' }, bg: { outside: at }, rule: 'graphic' });

export const DISABLED: Partial<Target> = { rule: 'exempt', why: '無効の部品は1.4.3と1.4.11の対象外' };
