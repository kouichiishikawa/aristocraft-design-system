'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Icon } from '../Icon/Icon';
import styles from './Link.module.css';
import { usePen } from './pen';

export type LinkVariant = 'default' | 'subtle' | 'standalone';

export interface LinkProps extends useRender.ComponentProps<'a'> {
  /**
   * `default` = inside running text (always underlined), `subtle` = footers and metadata (underlined on hover),
   * `standalone` = alone outside a paragraph, with an arrow after the text.
   */
  variant?: LinkVariant;
  /** Another site, in a new tab: adds target, rel, the diagonal arrow and `externalLabel`. */
  external?: boolean;
  /** Read after the text of an external link, e.g. `（新しいタブで開く）`. Not shown. */
  externalLabel?: string;
}

/**
 * Text link. The font comes from the surrounding text, so there is no size prop. For an action use Button.
 * Pass a router's link with `render={<NextLink href="…" />}`.
 */
export function Link({
  variant = 'default',
  external = false,
  externalLabel = '(opens in a new tab)',
  render,
  children,
  ...rest
}: LinkProps) {
  const pen = usePen();
  const arrow = external ? ArrowUpRight : variant === 'standalone' ? ArrowRight : undefined;
  const ownProps = {
    className: styles.link,
    'data-variant': variant,
    ...(external && { target: '_blank', rel: 'noopener noreferrer' }),
    children: (
      <>
        {/* The underline is on this span, not on the <a>, so that it never runs under the arrow. */}
        <span ref={pen.label} className={styles.label}>{children}</span>
        {arrow && <span className={styles.arrow} aria-hidden="true"><Icon icon={arrow} className={styles.glyph} /></span>}
        {external && <span className={styles.visuallyHidden}>{` ${externalLabel}`}</span>}
        <svg ref={pen.svg} className={styles.pen} aria-hidden="true" focusable="false"><path /></svg>
      </>
    ),
  };
  return useRender({ defaultTagName: 'a', render, props: mergeProps<'a'>(ownProps, rest) });
}
