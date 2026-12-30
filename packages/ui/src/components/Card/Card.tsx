import type { ComponentProps, ReactNode } from 'react';
import styles from './Card.module.css';

export type CardVariant = 'plain' | 'outlined' | 'elevated' | 'cover';
export type CardOrientation = 'auto' | 'vertical' | 'horizontal';
export type CardRatio = '4/3' | '16/9' | '1/1';

interface CardBaseProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  /** Plain text. With `href` it is the link of the whole card. */
  title: string;
  /** The level of the title in the page: 3 = `<h3>`. The look stays the same. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Makes the whole card clickable. Without it the card does not react to the pointer. */
  href?: string;
  /** The picture. It fills its area and is cropped, never stretched. On `cover` it is painted five times (see card.md). */
  media: ReactNode;
  /** Under the title: a sentence or two. */
  children?: ReactNode;
  /** The last row: a year, Tags, a Button. Buttons here stay clickable on their own. */
  footer?: ReactNode;
  /** `auto` = side by side from 480px, by the width of the card itself. On `cover` it changes only the ratio: 3:4 or 16:9. */
  orientation?: CardOrientation;
}

/** `top` belongs to `cover` and `ratio` to the others, so the wrong pair is a type error. */
export type CardProps = CardBaseProps & (
  | { variant?: 'plain' | 'outlined' | 'elevated'; /** Of the picture. */ ratio?: CardRatio; top?: never }
  | { variant: 'cover'; /** Over the top of the picture: a name, an IconButton. */ top?: ReactNode; ratio?: never }
);

/** From the weakest blur to the strongest. The values are in the CSS. */
const BLUR_STEPS = [1, 2, 3, 4];

/**
 * A work or a piece of music in a list. It takes the width of the place it is put in; how many stand in a row is up to the page.
 * No JavaScript runs in the browser for it.
 */
export function Card({
  variant = 'plain', title, headingLevel = 3, href, media, top, children, footer,
  orientation = 'auto', ratio = '4/3', className, ...rest
}: CardProps) {
  const Heading = `h${headingLevel}` as const;
  const cover = variant === 'cover';
  // On the picture everything takes the colors of the dark theme, whatever the page has. Not on the surface: the focus ring
  // is drawn on the page.
  const onPicture = cover ? { 'data-theme': 'dark' } : undefined;
  const picture = <div className={styles.media}><div className={styles.picture}>{media}</div></div>;
  return (
    <div
      {...rest}
      className={className ? `${styles.card} ${className}` : styles.card}
      data-variant={variant}
      data-orientation={orientation}
      data-ratio={cover ? undefined : ratio}
    >
      <div className={styles.surface}>
        {cover ? (
          <div className={styles.backdrop} {...onPicture}>
            {/* The copies come before the picture itself, so a ref inside `media` ends up on the real one. */}
            {BLUR_STEPS.map((step) => (
              <div key={step} className={styles.blur} data-step={step} aria-hidden="true" inert>{picture}</div>
            ))}
            {picture}
            <div className={styles.scrim} />
            {top && <div className={styles.topScrim} />}
          </div>
        ) : picture}
        {cover && top && <div className={styles.top} {...onPicture}>{top}</div>}
        <div className={styles.text} {...onPicture}>
          <div className={styles.body}>
            <Heading className={styles.title}>
              {href === undefined ? title : <a className={styles.link} href={href}>{title}</a>}
            </Heading>
            {children && <div className={styles.content}>{children}</div>}
          </div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      </div>
    </div>
  );
}
