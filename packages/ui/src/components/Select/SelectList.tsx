import { Select as BaseSelect } from '@base-ui/react/select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useId, type ComponentPropsWithRef } from 'react';
import { isChosen, isGroup, type SelectOption, type SelectOptions } from './options';
import type { SelectSize } from './Select';
import { CheckboxControl } from '../Checkbox/CheckboxControl';
import { Icon } from '../Icon/Icon';
import styles from './SelectList.module.css';

interface ListProps {
  /** The name of the field. The list has the same. */
  label: string;
  options: SelectOptions;
  size: SelectSize;
  multiple: boolean;
  value: string | string[];
  /** For the surface: the ref, and the props of `useListKeyboard`. */
  popup: ComponentPropsWithRef<'div'>;
}

/** The list that opens; not exported from the package. */
export function SelectList({ label, options, size, multiple, value, popup }: ListProps) {
  const item = (option: SelectOption) => <Item key={option.value} {...{ option, size, multiple }} chosen={isChosen(value, option)} />;
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner className={styles.positioner} alignItemWithTrigger={false} sideOffset={4 /* space.100 */}>
        <BaseSelect.Popup {...popup} className={styles.popup} data-size={size}>
          <BaseSelect.ScrollUpArrow className={`${styles.arrow} ${styles.up}`}><Icon icon={ChevronUp} size="sm" /></BaseSelect.ScrollUpArrow>
          <BaseSelect.List className={styles.list} aria-label={label}>
            {options.map((entry, i) =>
              isGroup(entry) ? (
                <BaseSelect.Group key={`group-${i}`}>
                  <BaseSelect.GroupLabel className={styles.heading}>{entry.label}</BaseSelect.GroupLabel>
                  {entry.options.map(item)}
                </BaseSelect.Group>
              ) : (
                item(entry)
              ),
            )}
          </BaseSelect.List>
          <BaseSelect.ScrollDownArrow className={`${styles.arrow} ${styles.down}`}><Icon icon={ChevronDown} size="sm" /></BaseSelect.ScrollDownArrow>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}

function Item({ option, size, multiple, chosen }: { option: SelectOption; size: SelectSize; multiple: boolean; chosen: boolean }) {
  const id = useId();
  const { value, label, description, icon, disabled } = option;
  return (
    <BaseSelect.Item
      value={value}
      label={label}
      disabled={disabled}
      className={styles.item}
      aria-labelledby={`${id}label`}
      aria-describedby={description ? `${id}description` : undefined}
    >
      <span className={styles.row}>
        {multiple && <span className={`${styles.mark} ${styles.box}`}><CheckboxControl checked={chosen} size={size === 'sm' ? 'sm' : 'md'} disabled={disabled} /></span>}
        {icon && <span className={`${styles.mark} ${styles.icon}`}><Icon icon={icon} size={size === 'lg' ? 'md' : 'sm'} /></span>}
        <span className={styles.text}>
          <BaseSelect.ItemText id={`${id}label`}>{label}</BaseSelect.ItemText>
          {description && <span id={`${id}description`} className={styles.description}>{description}</span>}
        </span>
        {/* Always there, so the name wraps at the same place whether it is chosen or not. */}
        {!multiple && <span className={`${styles.mark} ${styles.check}`}>{chosen && <Icon icon={Check} size="sm" />}</span>}
      </span>
    </BaseSelect.Item>
  );
}
