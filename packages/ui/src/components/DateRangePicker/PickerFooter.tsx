import type { ReactNode } from 'react';
import { Button, type ButtonSize } from '../Button/Button';
import styles from './PickerFooter.module.css';

interface ActionsProps {
  words: { clear: string; confirm: string };
  /** Something is chosen that can be cleared. */
  canClear: boolean;
  /** What is chosen can become the value. */
  canConfirm: boolean;
  onClear: () => void;
  onConfirm: () => void;
  size?: ButtonSize;
}

/** They keep the focus when they stop working: clearing leaves nothing to clear. In a sheet they are its `actions`. */
export const PickerActions = ({ words, canClear, canConfirm, onClear, onConfirm, size = 'md' }: ActionsProps) => (
  <>
    <Button size={size} className={styles.action} disabled={!canClear} focusableWhenDisabled onClick={onClear}>{words.clear}</Button>
    <Button size={size} className={styles.action} variant="primary" disabled={!canConfirm} focusableWhenDisabled onClick={onConfirm}>{words.confirm}</Button>
  </>
);

/** What is chosen so far. It is read aloud whenever it changes. */
export const PickerSummary = ({ children }: { children: ReactNode }) => <p className={styles.summary} aria-live="polite">{children}</p>;

/** The bar below a calendar whose choice is only taken over with a button. Not exported from the package. */
export const PickerFooter = ({ summary, ...actions }: ActionsProps & { summary: ReactNode }) => (
  <div className={styles.footer}>
    <PickerSummary>{summary}</PickerSummary>
    <PickerActions {...actions} size="sm" />
  </div>
);
