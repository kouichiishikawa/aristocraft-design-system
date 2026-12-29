'use client';

import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ReactElement } from 'react';

export interface DialogCloseProps {
  /** One Button. What it does by itself in `onClick` runs first. */
  children: ReactElement;
}

/** Around a button in a Dialog or a Drawer: a press also closes it. */
export function DialogClose({ children }: DialogCloseProps) {
  return <BaseDialog.Close render={children} />;
}
