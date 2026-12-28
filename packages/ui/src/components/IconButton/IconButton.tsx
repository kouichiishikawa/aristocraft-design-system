'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import type { LucideIcon } from 'lucide-react';
import type { AriaAttributes, ReactElement } from 'react';
import { Button, glyphSizeOf, type ButtonProps, type ButtonSize, type ButtonVariant } from '../Button/Button';
import { BrandIcon, type BrandName } from '../Icon/BrandIcon';
import { Icon } from '../Icon/Icon';
import { TooltipBase, useInsideTooltip, type TooltipSide } from '../Tooltip/TooltipBase';
import buttonStyles from '../Button/Button.module.css';
import styles from './IconButton.module.css';

export type IconButtonShape = 'rounded' | 'circle';

interface CommonProps {
  /** Accessible name, e.g. `Close`. Shown in a tooltip. With `pressed` it must stay the same in both states. */
  label: string;
  /** The looks of Button. `tertiary` (no fill until hovered) is the default. */
  variant?: ButtonVariant;
  /** Side of the square: sm 32px, md 40px, lg 48px. */
  size?: ButtonSize;
  /** `rounded` = the corners of Button, `circle` = radius.full. */
  shape?: IconButtonShape;
  /** The side of the tooltip that shows the name, or `false` for none: only where the name is already on the screen. */
  tooltip?: TooltipSide | false;
}

/** Exactly one of the two: a Lucide icon, or the logo of a service. */
type GlyphProps = { icon: LucideIcon; brand?: never } | { icon?: never; brand: BrandName };

type ActionProps = Omit<
  ButtonProps,
  keyof CommonProps | 'aria-label' | 'children' | 'iconBefore' | 'iconAfter' | 'fullWidth' | 'render' | 'nativeButton'
> & { href?: never; render?: never; external?: never; externalLabel?: never };

type LinkProps = Omit<useRender.ComponentProps<'a'>, 'aria-label' | 'children' | 'href'> & {
  /** Makes it a link, drawn as `<a>`. A link cannot be pressed, disabled or loading. */
  href: string;
  /** Another site, in a new tab: adds target, rel and `externalLabel`. */
  external?: boolean;
  /** Read after the label of an external link, e.g. `（新しいタブで開く）`. */
  externalLabel?: string;
  pressed?: never;
  disabled?: never;
  loading?: never;
};

export type IconButtonProps = CommonProps & GlyphProps & (ActionProps | LinkProps);

/**
 * Button with an icon only. Colors, states and the Spinner come from Button; this adds the square, the circle and
 * the name. For a router's link add `render={<NextLink href="…" />}` next to `href`.
 */
export function IconButton({
  label,
  variant = 'tertiary',
  size = 'md',
  shape = 'rounded',
  icon,
  brand,
  tooltip = 'top',
  externalLabel = '(opens in a new tab)',
  className,
  ...rest
}: IconButtonProps) {
  const insideTooltip = useInsideTooltip();
  const glyphProps = { size: glyphSizeOf(size), className: buttonStyles.glyph };
  const glyph = icon ? <Icon icon={icon} {...glyphProps} /> : <BrandIcon brand={brand!} label="" {...glyphProps} />;
  const shared = { variant, size, shape, glyph, className: className ? `${styles.iconButton} ${className}` : styles.iconButton };

  const isLink = rest.href !== undefined;
  const name = isLink && rest.external ? `${label} ${externalLabel}` : label;
  const element = isLink ? (
    <IconLink {...shared} {...rest} name={name} />
  ) : (
    <Button {...rest} variant={variant} size={size} data-shape={shape} className={shared.className} aria-label={label}>
      {!rest.loading && glyph}
    </Button>
  );
  if (insideTooltip) return element;
  return (
    <TooltipBase content={name} side={tooltip || undefined} disabled={tooltip === false || takesNoFocus(rest) || opensSomething(rest)}>
      {element}
    </TooltipBase>
  );
}

/** React gives a disabled `<button>` no mouse events either. So the name is not left behind when the button turns disabled. */
const takesNoFocus = ({ disabled, focusableWhenDisabled }: { disabled?: boolean; focusableWhenDisabled?: boolean }) =>
  Boolean(disabled) && !focusableWhenDisabled;

/** While its menu or dialog is open, the name would cover it. A button that only unfolds a part of the page keeps it. */
function opensSomething({ 'aria-haspopup': popup, 'aria-expanded': expanded }: AriaAttributes) {
  return Boolean(popup) && popup !== 'false' && String(expanded) === 'true';
}

type IconLinkProps = Omit<LinkProps, 'externalLabel'> & Required<Omit<CommonProps, 'label' | 'tooltip'>> & { name: string; glyph: ReactElement };

/** A plain `<a>`: Button would give it role="button" (ADR 0002). */
function IconLink({
  name,
  variant,
  size,
  shape,
  glyph,
  external = false,
  className,
  render,
  ...rest
}: IconLinkProps) {
  const ownProps = {
    className: `${buttonStyles.button} ${className}`,
    'data-variant': variant,
    'data-size': size,
    'data-shape': shape,
    'aria-label': name,
    ...(external && { target: '_blank', rel: 'noopener noreferrer' }),
    children: glyph,
  };
  return useRender({ defaultTagName: 'a', render, props: mergeProps<'a'>(ownProps, rest) });
}
