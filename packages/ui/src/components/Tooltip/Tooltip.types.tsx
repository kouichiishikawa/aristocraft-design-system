import { Tooltip } from './Tooltip';

/** Checked by tsc, never rendered: each of these must be a type error. */
export const typeErrors = () => [
  // @ts-expect-error only text: no links or buttons in it
  <Tooltip content={<a href="#x">x</a>}><button type="button">x</button></Tooltip>,
  // @ts-expect-error an element is required, because a text cannot take the focus
  <Tooltip content="x">x</Tooltip>,
];
