import type { LucideIcon } from 'lucide-react';
import { X } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Tag.module.css';

export type TagColor =
  | 'neutral' | 'blue' | 'sky' | 'cyan' | 'teal' | 'green' | 'lime'
  | 'amber' | 'orange' | 'red' | 'pink' | 'purple' | 'violet';
export type TagSize = 'sm' | 'md';

export interface TagProps extends Omit<ComponentProps<'span'>, 'children' | 'color'> {
  /** The label. Plain text, because the remove button's accessible name is made from it. */
  children: string;
  /** Tells categories apart; it carries no meaning. Use Badge for a status. */
  color?: TagColor;
  /** Height: sm 24px, md 32px (dimension.size 600 / 800). */
  size?: TagSize;
  /** Lucide icon before the label. 12px (sm) / 16px (md). */
  iconBefore?: LucideIcon;
  /** Makes the label a link, with hovered and focused looks. */
  href?: string;
  /** Shows a × button after the label. Moving focus after the tag is gone is up to the caller. */
  onRemove?: () => void;
  /** Accessible name of the × button. Say what it removes. Default: `Remove <label>`. */
  removeLabel?: string;
}

/**
 * Category label for a work or an article. Not a filter control. Other props go to the outer `<span>`; the link and the
 * × button are siblings inside it, so neither is nested in the other.
 */
export function Tag({
  children,
  color = 'neutral',
  size = 'md',
  iconBefore,
  href,
  onRemove,
  removeLabel = `Remove ${children}`,
  className,
  ...rest
}: TagProps) {
  const glyphSize = size === 'sm' ? 'xs' : 'sm';
  const content = (
    <>
      {iconBefore && <Icon icon={iconBefore} size={glyphSize} className={styles.iconBefore} />}
      <span className={styles.label}>{children}</span>
    </>
  );
  return (
    <span
      className={className ? `${styles.tag} ${className}` : styles.tag}
      data-color={color}
      data-size={size}
      data-removable={onRemove ? true : undefined}
      {...rest}
    >
      {href === undefined ? (
        <span className={styles.content}>{content}</span>
      ) : (
        <a className={`${styles.content} ${styles.link}`} href={href}>{content}</a>
      )}
      {onRemove && (
        <button type="button" className={styles.remove} aria-label={removeLabel} onClick={() => onRemove()}>
          {/* The focus ring is drawn on this span: forced-colors mode does not adjust colors set on an <svg>. */}
          <span className={styles.removeIcon}><Icon icon={X} size={glyphSize} /></span>
        </button>
      )}
    </span>
  );
}
