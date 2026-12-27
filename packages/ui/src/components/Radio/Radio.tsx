'use client';

import { Radio as BaseRadio } from '@base-ui/react/radio';
import type { ComponentPropsWithRef } from 'react';
import { RadioMark, radioClass } from './RadioControl';
import { useChoiceGroup } from '../Checkbox/ChoiceGroup';
import { ChoiceOption, type ChoiceOptionProps } from '../Checkbox/ChoiceOption';
import { useResetTo } from '../Checkbox/useChoice';

export interface RadioProps
  extends ChoiceOptionProps,
    Omit<ComponentPropsWithRef<'span'>, keyof ChoiceOptionProps | 'children' | 'role' | 'aria-invalid' | 'aria-checked'> {
  /** What the RadioGroup has as its value when this one is chosen. */
  value: string;
}

/** One option of a RadioGroup. `ref` and every prop that is not listed go to the circle. */
export function Radio({ label, description, disabled, className, style, value, ...rest }: RadioProps) {
  const group = useChoiceGroup();
  if (!group) throw new Error('A Radio has to be inside a RadioGroup.');
  const input = useResetTo(...group.stateOf({ value }));
  return (
    <ChoiceOption {...{ label, description, disabled, className, style }} size={group.size}>
      <BaseRadio.Root
        {...rest}
        value={value}
        inputRef={input}
        className={radioClass}
        data-size={group.size}
        render={<span aria-invalid={undefined} />} // the group has it; a radio may not
      >
        <RadioMark />
      </BaseRadio.Root>
    </ChoiceOption>
  );
}
