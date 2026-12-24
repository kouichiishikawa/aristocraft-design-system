'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button, glyphSizeOf, type ButtonProps, type ButtonSize, type ButtonVariant } from '../Button/Button';
import { BrandIcon, type BrandName } from '../Icon/BrandIcon';
import { Icon } from '../Icon/Icon';
import buttonStyles from '../Button/Button.module.css';
import styles from './IconButton.module.css';

export type IconButtonShape = 'rounded' | 'circle';

interface CommonProps {
  /** Accessible name, e.g. `Close`. Not shown. With `pressed` it must stay the same in both states. */
  label: string;
  /** The looks of Button. `tertiary` (no fill until hovered) is the default. */
  variant?: ButtonVariant;
  /** Side of the square: sm 32px, md 40px, lg 48px. */
  size?: ButtonSize;
  /** `rounded` = the corners of Button, `circle` = radius.full. */
  shape?: IconButtonShape;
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
  className,
  ...rest
}: IconButtonProps) {
  const glyphProps = { size: glyphSizeOf(size), className: buttonStyles.glyph };
  const glyph = icon ? <Icon icon={icon} {...glyphProps} /> : <BrandIcon brand={brand!} label="" {...glyphProps} />;
  const shared = { variant, size, shape, label, glyph, className: className ? `${styles.iconButton} ${className}` : styles.iconButton };

  if (rest.href !== undefined) return <IconLink {...shared} {...rest} />;
  return (
    <Button {...rest} variant={variant} size={size} data-shape={shape} className={shared.className} aria-label={label}>
      {!rest.loading && glyph}
    </Button>
  );
}

type IconLinkProps = LinkProps & Required<CommonProps> & { glyph: ReactElement };

/** A plain `<a>`: Button would give it role="button" (ADR 0002). */
function IconLink({
  label,
  variant,
  size,
  shape,
  glyph,
  external = false,
  externalLabel = '(opens in a new tab)',
  className,
  render,
  ...rest
}: IconLinkProps) {
  const ownProps = {
    className: `${buttonStyles.button} ${className}`,
    'data-variant': variant,
    'data-size': size,
    'data-shape': shape,
    'aria-label': external ? `${label} ${externalLabel}` : label,
    ...(external && { target: '_blank', rel: 'noopener noreferrer' }),
    children: glyph,
  };
  return useRender({ defaultTagName: 'a', render, props: mergeProps<'a'>(ownProps, rest) });
}
