'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { useRef, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import { Field, focusControl, invalidProps, type FieldProps } from '../TextField/Field';
import { useFieldText } from '../TextField/useFieldText';
import fieldStyles from '../TextField/Field.module.css';
import styles from './TextArea.module.css';

export type TextAreaShape = 'rounded' | 'pill';

export interface TextAreaProps
  extends FieldProps,
    Omit<ComponentPropsWithRef<'textarea'>, keyof FieldProps | 'rows' | 'value' | 'defaultValue' | 'children' | 'aria-invalid'> {
  /** `rounded` for forms, `pill` for a field on its own, such as a chat. */
  shape?: TextAreaShape;
  /** Lines it starts with. It grows with the text (in browsers without `field-sizing`, it scrolls instead). */
  minRows?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Above the text, in a row that wraps, such as attached files. */
  top?: ReactNode;
  /** Below the text, in a row with the first thing on the left and the last on the right. Buttons are `size="sm"`. */
  bottom?: ReactNode;
  /** Shows the number of characters below the box. Needs `maxLength`. */
  showCount?: boolean;
}

/** Several lines of text. `ref` and every prop that is not listed go to the `<textarea>`; `className` and `style` go to the root. */
export function TextArea({
  label,
  hideLabel,
  description,
  error,
  required,
  disabled,
  fullWidth,
  className,
  style,
  shape = 'rounded',
  minRows = 3,
  value,
  defaultValue,
  onValueChange,
  top,
  bottom,
  showCount = false,
  maxLength,
  readOnly,
  ...rest
}: TextAreaProps) {
  const control = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useFieldText(control, value, defaultValue);
  return (
    <Field
      {...{ label, hideLabel, description, error, required, disabled, fullWidth, className, style }}
      count={showCount && maxLength !== undefined ? `${text.length} / ${maxLength}` : undefined}
    >
      <div
        className={`${fieldStyles.box} ${styles.box}`}
        data-shape={shape}
        style={{ '--text-area-min-rows': minRows } as CSSProperties}
        onMouseDown={(event) => focusControl(event, control)}
      >
        {top && <div className={`${styles.slot} ${styles.top}`}>{top}</div>}
        {/* Base UI types its control as an <input>, but passes every prop on to the element in `render`. */}
        <BaseField.Control
          {...(rest as unknown as ComponentPropsWithRef<typeof BaseField.Control>)}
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
          render={<textarea ref={control} rows={minRows} {...invalidProps(error)} />}
        />
        {bottom && <div className={`${styles.slot} ${styles.bottom}`}>{bottom}</div>}
      </div>
    </Field>
  );
}
