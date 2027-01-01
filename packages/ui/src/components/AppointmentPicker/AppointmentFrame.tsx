import { Field as BaseField } from '@base-ui/react/field';
import { useId, type ComponentPropsWithoutRef, type FocusEventHandler, type ReactNode, type RefObject } from 'react';
import { RequiredMark, SupportText, type FieldProps } from '../TextField/Field';
import fieldStyles from '../TextField/Field.module.css';
import styles from './AppointmentPicker.module.css';

/** What both forms of AppointmentPicker take, besides the choice itself. Every other prop goes to the root. */
export interface FrameProps extends FieldProps, Omit<ComponentPropsWithoutRef<'div'>, keyof FieldProps | 'defaultValue' | 'children' | 'onBlur'> {
  name?: string;
  form?: string;
}

interface AppointmentFrameProps extends FrameProps {
  onBlur?: FocusEventHandler<HTMLDivElement>;
  /** What the form sends. */
  value: string;
  valueRef: RefObject<HTMLSpanElement | null>;
  /** To the control: after a press on the label, and when the browser finds that nothing is chosen. */
  onFocusControl: () => void;
  isGroup?: boolean;
  /** Nobody can choose: then nothing is missing either. */
  readOnly?: boolean;
  children: (ids: { label: string; help: string | undefined }) => ReactNode;
}

/** The label above, the text below and the value for the form, around the field or the calendar on the page. */
export function AppointmentFrame({
  label, hideLabel = false, description, error, required = false, disabled = false, fullWidth = true, className,
  name, form, value, valueRef, onFocusControl, isGroup = false, readOnly = false, children, ...rest
}: AppointmentFrameProps) {
  const labelId = useId(), helpId = useId();
  const help = error || description ? helpId : undefined;
  return (
    <BaseField.Root
      {...rest}
      {...(isGroup && { role: 'group', 'aria-labelledby': labelId, 'aria-describedby': help })}
      disabled={disabled}
      invalid={Boolean(error)}
      className={className ? `${fieldStyles.root} ${className}` : fieldStyles.root}
      data-full-width={fullWidth || undefined}
    >
      <span id={labelId} className={hideLabel ? fieldStyles.visuallyHidden : `${fieldStyles.label} ${styles.label}`} onClick={onFocusControl}>
        {label}
        {required && <RequiredMark />}
      </span>
      <div className={styles.body}>
        {children({ label: labelId, help })}
        {/* Not type="hidden": the browser would not check whether something is chosen. */}
        <span ref={valueRef}>
          <input
            className={styles.visuallyHidden} aria-hidden="true" tabIndex={-1} autoComplete="off"
            {...{ name, form, required, disabled, readOnly, value }}
            onChange={() => {}}
            onFocus={onFocusControl}
          />
        </span>
      </div>
      {help && <div id={helpId}><SupportText description={description} error={error} /></div>}
    </BaseField.Root>
  );
}
