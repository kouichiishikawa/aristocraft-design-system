import { Field as BaseField } from '@base-ui/react/field';
import { Fieldset } from '@base-ui/react/fieldset';
import { createContext, useContext, type ReactElement, type ReactNode, type RefObject } from 'react';
import type { ChoiceSize } from './ChoiceOption';
import { RequiredMark, SupportText, type FieldProps } from '../TextField/Field';
import fieldStyles from '../TextField/Field.module.css';
import styles from './Choice.module.css';

export type ChoiceOrientation = 'vertical' | 'horizontal';

/** What CheckboxGroup and RadioGroup have around their options. The label, the help and the error are those of TextField. */
export interface ChoiceGroupProps extends Omit<FieldProps, 'fullWidth'> {
  /** The box or the circle: sm 16px with 14px text, md 20px with 16px text. For every option. */
  size?: ChoiceSize;
  /** `horizontal` for about three short options. It wraps on a narrow screen. */
  orientation?: ChoiceOrientation;
  /** Shown but fixed: it takes the focus, and the form sends it. */
  readOnly?: boolean;
  /** The name of the value in the form. */
  name?: string;
  children: ReactNode;
}

interface GroupContext {
  size: ChoiceSize;
  readOnly: boolean;
  error: boolean;
  /** Whether an option is chosen: now, and after a form reset. */
  stateOf: (option: { value?: string; parent?: boolean }) => readonly [now: boolean, reset: boolean];
}

const Context = createContext<GroupContext | null>(null);

/** `null` for a Checkbox on its own. */
export const useChoiceGroup = () => useContext(Context);

interface FrameProps extends Omit<ChoiceGroupProps, 'size' | 'readOnly'> {
  rootRef: RefObject<HTMLDivElement | null>;
  /** Base UI's group, without children. */
  group: ReactElement;
  /** Read after the label. For a group that cannot say `required` in another way. */
  requiredLabel?: string;
  context: Omit<GroupContext, 'error'>;
}

/** Shared by the two groups; not exported from the package. */
export function ChoiceGroup({
  rootRef,
  group,
  label,
  hideLabel = false,
  description,
  error,
  required = false,
  requiredLabel,
  disabled = false,
  orientation = 'vertical',
  name,
  className,
  style,
  context,
  children,
}: FrameProps) {
  return (
    <BaseField.Root
      ref={rootRef}
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      className={className ? `${fieldStyles.root} ${className}` : fieldStyles.root}
      style={style}
      data-full-width=""
    >
      <Fieldset.Root render={group} className={styles.group}>
        <Fieldset.Legend className={hideLabel ? fieldStyles.visuallyHidden : fieldStyles.label}>
          {label}
          {required && <RequiredMark />}
          {required && requiredLabel && <span className={fieldStyles.visuallyHidden}> {requiredLabel}</span>}
        </Fieldset.Legend>
        <div className={styles.options} data-orientation={orientation}>
          <Context.Provider value={{ ...context, error: Boolean(error) }}>{children}</Context.Provider>
        </div>
        <SupportText description={description} error={error} />
      </Fieldset.Root>
    </BaseField.Root>
  );
}
