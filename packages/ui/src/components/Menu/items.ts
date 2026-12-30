import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';

interface ItemBase {
  /** The name. Typing its first letters moves to the item. */
  label: string;
  /** A second line under the name. Keep it to a few words. */
  description?: string;
  /** A Lucide icon before the name. Give one to all items of a menu or to none, so that the names line up. */
  icon?: LucideIcon;
  /** Can be reached and is read, but cannot be pressed. */
  disabled?: boolean;
}
/** The keys that do the same, e.g. `⌘D`. Only shown and read: the page has to listen for them itself. */
interface WithShortcut { shortcut?: string }

/** Does something, then the menu closes. */
export interface MenuAction extends ItemBase, WithShortcut {
  onSelect: () => void;
  /** For what cannot be undone, such as deleting: always red. Put it last, after a `'divider'`. */
  danger?: boolean;
  href?: never;
  checked?: never;
  items?: never;
}

/** Goes to another page. Nobody can use a link that is disabled, so leave it out instead. */
export interface MenuLink extends Omit<ItemBase, 'disabled'>, WithShortcut {
  href: string;
  /** For a router's link, e.g. `<NextLink href="…" />`. */
  render?: ReactElement;
  disabled?: never;
  onSelect?: never;
  danger?: never;
  checked?: never;
  items?: never;
}

/** Turns something on or off. The menu stays open. */
export interface MenuCheck extends ItemBase, WithShortcut {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  onSelect?: never;
  danger?: never;
  href?: never;
  items?: never;
}

/** Opens a second list at its side. There is no third one. */
export interface MenuSubmenu extends ItemBase {
  items: MenuEntry<MenuLeaf>[];
  onSelect?: never;
  danger?: never;
  shortcut?: never;
  href?: never;
  checked?: never;
}

export interface MenuGroup<Item> { heading: string; items: Item[]; options?: never }

export interface MenuChoice extends ItemBase, WithShortcut { value: string }
/** One of several is always chosen. The menu stays open. */
export interface MenuChoiceGroup {
  heading: string;
  options: MenuChoice[];
  value: string;
  onValueChange: (value: string) => void;
  items?: never;
}

type MenuLeaf = MenuAction | MenuLink | MenuCheck;
export type MenuItem = MenuLeaf | MenuSubmenu;
/** `'divider'` is a line between the items before and after it. */
export type MenuEntry<Item = MenuItem> = Item | MenuGroup<Item> | MenuChoiceGroup | 'divider';
export type MenuItems = MenuEntry[];
