'use client';

import { User } from 'lucide-react';
import type { ComponentProps } from 'react';
import { textOf, type AvatarPerson, type AvatarSize } from './Avatar';
import { AvatarFace } from './AvatarFace';
import styles from './AvatarGroup.module.css';
import { withCount } from './with-count';

export type AvatarGroupSize = Extract<AvatarSize, 'xs' | 'sm' | 'md' | 'lg'>;

export interface AvatarGroupProps extends Omit<ComponentProps<'ul'>, 'children'> {
  /** What these people have in common, e.g. "Participants". Read out before the names; not shown. */
  label: string;
  /** In order: the first is on the left, in front. */
  people: readonly AvatarPerson[];
  /** How many to show before the rest becomes "+3". */
  max?: number;
  /** 24 / 32 / 40 / 48 px. They overlap by 4 / 4 / 6 / 8 px. */
  size?: AvatarGroupSize;
  /** Read for the rest, with the number at {count}: 「ほか{count}人」. */
  moreLabel?: string;
}

const MOST = 99;

/** Several people, overlapping. Always circles, without marks, and not interactive. Nothing is drawn for an empty list. */
export function AvatarGroup({ label, people, max = 4, size = 'md', moreLabel = '{count} more', className, ...rest }: AvatarGroupProps) {
  if (people.length === 0) return null;
  const shown = people.slice(0, max);
  const more = people.length - shown.length;
  return (
    // role: Safari drops the list from a <ul> without bullets.
    <ul role="list" aria-label={label} className={className ? `${styles.group} ${className}` : styles.group} data-size={size} {...rest}>
      {shown.map((person, index) => (
        <li key={index} className={styles.item}>
          <AvatarFace size={size} color={person.color} src={person.src} text={textOf(person, size)} icon={person.icon ?? User} label={person.name.trim()} stacked={index > 0} />
        </li>
      ))}
      {more > 0 && (
        <li className={styles.item}>
          <AvatarFace size={size} text={`+${Math.min(more, MOST)}`} icon={User} label={withCount(moreLabel, more)} stacked={shown.length > 0} />
        </li>
      )}
    </ul>
  );
}
