import { Field as BaseField } from '@base-ui/react/field';
import type { CSSProperties, ReactNode, Ref } from 'react';
import { useChoiceGroup } from './ChoiceGroup';
import { RequiredMark, SupportText } from '../TextField/Field';
import styles from './Choice.module.css';

export type ChoiceSize = 'sm' | 'md';

/** What Checkbox and Radio have around the box or the circle. */
export interface ChoiceOptionProps {
  /** Always required. It can hold a link: pressing the link does not change the choice. */
  label: ReactNode;
  /** A second line below the label. */
  description?: ReactNode;
  /** No focus, and the form does not send it. */
  disabled?: boolean;
  /** For the outermost element. Every other prop goes to the element with the role. */
  className?: string;
  style?: CSSProperties;
}

interface RowProps extends ChoiceOptionProps {
  rootRef?: Ref<HTMLDivElement>;
  size: ChoiceSize;
  /** Only for a Checkbox on its own. In a group, the group has them. */
  required?: boolean;
  error?: ReactNode;
  /** The box or the circle. */
  children: ReactNode;
}

/** The row of an option; not exported from the package. The label is around the box too, so all of it can be pressed. */
export function ChoiceOption({ rootRef, label, description, disabled = false, className, style, size, required, error, children }: RowProps) {
  const group = useChoiceGroup();
  const root = {
    ref: rootRef,
    disabled,
    className: className ? `${styles.option} ${className}` : styles.option,
    style,
    'data-size': size,
    'data-error': group?.error || error ? '' : undefined,
  };
  const content = (
    <>
      <BaseField.Label className={styles.label}>
        {children}
        <span className={styles.text}>
          {label}
          {required && <RequiredMark />}
        </span>
      </BaseField.Label>
      <SupportText description={description} error={error} className={styles.support} />
    </>
  );
  return group ? (
    <BaseField.Item {...root}>{content}</BaseField.Item>
  ) : (
    <BaseField.Root {...root} invalid={Boolean(error)}>{content}</BaseField.Root>
  );
}
