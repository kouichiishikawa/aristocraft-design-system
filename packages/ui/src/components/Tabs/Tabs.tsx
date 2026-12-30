'use client';

import { DirectionProvider, type TextDirection } from '@base-ui/react/direction-provider';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { LucideIcon } from 'lucide-react';
import { useRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import { useSlide } from '../../styles/useSlide';
import { Badge } from '../Badge/Badge';
import { Icon } from '../Icon/Icon';
import { useTabsScroll } from './useTabsScroll';
import styles from './Tabs.module.css';

export type TabsSize = 'sm' | 'md' | 'lg';
export type TabsActivation = 'auto' | 'manual';

export type TabItem = {
  value: string;
  /** A noun of one word or two. */
  label: string;
  /** Shown below the tabs while this one is chosen. */
  content: ReactNode;
  /** An icon from `lucide-react` before the label. Give it to all tabs or to none. */
  icon?: LucideIcon;
  /** Shown, but it cannot be chosen. The arrow keys still stop on it, so that a screen reader finds it. */
  disabled?: boolean;
} & (
  | { count?: never; countLabel?: never }
  | {
      /** A number after the label. */
      count: number;
      /** The number with what it counts, e.g. `12件` or `3 unread`. Not shown: it is read after the label. */
      countLabel: string;
    }
);

export interface TabsProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onChange'> {
  /** What the tabs are about, e.g. the title above them. Not shown: screen readers read it before the tab. */
  label: string;
  /** Up to about six. */
  items: readonly TabItem[];
  /** The `value` of the chosen tab. Always one of `items`. */
  value?: string;
  /** Without `value`: what is chosen at first. Left out, it is the first tab that can be chosen. */
  defaultValue?: string;
  /** Not called when the chosen tab is pressed again. */
  onValueChange?: (value: string) => void;
  /** Height: sm 32px, md 40px, lg 48px, the same as Button. */
  size?: TabsSize;
  /** As wide as the parent, with tabs of equal width. */
  fullWidth?: boolean;
  /** `auto` = the arrow keys show the content at once. `manual` = Enter or Space shows it, for content that is slow to load. */
  activation?: TabsActivation;
  /** Keeps the content of the other tabs in the page, hidden, so that what was typed there stays. */
  keepMounted?: boolean;
}

/**
 * Switches between contents in the same place. To choose how the same content is shown, use SegmentedControl; to go to
 * another page, use links. `ref` and every prop that is not listed go to the root, which holds the tabs and the content.
 */
export function Tabs({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  size = 'md',
  fullWidth = false,
  activation = 'auto',
  keepMounted = false,
  className,
  ...rest
}: TabsProps) {
  const [own, setOwn] = useState(defaultValue);
  const has = (wanted: string | undefined) => items.some((item) => item.value === wanted);
  // Also when the chosen tab was taken out of `items`.
  const current = value ?? (has(own) ? own : items.find((item) => !item.disabled)?.value);
  const list = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useSlide(list, current); // first: it measures before the row moves
  useTabsScroll(scroller, current);
  // Base UI does not look at `dir`. Read when the focus arrives, which is before any arrow key. Only around the tabs:
  // the content keeps the direction of the page.
  const [direction, setDirection] = useState<TextDirection>('ltr');
  const readDirection = () => setDirection(getComputedStyle(list.current!).direction as TextDirection);

  return (
    <BaseTabs.Root
      {...rest}
      value={current ?? null}
      onValueChange={(next: string) => {
        setOwn(next);
        onValueChange?.(next);
      }}
      className={className ? `${styles.root} ${className}` : styles.root}
      data-size={size}
      data-full-width={fullWidth ? '' : undefined}
    >
      <DirectionProvider direction={direction}>
        <div ref={scroller} className={styles.scroller}>
          <BaseTabs.List
            ref={list}
            aria-label={label}
            activateOnFocus={activation === 'auto'}
            onFocusCapture={readDirection}
            className={styles.list}
          >
            {items.map((item) => (
              <BaseTabs.Tab
                key={item.value}
                value={item.value}
                disabled={item.disabled}
                className={styles.tab}
                aria-label={item.count === undefined ? undefined : `${item.label}, ${item.countLabel}`}
              >
                <span className={styles.surface} data-surface="" />
                {item.icon && <Icon icon={item.icon} size={size === 'lg' ? 'md' : 'sm'} className={styles.glyph} />}
                <span className={styles.label}>{item.label}</span>
                {item.count !== undefined && <Badge size="sm" className={styles.count}>{item.count}</Badge>}
              </BaseTabs.Tab>
            ))}
          </BaseTabs.List>
        </div>
      </DirectionProvider>
      {items.map((item) => (
        <BaseTabs.Panel key={item.value} value={item.value} keepMounted={keepMounted} className={styles.panel}>
          {item.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  );
}
