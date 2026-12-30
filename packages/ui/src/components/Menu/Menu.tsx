'use client';

import { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ReactElement } from 'react';
import type { MenuItems } from './items';
import { MenuList } from './MenuList';
import { useListKeyboard } from '../../styles/useListKeyboard';
import styles from './Menu.module.css';

export type MenuSize = 'sm' | 'md' | 'lg';
export type MenuAlign = 'start' | 'end';

export interface MenuProps {
  /** The Button or IconButton that opens it. While the menu is open, it keeps its hovered color. */
  trigger: ReactElement;
  /** The items, their groups and the lines between them. */
  items: MenuItems;
  /** The size of the trigger: the text of the items then starts below the text of the button. */
  size?: MenuSize;
  /** The edge of the trigger that the menu lines up with. `end` for a trigger at the right of the page. */
  align?: MenuAlign;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** A list of actions that opens from a button. To choose a value in a form, use Select. */
export function Menu({ trigger, items, size = 'md', align = 'start', open, defaultOpen, onOpenChange }: MenuProps) {
  const keyboard = useListKeyboard();
  return (
    <BaseMenu.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next, { event }) => {
        if (next) keyboard.onOpen(event);
        onOpenChange?.(next);
      }}
    >
      <BaseMenu.Trigger className={styles.trigger} render={trigger} />
      <MenuList items={items} size={size} popup={keyboard.props} align={align} sideOffset={4 /* space.100 */} />
    </BaseMenu.Root>
  );
}
