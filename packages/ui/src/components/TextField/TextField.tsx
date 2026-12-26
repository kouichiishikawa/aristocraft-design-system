'use client';

import { Input } from '@base-ui/react/input';
import { X } from 'lucide-react';
import { useRef, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Field, focusControl, invalidProps, type FieldProps } from './Field';
import { clearControl, useFieldText } from './useFieldText';
import { Icon } from '../Icon/Icon';
import fieldStyles from './Field.module.css';
import styles from './TextField.module.css';

export type TextFieldSize = 'sm' | 'md' | 'lg';
export type TextFieldShape = 'rounded' | 'pill';
export type TextFieldType = 'text' | 'email' | 'tel' | 'url' | 'search' | 'password';

export interface TextFieldProps
  extends FieldProps,
    Omit<ComponentPropsWithRef<'input'>, keyof FieldProps | 'size' | 'type' | 'value' | 'defaultValue' | 'children' | 'aria-invalid'> {
  /** Height: sm 32px, md 40px, lg 48px, the same as Button. The text is 16px in all of them. */
  size?: TextFieldSize;
  /** `rounded` for forms, `pill` for a field on its own, such as search. */
  shape?: TextFieldShape;
  /** The keyboard on a phone and what the browser fills in. For numbers, use `inputMode="numeric"`. */
  type?: TextFieldType;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** An icon, a unit or a button before the text. A Button or IconButton has to be one size smaller than the field. */
  before?: ReactNode;
  /** The same, after the text. */
  after?: ReactNode;
  /** Shows a × while there is text. It empties the field and keeps the focus in it. */
  clearable?: boolean;
  /** Accessible name of the ×. */
  clearLabel?: string;
  /** Shows the number of characters below the box. Needs `maxLength`. */
  showCount?: boolean;
}

/** One line of text. `ref` and every prop that is not listed go to the `<input>`; `className` and `style` go to the root. */
export function TextField({
  label,
  hideLabel,
  description,
  error,
  required,
  disabled,
  fullWidth,
  className,
  style,
  size = 'md',
  shape = 'rounded',
  type = 'text',
  value,
  defaultValue,
  onValueChange,
  before,
  after,
  clearable = false,
  clearLabel = 'Clear',
  showCount = false,
  maxLength,
  readOnly,
  ...rest
}: TextFieldProps) {
  const control = useRef<HTMLInputElement>(null);
  const [text, setText] = useFieldText(control, value, defaultValue);
  return (
    <Field
      {...{ label, hideLabel, description, error, required, disabled, fullWidth, className, style }}
      count={showCount && maxLength !== undefined ? `${text.length} / ${maxLength}` : undefined}
    >
      <div
        className={`${fieldStyles.box} ${styles.box}`}
        data-size={size}
        data-shape={shape}
        onMouseDown={(event) => focusControl(event, control)}
      >
        {before && <div className={`${styles.slot} ${styles.before}`}>{before}</div>}
        <Input
          {...rest}
          type={type}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => {
            setText(next);
            onValueChange?.(next);
          }}
          required={required}
          readOnly={readOnly}
          maxLength={maxLength}
          className={`${fieldStyles.control} ${styles.control}`}
          render={<input ref={control} {...invalidProps(error)} />}
        />
        {clearable && text !== '' && !disabled && !readOnly && (
          <button
            type="button"
            className={styles.clear}
            aria-label={clearLabel}
            onMouseDown={(event) => event.preventDefault()} // the field keeps the focus
            onClick={() => {
              control.current!.focus(); // first: the button is gone once the text is
              clearControl(control.current!);
            }}
          >
            {/* The focus ring is drawn on this span: forced-colors mode does not adjust colors set on an <svg>. */}
            <span className={styles.clearIcon}><Icon icon={X} size={size === 'lg' ? 'md' : 'sm'} /></span>
          </button>
        )}
        {after && <div className={`${styles.slot} ${styles.after}`}>{after}</div>}
      </div>
    </Field>
  );
}
