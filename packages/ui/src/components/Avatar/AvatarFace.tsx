'use client';

import { Avatar as Base } from '@base-ui/react/avatar';
import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { Icon, type IconSize } from '../Icon/Icon';
import type { TagColor } from '../Tag/Tag';
import styles from './Avatar.module.css';

export type AvatarSize = IconSize;
export type AvatarShape = 'circle' | 'rounded';

interface AvatarFaceProps extends Omit<ComponentProps<'span'>, 'color'> {
  size: AvatarSize;
  shape?: AvatarShape;
  color?: TagColor;
  src?: string;
  /** Shown until the image is there, and when there is none. */
  text?: string;
  /** Shown instead of an empty text. */
  icon: LucideIcon;
  /** Read out for the whole avatar. Empty = screen readers skip it. */
  label: string;
  /** Second or later in a group: cuts the edge of the one before out of this one. */
  stacked?: boolean;
  /** The marks on the edge, outside the cut. */
  children?: ReactNode;
}

/** The part that Avatar and AvatarGroup share. Not exported from the package. */
export function AvatarFace({ size, shape = 'circle', color = 'neutral', src, text, icon, label, stacked, className, children, ...rest }: AvatarFaceProps) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <Base.Root
      className={className ? `${styles.avatar} ${className}` : styles.avatar}
      data-size={size}
      data-shape={shape}
      data-color={color}
      data-stacked={stacked || undefined}
      {...a11y}
      {...rest}
    >
      <span className={styles.cut}>
        <span className={`${styles.face} ${styles[shape]}`}>
          <Base.Fallback className={styles.fallback}>{text || <Icon icon={icon} size={size} />}</Base.Fallback>
          {/* keepMounted: the image is in the HTML from the server and is requested once. alt is empty because the name is on the root. */}
          {src && <Base.Image keepMounted className={styles.image} src={src} alt="" />}
        </span>
      </span>
      {children}
    </Base.Root>
  );
}
