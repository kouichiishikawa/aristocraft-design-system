'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { useRef, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import { useChoiceValue, useResetTo } from '../Checkbox/useChoice';
import { SupportText } from '../TextField/Field';
import styles from './Switch.module.css';

export type SwitchSize = 'sm' | 'md';

interface SwitchOwnProps {
  /** Always required: the name of the setting. Do not change it with the value. It can hold a link: pressing the link does not switch. */
  label: ReactNode;
  /** A second line below the label. */
  description?: ReactNode;
  /** The track: sm 40×24px with 14px text, md 48×28px with 16px text. */
  size?: SwitchSize;
  checked?: boolean;
  defaultChecked?: boolean;
  /** The setting takes effect here, at once. */
  onCheckedChange?: (checked: boolean) => void;
  /** Shown but fixed: it takes the focus, and the form sends it. */
  readOnly?: boolean;
  /** No focus, and the form does not send it. */
  disabled?: boolean;
  name?: string;
  /** What the form sends instead of `on`. Off sends nothing. */
  value?: string;
  /** For the outermost element. Every other prop goes to the element with the role. */
  className?: string;
  style?: CSSProperties;
}

export interface SwitchProps
  extends SwitchOwnProps,
    Omit<ComponentPropsWithRef<'span'>, keyof SwitchOwnProps | 'children' | 'role' | 'aria-checked'> {}

/** A setting that is on or off and takes effect at once. As wide as its parent: the text is at the start, the switch at the end. */
export function Switch({
  label,
  description,
  size = 'md',
  checked,
  defaultChecked = false,
  onCheckedChange,
  readOnly = false,
  disabled = false,
  name,
  value,
  className,
  style,
  ...rest
}: SwitchProps) {
  const root = useRef<HTMLDivElement>(null);
  const { current, reset, setOwn } = useChoiceValue(root, checked, defaultChecked);
  const input = useResetTo(current, reset);
  return (
    <BaseField.Root
      ref={root}
      disabled={disabled}
      className={className ? `${styles.root} ${className}` : styles.root}
      style={style}
      data-size={size}
    >
      <BaseField.Label className={styles.label}>
        <span className={styles.text}>{label}</span>
        <span className={styles.line}>
          <BaseSwitch.Root
            {...rest}
            checked={current}
            onCheckedChange={(next) => {
              setOwn(next);
              onCheckedChange?.(next);
            }}
            readOnly={readOnly}
            name={name}
            value={value}
            inputRef={input}
            className={styles.track}
          >
            <BaseSwitch.Thumb className={styles.thumb} />
          </BaseSwitch.Root>
        </span>
      </BaseField.Label>
      <SupportText description={description} className={styles.support} />
    </BaseField.Root>
  );
}
