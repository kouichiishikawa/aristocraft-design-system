import type { ReactNode } from 'react';
import styles from './Stack.module.css';

/** Every non-negative dimension.space step in @aristocraft/tokens (100 = 4px). */
export const STACK_GAPS = [
  '0', '050', '100', '150', '200', '300', '400', '500', '600', '800', '1000', '1200', '1600', '2000', '2400',
  '3200', '4000', '4800', '6400',
] as const;
export const STACK_DIRECTIONS = ['column', 'row'] as const;

export interface StackProps {
  children?: ReactNode;
  direction?: (typeof STACK_DIRECTIONS)[number];
  gap?: (typeof STACK_GAPS)[number];
}

/** Catalog-only: lays out the children of a message in a column or a wrapping row. */
export function Stack({ children, direction = 'column', gap = '400' }: StackProps) {
  return <div className={styles.stack} data-direction={direction} data-gap={gap}>{children}</div>;
}
