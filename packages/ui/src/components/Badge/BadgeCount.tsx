import type { ComponentProps } from 'react';
import styles from './BadgeCount.module.css';

export interface BadgeCountProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Shown as is up to 99, then as "99+". Leave the component out when there is nothing to count. */
  count: number;
  /** What is counted, e.g. "Unread messages". Read out before the exact number; not shown. */
  label: string;
}

const MAX = 99;

/** Number on a red pill, e.g. unread messages. Not interactive. */
export function BadgeCount({ count, label, className, ...rest }: BadgeCountProps) {
  return (
    <span className={className ? `${styles.count} ${className}` : styles.count} {...rest}>
      <span className={styles.visuallyHidden}>{`${label} ${count}`}</span>
      <span aria-hidden="true">{count > MAX ? `${MAX}+` : count}</span>
    </span>
  );
}
