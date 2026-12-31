import { createComponentImplementation } from '@a2ui/react';
import { Button, IconButton, Menu, type MenuGroup, type MenuItem, type MenuItems } from '@aristocraft/ui';
import { ChevronDown, Ellipsis } from 'lucide-react';
import { allowedHref } from './href';
import { icons, type IconName } from './icons';
import { MenuApi } from './menu-schemas';

interface Item {
  label?: string; description?: string; icon?: IconName; group?: string; divider?: boolean;
  danger?: boolean; disabled?: boolean; href?: string; action?: () => unknown;
}

/** An address outside allowedHref leaves an item that cannot be pressed. */
function toItem({ label = '', description, icon, danger, disabled, href, action }: Item): MenuItem {
  const look = { label, description, icon: icon && icons[icon] };
  const allowed = allowedHref(href);
  if (allowed !== undefined) return { ...look, href: allowed };
  return { ...look, danger, disabled: disabled || !action, onSelect: () => void action?.() };
}

/** The message has one flat list, as in Select. Here the lines go between the items, and neighbors under one heading. */
export function toItems(items: readonly Item[]) {
  const result: MenuItems = [];
  for (const item of items) {
    if (item.divider) result.push('divider');
    const last = result.at(-1);
    if (!item.group) result.push(toItem(item));
    else if (isGroup(last) && last.heading === item.group) last.items.push(toItem(item));
    else result.push({ heading: item.group, items: [toItem(item)] });
  }
  return result;
}
const isGroup = (entry?: MenuItems[number]): entry is MenuGroup<MenuItem> => typeof entry === 'object' && 'heading' in entry && !!entry.items;

export const A2uiMenu = createComponentImplementation(MenuApi, ({ props, accessibilityRef }) => {
  const { label, iconOnly, variant, size, align, disabled } = props;
  const look = { ref: accessibilityRef, variant, size, disabled };
  return (
    <Menu
      trigger={iconOnly ? <IconButton {...look} label={label} icon={Ellipsis} /> : <Button {...look} iconAfter={ChevronDown}>{label}</Button>}
      items={toItems(props.items)}
      size={size}
      align={align}
    />
  );
});
