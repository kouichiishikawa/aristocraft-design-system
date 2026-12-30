'use client';

import { DirectionProvider, type TextDirection } from '@base-ui/react/direction-provider';
import { Radio as BaseRadio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import type { LucideIcon } from 'lucide-react';
import { useRef, useState, type ComponentPropsWithRef } from 'react';
import { useSlide } from '../../styles/useSlide';
import { Icon } from '../Icon/Icon';
import { TooltipProvider } from '../Tooltip/Tooltip';
import { TooltipBase, type TooltipSide } from '../Tooltip/TooltipBase';
import styles from './SegmentedControl.module.css';

export type SegmentedControlSize = 'sm' | 'md' | 'lg';
export type SegmentedControlShape = 'rounded' | 'pill';

export interface SegmentedControlOption {
  value: string;
  /** One word or two. With `iconOnly` it is read by screen readers and shown in a tooltip. */
  label: string;
  /** An icon from `lucide-react` before the label. Give it to all options or to none. */
  icon?: LucideIcon;
  /** Shown, but it cannot be chosen. */
  disabled?: boolean;
}

interface CommonProps
  extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onChange' | 'role' | 'aria-label' | 'aria-labelledby'> {
  /** What is chosen here, e.g. `テーマ`. Not shown: screen readers read it before the option. */
  label: string;
  /** The `value` of the chosen option. Always one of `options`. */
  value?: string;
  /** Without `value`: what is chosen at first. Left out, it is the first option that can be chosen. */
  defaultValue?: string;
  /** Not called when the chosen option is pressed again: one is always chosen. */
  onValueChange?: (value: string) => void;
  /** Height: sm 32px, md 40px, lg 48px, the same as Button. */
  size?: SegmentedControlSize;
  /** `rounded` = the corners of Button, `pill` = semicircular ends. */
  shape?: SegmentedControlShape;
  /** As wide as the parent, with options of equal width. */
  fullWidth?: boolean;
  disabled?: boolean;
}

type OptionsProps =
  | { /** Two to four. With more, use Select. */ options: readonly SegmentedControlOption[]; iconOnly?: false; tooltip?: never }
  | {
      options: readonly (SegmentedControlOption & { icon: LucideIcon })[];
      /** Shows only the icons, for icons that everyone knows. */
      iconOnly: true;
      /** The side of the tooltip that shows the label. */
      tooltip?: TooltipSide;
    };

export type SegmentedControlProps = CommonProps & OptionsProps;

/**
 * Chooses one of two to four options, and the change shows at once: a theme, or how a list is shown. In a form, use
 * RadioGroup or Select. `ref` and every prop that is not listed go to the root.
 */
export function SegmentedControl({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  size = 'md',
  shape = 'rounded',
  iconOnly = false,
  tooltip,
  fullWidth = false,
  disabled = false,
  className,
  ...rest
}: SegmentedControlProps) {
  const [own, setOwn] = useState(() => defaultValue ?? options.find((option) => !option.disabled)?.value);
  const current = value ?? own;
  const root = useRef<HTMLDivElement>(null);
  useSlide(root, current);
  // Base UI does not look at `dir`. Read when the focus arrives, which is before any arrow key.
  const [direction, setDirection] = useState<TextDirection>('ltr');
  const readDirection = () => setDirection(getComputedStyle(root.current!).direction as TextDirection);

  const items = options.map((option) => {
    const item = (
      <BaseRadio.Root
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        nativeButton // a <label> around the whole control would otherwise rename every option
        render={<button type="button" />}
        className={styles.item}
        aria-label={iconOnly ? option.label : undefined}
      >
        <span className={styles.surface} data-surface="" />
        {option.icon && <Icon icon={option.icon} size={size === 'lg' ? 'md' : 'sm'} className={styles.glyph} />}
        {!iconOnly && <span className={styles.label}>{option.label}</span>}
      </BaseRadio.Root>
    );
    if (!iconOnly) return item;
    return (
      <TooltipBase key={option.value} content={option.label} side={tooltip} disabled={disabled || option.disabled}>
        {item}
      </TooltipBase>
    );
  });

  return (
    <DirectionProvider direction={direction}>
      <BaseRadioGroup<string | null>
        {...rest}
        render={<div ref={root} onFocusCapture={readDirection} />}
        aria-label={label}
        value={current ?? null}
        onValueChange={(next) => {
          setOwn(next!);
          onValueChange?.(next!);
        }}
        disabled={disabled}
        form="" // belongs to no form: a form reset would change the hidden inputs, but not what is shown
        className={className ? `${styles.root} ${className}` : styles.root}
        data-size={size}
        data-shape={shape}
        data-icon-only={iconOnly ? '' : undefined}
        data-full-width={fullWidth ? '' : undefined}
      >
        {iconOnly ? <TooltipProvider>{items}</TooltipProvider> : items}
      </BaseRadioGroup>
    </DirectionProvider>
  );
}
