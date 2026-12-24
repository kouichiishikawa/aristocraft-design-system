import styles from './Text.module.css';

/** Every Text Style in @aristocraft/tokens: `font.heading.md` is `heading-md`. */
export const TEXT_VARIANTS = [
  'display-sm', 'display-md', 'display-lg', 'display-xl', 'display-xxl',
  'heading-xs', 'heading-sm', 'heading-md', 'heading-lg', 'heading-xl', 'heading-xxl', 'heading-xxxl',
  'body-sm', 'body-md', 'body-lg', 'body-xl',
  'label-xs', 'label-sm', 'label-md', 'label-lg',
  'label-mono-xs', 'label-mono-sm', 'label-mono-md', 'label-mono-lg',
] as const;
export const HEADING_LEVELS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

export interface TextProps {
  text?: string;
  /** Look only. The heading level is set separately with `headingLevel`. */
  variant?: (typeof TEXT_VARIANTS)[number];
  /** Renders a heading of this level. Without it the text is a paragraph. */
  headingLevel?: (typeof HEADING_LEVELS)[number];
}

/** Catalog-only: @aristocraft/ui has no text component, and a message needs one to show headings and body copy. */
export function Text({ text, variant = 'body-md', headingLevel }: TextProps) {
  const Tag = headingLevel ?? 'p';
  return <Tag className={styles.text} data-variant={variant}>{text}</Tag>;
}
