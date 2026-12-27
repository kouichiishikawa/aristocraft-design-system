'use client';

import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group';
import { useRef, type ComponentPropsWithRef } from 'react';
import { ChoiceGroup, type ChoiceGroupProps } from './ChoiceGroup';
import { useChoiceValue } from './useChoice';

export interface CheckboxGroupProps
  extends ChoiceGroupProps,
    Omit<ComponentPropsWithRef<'div'>, keyof ChoiceGroupProps | 'defaultValue' | 'role' | 'aria-labelledby'> {
  /** The `value` of every chosen Checkbox. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** The `value` of every Checkbox. Only needed for a Checkbox with `parent`, which chooses all of them. */
  allValues?: string[];
  /** Read after the label when `required`: a group of checkboxes has no other way to tell a screen reader. */
  requiredLabel?: string;
}

const NONE: string[] = [];

/** Checkboxes under one name; any number can be chosen. `ref` and every prop that is not listed go to the group. */
export function CheckboxGroup({
  label,
  hideLabel,
  description,
  error,
  required,
  requiredLabel = 'Required',
  disabled,
  readOnly = false,
  size = 'md',
  orientation,
  name,
  className,
  style,
  value,
  defaultValue = NONE,
  onValueChange,
  allValues,
  children,
  ...rest
}: CheckboxGroupProps) {
  const root = useRef<HTMLDivElement>(null);
  const { current, reset, setOwn } = useChoiceValue(root, value, defaultValue);
  const stateOf = ({ value: option = '', parent }: { value?: string; parent?: boolean }) => {
    const has = (list: string[]) => (parent ? list.length === allValues?.length : list.includes(option));
    return [has(current), has(reset)] as const;
  };
  return (
    <ChoiceGroup
      {...{ label, hideLabel, description, error, required, requiredLabel, disabled, orientation, name, className, style }}
      rootRef={root}
      context={{ size, readOnly, stateOf }}
      group={
        <BaseCheckboxGroup
          {...rest}
          value={current}
          onValueChange={(next) => {
            setOwn(next);
            onValueChange?.(next);
          }}
          allValues={allValues}
        />
      }
    >
      {children}
    </ChoiceGroup>
  );
}
