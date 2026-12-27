import { Field as BaseField } from '@base-ui/react/field';
import { CircleAlert } from 'lucide-react';
import type { CSSProperties, MouseEvent, ReactNode, Ref, RefObject } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Field.module.css';

/** What TextField and TextArea have around the box: the label above it and the text below it. */
export interface FieldProps {
  /** Always required. Use `hideLabel` where the design has no room for it. */
  label: string;
  /** Hides the label from the screen, not from screen readers. */
  hideLabel?: boolean;
  /** Help below the box. An error takes its place, so the error has to say how to fix the value. */
  description?: ReactNode;
  /** Shown below the box in red, with an icon. The form decides when to check; this only shows the result. */
  error?: ReactNode;
  /** Adds a red * after the label. Screen readers get `required` from the control instead. */
  required?: boolean;
  /** Not needed now: no focus, and the form does not send it. To show or send a fixed value, use `readOnly`. */
  disabled?: boolean;
  /** As wide as the parent (default), or as wide as the browser makes the control. */
  fullWidth?: boolean;
  /** For the outermost element. Every other prop goes to the control. */
  className?: string;
  style?: CSSProperties;
}

interface FrameProps extends FieldProps {
  /** The number of characters, e.g. `18 / 1000`. Not a live region: it would be read on every key. */
  count?: string;
  rootRef?: Ref<HTMLDivElement>;
  /** False for a control that opens when it is pressed: a real `<label>` would press it, and the label should only focus it. */
  nativeLabel?: boolean;
  /** The box, with the control inside. */
  children: ReactNode;
}

/** Shared by the form fields; not exported from the package. The control has to be a Base UI Input, Field.Control or Select. */
export function Field({
  label,
  hideLabel = false,
  description,
  error,
  required = false,
  disabled = false,
  fullWidth = true,
  className,
  style,
  count,
  rootRef,
  nativeLabel = true,
  children,
}: FrameProps) {
  return (
    <BaseField.Root
      ref={rootRef}
      disabled={disabled}
      invalid={Boolean(error)}
      className={className ? `${styles.root} ${className}` : styles.root}
      style={style}
      data-full-width={fullWidth || undefined}
    >
      <BaseField.Label
        className={hideLabel ? styles.visuallyHidden : styles.label}
        nativeLabel={nativeLabel}
        render={nativeLabel ? undefined : <div />}
      >
        {label}
        {required && <RequiredMark />}
      </BaseField.Label>
      {children}
      <SupportText {...{ description, error, count }} />
    </BaseField.Root>
  );
}

/** The red * after a label. Screen readers do not read it: the control tells them. */
export const RequiredMark = () => <span aria-hidden="true" className={styles.required}>*</span>;

/** The text below a field, a group or an option: the error, or else the help. */
export function SupportText({ description, error, count, className }: Pick<FrameProps, 'description' | 'error' | 'count' | 'className'>) {
  const message = error ? (
    <BaseField.Error match className={styles.error}>
      <span className={styles.errorIcon}><Icon icon={CircleAlert} size="sm" /></span>
      <span className={styles.errorText}>{error}</span>
    </BaseField.Error>
  ) : (
    description && <BaseField.Description className={styles.description}>{description}</BaseField.Description>
  );
  if (!message && !count) return null;
  return (
    <div className={className ? `${styles.support} ${className}` : styles.support}>
      {message}
      {count && <span className={styles.count}>{count}</span>}
    </div>
  );
}

/** Pressing an empty part of the box, or a text or an icon in a slot, goes to the control. */
export function focusControl(event: MouseEvent<HTMLElement>, control: RefObject<HTMLElement | null>) {
  if ((event.target as Element).closest('input, textarea, select, button, a, label, [tabindex]')) return;
  event.preventDefault(); // or the browser would move the focus to the page
  control.current?.focus();
}

/**
 * The slots, the clear button and the box itself look different with `aria-invalid`, so it follows `error` alone.
 * Base UI also sets it when its own check fails (Enter in a half-typed email), where there is no message to read.
 */
export const invalidProps = (error: ReactNode) => ({ 'aria-invalid': error ? true : undefined });
