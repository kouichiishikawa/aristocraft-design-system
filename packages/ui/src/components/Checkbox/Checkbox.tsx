'use client';

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { useRef, type ComponentPropsWithRef, type ReactNode } from 'react';
import { CheckboxMarks, checkboxClass } from './CheckboxControl';
import { useChoiceGroup } from './ChoiceGroup';
import { ChoiceOption, type ChoiceOptionProps, type ChoiceSize } from './ChoiceOption';
import { useChoiceValue, useResetTo } from './useChoice';
import { invalidProps } from '../TextField/Field';

export type CheckboxSize = ChoiceSize;

export interface CheckboxProps
  extends ChoiceOptionProps,
    Omit<ComponentPropsWithRef<'span'>, keyof ChoiceOptionProps | 'children' | 'role' | 'aria-invalid' | 'aria-checked'> {
  /** In a CheckboxGroup: what this option adds to the value of the group. On its own: what the form sends instead of `on`. */
  value?: string;
  /** In a CheckboxGroup with `allValues`: the option that chooses all of them. It shows a line when only some are chosen. */
  parent?: boolean;

  /* Only for a Checkbox on its own. In a CheckboxGroup, the group has them. */
  /** The box: sm 16px with 14px text, md 20px with 16px text. */
  size?: CheckboxSize;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Shows a line instead of a check: only a part is chosen. It does not change the value. */
  indeterminate?: boolean;
  name?: string;
  /** Adds a red * after the label. */
  required?: boolean;
  /** Shown but fixed: it takes the focus, and the form sends it. */
  readOnly?: boolean;
  /** Shown below the label in red, with an icon. It takes the place of the description. */
  error?: ReactNode;
}

/** A choice that is on or off. Alone (a consent), or in a CheckboxGroup. `ref` and every prop that is not listed go to the box. */
export function Checkbox({
  label,
  description,
  disabled,
  className,
  style,
  value,
  parent = false,
  size = 'md',
  checked,
  defaultChecked = false,
  onCheckedChange,
  indeterminate = false,
  name,
  required = false,
  readOnly = false,
  error,
  ...rest
}: CheckboxProps) {
  const group = useChoiceGroup();
  const root = useRef<HTMLDivElement>(null);
  const own = useChoiceValue(root, checked, defaultChecked);
  const [now, reset] = group ? group.stateOf({ value, parent }) : [own.current, own.reset];
  const input = useResetTo(now, reset);
  const look = group?.size ?? size;
  const alone = group
    ? undefined
    : {
        checked: now,
        onCheckedChange: (next: boolean) => {
          own.setOwn(next);
          onCheckedChange?.(next);
        },
        indeterminate,
        name,
        required,
      };
  return (
    <ChoiceOption {...{ label, description, disabled, className, style }} rootRef={root} size={look} {...(!group && { required, error })}>
      <BaseCheckbox.Root
        {...rest}
        {...alone}
        value={value}
        parent={parent}
        readOnly={group?.readOnly ?? readOnly}
        inputRef={input}
        className={checkboxClass}
        data-size={look}
        // On `render`, as in TextField: it follows `error` alone, not Base UI's own check.
        render={<span {...invalidProps(group ? group.error : error)} />}
      >
        <CheckboxMarks size={look} />
      </BaseCheckbox.Root>
    </ChoiceOption>
  );
}
