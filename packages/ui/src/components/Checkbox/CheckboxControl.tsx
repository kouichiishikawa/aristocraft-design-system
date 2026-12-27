import { Check, Minus } from 'lucide-react';
import type { ChoiceSize } from './ChoiceOption';
import { Icon } from '../Icon/Icon';
import styles from './Choice.module.css';

export const checkboxClass = `${styles.control} ${styles.box}`;

/** The check and the line. CSS shows the one that fits the state. */
export const CheckboxMarks = ({ size }: { size: ChoiceSize }) => (
  <>
    <span className={styles.check}><Icon icon={Check} size={size === 'sm' ? 'xs' : 'sm'} /></span>
    <span className={styles.minus}><Icon icon={Minus} size={size === 'sm' ? 'xs' : 'sm'} /></span>
  </>
);

export interface CheckboxControlProps {
  checked?: boolean | 'mixed';
  size?: ChoiceSize;
  disabled?: boolean;
}

/**
 * The box alone, as a picture: no input, no role, no focus. For a component that says itself what is chosen, such as an
 * option of a Select; a real checkbox in there would be read and operated twice. Not exported from the package.
 */
export function CheckboxControl({ checked = false, size = 'md', disabled = false }: CheckboxControlProps) {
  const state = checked === 'mixed' ? { 'data-indeterminate': '' } : checked ? { 'data-checked': '' } : { 'data-unchecked': '' };
  return (
    <span aria-hidden="true" className={checkboxClass} data-size={size} data-disabled={disabled ? '' : undefined} {...state}>
      <CheckboxMarks size={size} />
    </span>
  );
}
