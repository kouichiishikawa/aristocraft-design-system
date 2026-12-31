import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import type { ReactNode, Ref } from 'react';
import { CheckboxMarks, checkboxClass } from '../Checkbox/CheckboxControl';
import parts from './TableParts.module.css';

interface TableCheckboxProps {
  ref?: Ref<HTMLElement>;
  name: string;
  checked: boolean;
  indeterminate?: boolean;
  onCheckedChange: (checked: boolean) => void;
  children?: ReactNode;
}

/** The box of a Checkbox without its text: the whole cell around it can be pressed. */
export function TableCheckbox({ ref, name, children, ...rest }: TableCheckboxProps) {
  return (
    <label className={parts.choice} data-all={ref ? '' : undefined}>
      <BaseCheckbox.Root {...rest} ref={ref} aria-label={name} className={checkboxClass} data-size="md">
        <CheckboxMarks size="md" />
      </BaseCheckbox.Root>
      {children}
    </label>
  );
}
