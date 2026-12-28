import type { ComponentProps } from 'react';
import styles from './Divider.module.css';

export type DividerOrientation = 'horizontal' | 'vertical';

export interface DividerProps extends Omit<ComponentProps<'div'>, 'children' | 'role' | 'aria-orientation'> {
  /** `horizontal` = between things above and below, `vertical` = between things side by side. */
  orientation?: DividerOrientation;
  /** Only where the subject changes and no heading says so: screen readers then announce it. Decoration otherwise. */
  role?: 'separator';
}

/**
 * A line between things. It has no space of its own: the gap of the layout around it gives that.
 * Base UI's Separator is always announced, so this draws its own `<div>`. It needs no JavaScript.
 */
export function Divider({ orientation = 'horizontal', role, className, ...rest }: DividerProps) {
  return (
    <div
      {...rest}
      {...(role ? { role, 'aria-orientation': orientation } : { 'aria-hidden': true })}
      className={className ? `${styles.divider} ${className}` : styles.divider}
      data-orientation={orientation}
    />
  );
}
