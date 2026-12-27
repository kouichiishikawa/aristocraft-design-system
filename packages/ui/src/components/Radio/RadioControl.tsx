import type { ChoiceSize } from '../Checkbox/ChoiceOption';
import styles from '../Checkbox/Choice.module.css';

export const radioClass = `${styles.control} ${styles.circle}`;

/** The dot. CSS shows it when the circle is chosen. */
export const RadioMark = () => <span className={styles.dot} />;

export interface RadioControlProps {
  checked?: boolean;
  size?: ChoiceSize;
  disabled?: boolean;
}

/** The circle alone, as a picture. The same as CheckboxControl, for a list where one item is chosen. Not exported from the package. */
export function RadioControl({ checked = false, size = 'md', disabled = false }: RadioControlProps) {
  const state = checked ? { 'data-checked': '' } : { 'data-unchecked': '' };
  return (
    <span aria-hidden="true" className={radioClass} data-size={size} data-disabled={disabled ? '' : undefined} {...state}>
      <RadioMark />
    </span>
  );
}
