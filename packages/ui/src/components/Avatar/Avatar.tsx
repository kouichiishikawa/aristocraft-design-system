'use client';

import type { LucideIcon } from 'lucide-react';
import { Briefcase, User } from 'lucide-react';
import type { ComponentProps } from 'react';
import { BadgeCount } from '../Badge/BadgeCount';
import { Icon } from '../Icon/Icon';
import type { TagColor } from '../Tag/Tag';
import styles from './Avatar.module.css';
import { AvatarFace, type AvatarShape, type AvatarSize } from './AvatarFace';
import { AvatarStatus, type AvatarStatusValue } from './AvatarStatus';
import { initialsOf, shorten } from './initials';
import { withCount } from './with-count';

export type { AvatarShape, AvatarSize, AvatarStatusValue };

/** Who or what an avatar shows. AvatarGroup takes a list of these. */
export interface AvatarPerson {
  /** The name. Read out, and shown as initials while there is no image. Empty = an icon, and nothing is read. */
  name: string;
  /** The address of the image. While it loads, and when it fails, the initials or the icon are shown. */
  src?: string;
  /** The background behind the initials and the icon. It carries no meaning. */
  color?: TagColor;
  /** Replaces the initials made from the name. Up to 2 characters, 1 on xs. */
  initials?: string;
  /** Lucide icon to show instead of the initials. Without a name: a person (circle) or a briefcase (rounded). */
  icon?: LucideIcon;
}

type Mark =
  | {
      /** At the lower right. Each status has a shape of its own. */
      status?: AvatarStatusValue;
      /** The status in words, read after the name. Default: Online, Away, Busy, Offline. */
      statusLabel?: string;
      badgeIcon?: never;
      badgeLabel?: never;
    }
  | {
      status?: never;
      statusLabel?: never;
      /** Lucide icon on a blue disc at the lower right, instead of a status. Not shown on xs and sm. */
      badgeIcon?: LucideIcon;
      /** What the icon says, read after the name, e.g. "Verified". Without it the icon is decoration. */
      badgeLabel?: string;
    };

type Count =
  | { count?: undefined; countLabel?: string }
  | {
      /** At the upper right. 0 shows nothing, and more than 99 is "99+". Not shown on xs and sm. */
      count: number;
      /** Read after the name, with the number at {count}: "{count} unread", 「未読{count}件」. */
      countLabel: string;
    };

export type AvatarProps = AvatarPerson & Mark & Count & Omit<ComponentProps<'span'>, 'children' | 'color'> & {
  /** 24 / 32 / 40 / 48 / 64 / 96 px (dimension.size 600 to 2400). */
  size?: AvatarSize;
  /** `circle` for a person, `rounded` for a company, a project or a work. */
  shape?: AvatarShape;
  /** Does not read the name, because the same name is right next to the avatar. Status, icon and count are still read. */
  skipName?: boolean;
};

const STATUS_LABELS: Record<AvatarStatusValue, string> = { online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline' };
const STATUS_PX = { xs: 8, sm: 12, md: 12, lg: 12, xl: 16, xxl: 20 } as const;
/** The glyph on the disc. xs and sm have no room for the disc and for the count. */
const BADGE_GLYPH = { xs: undefined, sm: undefined, md: 'xs', lg: 'xs', xl: 'sm', xxl: 'md' } as const;

/** The initials that fit: the given ones, or the ones of the name. Empty = show the icon. */
export const textOf = ({ name, initials, icon }: AvatarPerson, size: AvatarSize) =>
  icon ? '' : shorten(initials?.trim() || initialsOf(name), size === 'xs' ? 1 : 2);

/** A person, a company or a work as a small image. Not interactive: put it inside a link or a button. */
export function Avatar({
  name, src, color, initials, icon, size = 'md', shape = 'circle', skipName = false,
  status, statusLabel, badgeIcon, badgeLabel, count, countLabel, ...rest
}: AvatarProps) {
  const glyph = BADGE_GLYPH[size];
  const shownCount = glyph && count !== undefined && count > 0 ? count : undefined;
  const shownBadge = glyph && !status ? badgeIcon : undefined;
  const label = [
    skipName ? '' : name.trim(),
    status ? (statusLabel ?? STATUS_LABELS[status]) : '',
    shownBadge ? (badgeLabel ?? '') : '',
    shownCount === undefined ? '' : withCount(countLabel ?? '', shownCount).trim(),
  ].filter(Boolean).join(', ');
  return (
    <AvatarFace
      size={size}
      shape={shape}
      color={color}
      src={src}
      text={textOf({ name, initials, icon }, size)}
      icon={icon ?? (shape === 'circle' ? User : Briefcase)}
      label={label}
      data-corner={status ? 'status' : shownBadge ? 'icon' : undefined}
      data-count={shownCount === undefined ? undefined : shownCount > 9 ? 'wide' : 'one'}
      {...rest}
    >
      {status && <span className={styles.corner}><AvatarStatus className={styles.status} barClassName={styles.bar} status={status} px={STATUS_PX[size]} /></span>}
      {shownBadge && <span className={styles.corner}><span className={styles.badge}><Icon icon={shownBadge} size={glyph} /></span></span>}
      {shownCount !== undefined && <BadgeCount className={styles.count} count={shownCount} label={countLabel ?? ''} />}
    </AvatarFace>
  );
}
