import { Menu as BaseMenu } from '@base-ui/react/menu';
import { Check, ChevronRight } from 'lucide-react';
import { useId, type ComponentProps, type ReactNode } from 'react';
import type { MenuEntry, MenuItem, MenuSubmenu } from './items';
import type { MenuSize } from './Menu';
import { Divider } from '../Divider/Divider';
import { Icon } from '../Icon/Icon';
import styles from './Menu.module.css';

interface SharedProps {
  size: MenuSize;
  /** The props of `useListKeyboard`. Both levels share them: the keyboard or the mouse moves the highlight in the whole menu. */
  popup: ComponentProps<'div'>;
}
type PlaceProps = Pick<ComponentProps<typeof BaseMenu.Positioner>, 'align' | 'side' | 'sideOffset' | 'alignOffset'>;

/** The surface with the items, of the first and of the second level; not exported from the package. */
export function MenuList({ items, size, popup, ...place }: SharedProps & PlaceProps & { items: MenuEntry[] }) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner className={styles.positioner} {...place}>
        <BaseMenu.Popup {...popup} className={styles.popup} data-size={size}>
          <div className={styles.list}>
            {items.map((entry, i) => <Entry key={i} entry={entry} size={size} popup={popup} />)}
          </div>
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

function Entry({ entry, ...shared }: SharedProps & { entry: MenuEntry }) {
  if (entry === 'divider') return <Divider role="separator" className={styles.divider} />;
  if (!('heading' in entry)) return <Item item={entry} {...shared} />;
  const heading = <BaseMenu.GroupLabel className={styles.heading}>{entry.heading}</BaseMenu.GroupLabel>;
  if (entry.options) {
    return (
      <BaseMenu.RadioGroup value={entry.value} onValueChange={entry.onValueChange}>
        {heading}
        {entry.options.map(({ value, ...choice }) => (
          <Choice key={value} value={value} item={choice} isChosen={value === entry.value} size={shared.size} />
        ))}
      </BaseMenu.RadioGroup>
    );
  }
  return (
    <BaseMenu.Group>
      {heading}
      {entry.items.map((item, i) => <Item key={i} item={item} {...shared} />)}
    </BaseMenu.Group>
  );
}

type Look = Pick<MenuItem, 'label' | 'description' | 'icon' | 'disabled' | 'shortcut'>;

function Item({ item, ...shared }: SharedProps & { item: MenuItem }) {
  const look = useLook(item, shared.size);
  if (item.items) return <Submenu item={item} {...shared} />;
  if (item.href !== undefined) return <BaseMenu.LinkItem {...look()} href={item.href} render={item.render} closeOnClick />;
  if (item.checked !== undefined) {
    return <BaseMenu.CheckboxItem {...look(<Mark isOn={item.checked} />)} disabled={item.disabled} checked={item.checked} onCheckedChange={(next) => item.onCheckedChange(next)} />;
  }
  return <BaseMenu.Item {...look()} disabled={item.disabled} data-danger={item.danger || undefined} onClick={() => item.onSelect()} />;
}

function Choice({ item, value, isChosen, size }: { item: Look; value: string; isChosen: boolean; size: MenuSize }) {
  const look = useLook(item, size);
  return <BaseMenu.RadioItem {...look(<Mark isOn={isChosen} />)} value={value} disabled={item.disabled} />;
}

/** Beside the item, its first item level with it. With no room at either side, below the item and over the first level. */
const isBeside = (side: string) => side.startsWith('inline');
const SECOND_LEVEL: PlaceProps = {
  side: 'inline-end',
  align: 'start',
  sideOffset: ({ side }) => (isBeside(side) ? 8 : 4), // 4 between the surfaces, or between the item and the surface
  alignOffset: ({ side }) => (isBeside(side) ? -4 : 0), // the inset of the items
};

function Submenu({ item, ...shared }: SharedProps & { item: MenuSubmenu }) {
  const look = useLook(item, shared.size);
  const arrow = <span className={`${styles.mark} ${styles.icon}`}><Icon icon={ChevronRight} size="sm" /></span>;
  return (
    <BaseMenu.SubmenuRoot>
      <BaseMenu.SubmenuTrigger {...look(arrow)} disabled={item.disabled} />
      <MenuList items={item.items} {...shared} {...SECOND_LEVEL} />
    </BaseMenu.SubmenuRoot>
  );
}

/** Always there, so the name wraps at the same place whether the item is on or off. */
const Mark = ({ isOn }: { isOn: boolean }) => <span className={`${styles.mark} ${styles.check}`}>{isOn && <Icon icon={Check} size="sm" />}</span>;

/** What every kind of item has. The second line and the keys are its description, not a part of its name. */
function useLook({ label, description, icon, shortcut }: Look, size: MenuSize) {
  const id = useId();
  const describedBy = [description && `${id}description`, shortcut && `${id}shortcut`].filter(Boolean).join(' ');
  return (end?: ReactNode) => ({
    label,
    className: styles.item,
    'aria-labelledby': `${id}label`,
    'aria-describedby': describedBy || undefined,
    children: (
      <span className={styles.row}>
        {icon && <span className={`${styles.mark} ${styles.icon}`}><Icon icon={icon} size={size === 'lg' ? 'md' : 'sm'} /></span>}
        <span className={styles.text}>
          <span id={`${id}label`}>{label}</span>
          {description && <span id={`${id}description`} className={styles.description}>{description}</span>}
        </span>
        {shortcut && <span id={`${id}shortcut`} className={`${styles.mark} ${styles.shortcut}`}>{shortcut}</span>}
        {end}
      </span>
    ),
  });
}
