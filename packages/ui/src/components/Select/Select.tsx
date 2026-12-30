'use client';

import { Select as BaseSelect } from '@base-ui/react/select';
import { ChevronDown } from 'lucide-react';
import { useRef, useState, type ComponentPropsWithRef } from 'react';
import { flatten, isChosen, type SelectOption, type SelectOptions } from './options';
import { SelectList } from './SelectList';
import { useChoiceValue } from '../Checkbox/useChoice';
import { Icon } from '../Icon/Icon';
import { Field, type FieldProps } from '../TextField/Field';
import fieldStyles from '../TextField/Field.module.css';
import textFieldStyles from '../TextField/TextField.module.css';
import { useListKeyboard } from '../../styles/useListKeyboard';
import styles from './Select.module.css';

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectShape = 'rounded' | 'pill';

interface CommonProps
  extends FieldProps,
    Omit<ComponentPropsWithRef<'button'>, keyof FieldProps | 'type' | 'value' | 'defaultValue' | 'children' | 'aria-invalid' | 'role' | 'onBlur'> {
  /** The options, or groups of options with a heading. */
  options: SelectOptions;
  /** Height: sm 32px, md 40px, lg 48px, the same as TextField. The options have the same height. */
  size?: SelectSize;
  /** `rounded` for forms, `pill` for a field on its own, such as the order of a list. */
  shape?: SelectShape;
  /** Shown until something is chosen, e.g. `選んでください`. */
  placeholder?: string;
  /** Between the names of the chosen options with `multiple`. In English, pass `', '`. */
  separator?: string;
  /** Shown but fixed: it takes the focus and does not open, and the form sends it. */
  readOnly?: boolean;
  /** The user has left the field. Opening the list is not leaving; Tab in the list is. */
  onBlur?: () => void;
  /** What the browser fills in, e.g. `country-name`. */
  autoComplete?: string;
}

interface SingleProps {
  multiple?: false;
  /** The `value` of the chosen option. `''` when none is. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface MultipleProps {
  /** Any number can be chosen. Every option gets a box, and the list stays open. */
  multiple: true;
  /** The `value` of every chosen option, in the order they were chosen. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type SelectProps = CommonProps & (SingleProps | MultipleProps);

const NONE: string[] = [];

/**
 * Chooses from a list that opens below the field. `ref` and every prop that is not listed go to the `<button>`;
 * `className` and `style` go to the root.
 */
export function Select({
  label,
  hideLabel,
  description,
  error,
  required,
  disabled,
  fullWidth = true,
  className,
  style,
  options,
  size = 'md',
  shape = 'rounded',
  placeholder,
  separator = '、',
  readOnly = false,
  multiple = false,
  value,
  defaultValue = multiple ? NONE : '',
  onValueChange,
  name,
  form,
  autoComplete,
  onFocus,
  onBlur,
  ref,
  ...rest
}: SelectProps) {
  const root = useRef<HTMLDivElement>(null);
  const { current, setOwn } = useChoiceValue<string | string[]>(root, value, defaultValue);
  const [wantsOpen, setOpen] = useState(false);
  const open = wantsOpen && !readOnly; // Base UI would open it, to look at the options
  const inList = useRef(false); // the focus went from the field to the list, and has not come back
  const popup = useRef<HTMLDivElement>(null);
  const keyboard = useListKeyboard();
  /** Tab in the list, or a press while it closes, goes on to another control. Otherwise the focus is on its way back here. */
  const isElsewhere = () => {
    const active = document.activeElement;
    return !!active && active !== document.body && !popup.current?.contains(active);
  };
  const leave = () => { inList.current = false; onBlur?.(); };
  const all = flatten(options);
  const chosen = all.filter((option) => isChosen(current, option));
  const iconSize = size === 'lg' ? 'md' : 'sm';
  const content = (option: Pick<SelectOption, 'icon'> | undefined, text: string | undefined) => (
    <>
      {!multiple && option?.icon && <Icon icon={option.icon} size={iconSize} />}
      <span className={styles.value}>{text}</span>
    </>
  );
  return (
    <Field {...{ label, hideLabel, description, error, required, disabled, fullWidth, className, style }} rootRef={root} nativeLabel={false}>
      <BaseSelect.Root<string, boolean>
        {...{ name, form, autoComplete, required, disabled, readOnly, multiple }}
        value={current}
        onValueChange={(next) => {
          if (next === null) return; // no option has this value
          setOwn(next);
          (onValueChange as ((value: string | string[]) => void) | undefined)?.(next);
        }}
        open={open}
        onOpenChange={(next, { event }) => { if (next) keyboard.onOpen(event); setOpen(next); }}
        onOpenChangeComplete={(next) => { if (!next && inList.current && isElsewhere()) leave(); }}
      >
        <BaseSelect.Trigger
          {...rest}
          onFocus={(event) => { inList.current = false; onFocus?.(event); }}
          onBlur={() => { if (open) inList.current = true; else leave(); }}
          className={`${fieldStyles.box} ${textFieldStyles.box} ${styles.trigger}`}
          data-size={size}
          data-shape={shape}
          ref={ref}
        >
          <span className={styles.content} data-fit={fullWidth ? undefined : ''}>
            <span className={styles.line} data-placeholder={chosen.length ? undefined : ''}>
              {content(chosen[0], chosen.length ? chosen.map((option) => option.label).join(separator) : placeholder)}
            </span>
            {/* As wide as the longest option, so the field does not change its width with the value. */}
            {!fullWidth && [{ value: '', label: placeholder ?? '' }, ...all].map((option, i) => (
              <span key={i} aria-hidden="true" className={`${styles.line} ${styles.sizer}`}>{content(option, option.label)}</span>
            ))}
          </span>
          <span className={styles.chevron}>{!readOnly && <Icon icon={ChevronDown} size="sm" />}</span>
        </BaseSelect.Trigger>
        <SelectList {...{ label, options, size, multiple }} value={current} popup={{ ref: popup, ...keyboard.props }} />
      </BaseSelect.Root>
    </Field>
  );
}
