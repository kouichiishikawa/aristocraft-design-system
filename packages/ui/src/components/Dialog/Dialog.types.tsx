import { Drawer } from '../Drawer/Drawer';
import { Dialog } from './Dialog';
import { DialogClose } from './DialogClose';

/** Checked by tsc, never rendered: each of these must be a type error. */
export const typeErrors = () => [
  // @ts-expect-error the name is always needed, also when it is not shown
  <Dialog hideTitle>x</Dialog>,
  // @ts-expect-error the same for a Drawer
  <Drawer hideTitle>x</Drawer>,
  // @ts-expect-error a confirmation has no close button, so without buttons a finger could not leave it
  <Dialog variant="confirmation" title="x">x</Dialog>,
  // @ts-expect-error a confirmation has one width
  <Dialog variant="confirmation" title="x" size="lg" actions={<button type="button">x</button>}>x</Dialog>,
  // @ts-expect-error an element is required, because a text cannot be pressed
  <DialogClose>x</DialogClose>,
];
