'use client';

import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { useRef, type ComponentPropsWithRef } from 'react';
import { ChoiceGroup, type ChoiceGroupProps } from '../Checkbox/ChoiceGroup';
import { useChoiceValue } from '../Checkbox/useChoice';
import { invalidProps } from '../TextField/Field';

export interface RadioGroupProps
  extends ChoiceGroupProps,
    Omit<ComponentPropsWithRef<'div'>, keyof ChoiceGroupProps | 'defaultValue' | 'role' | 'aria-labelledby' | 'aria-invalid'> {
  /** The `value` of the chosen Radio. `null` when none is chosen yet. */
  value?: string | null;
  /** Leave it out where the user has to decide: a choice made for them is easy to miss. */
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
}

/** Radios under one name; one can be chosen. `ref` and every prop that is not listed go to the group. */
export function RadioGroup({
  label,
  hideLabel,
  description,
  error,
  required,
  disabled,
  readOnly = false,
  size = 'md',
  orientation,
  name,
  className,
  style,
  value,
  defaultValue = null,
  onValueChange,
  children,
  ...rest
}: RadioGroupProps) {
  const root = useRef<HTMLDivElement>(null);
  const { current, reset, setOwn } = useChoiceValue(root, value, defaultValue);
  return (
    <ChoiceGroup
      {...{ label, hideLabel, description, error, required, disabled, orientation, name, className, style }}
      rootRef={root}
      context={{ size, readOnly, stateOf: ({ value: option }) => [current === option, reset === option] }}
      group={
        <BaseRadioGroup<string | null>
          {...rest}
          value={current}
          onValueChange={(next) => {
            setOwn(next);
            onValueChange?.(next!);
          }}
          required={required}
          readOnly={readOnly}
          render={<div {...invalidProps(error)} />}
        />
      }
    >
      {children}
    </ChoiceGroup>
  );
}
