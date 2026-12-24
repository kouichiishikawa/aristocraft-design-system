import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Badge.module.css';

export type BadgeStatus = 'neutral' | 'success' | 'warning' | 'error' | 'info';
export type BadgeEmphasis = 'subtle' | 'bold';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends ComponentProps<'span'> {
  /** The status in words, e.g. "Published". Required: color alone does not carry the meaning. */
  children: ReactNode;
  status?: BadgeStatus;
  /** `subtle` = light fill, `bold` = strong fill. */
  emphasis?: BadgeEmphasis;
  /** Height: sm 20px, md 24px (dimension.size 500 / 600). */
  size?: BadgeSize;
  /** Lucide icon before the label, 12px. */
  iconBefore?: LucideIcon;
}

/** Status label (published, failed, …). Not interactive. Use Tag for categories and BadgeCount for numbers. */
export function Badge({
  children,
  status = 'neutral',
  emphasis = 'subtle',
  size = 'md',
  iconBefore,
  className,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={className ? `${styles.badge} ${className}` : styles.badge}
      data-status={status}
      data-emphasis={emphasis}
      data-size={size}
      {...rest}
    >
      {iconBefore && <Icon icon={iconBefore} size="xs" />}
      {children}
    </span>
  );
}
