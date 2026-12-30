import { createComponentImplementation } from '@a2ui/react';
import { Card } from '@aristocraft/ui';
import { CardApi } from './card-schemas';
import { renderChildren } from './children';
import text from './components/Text.module.css';
import { allowedHref, allowedSrc } from './href';

// The link is named by `title`, so there is no element for accessibilityRef. An address outside allowedHref leaves the card
// without a link, and one outside allowedSrc leaves it without the picture.
export const A2uiCard = createComponentImplementation(CardApi, ({ props, buildChild }) => {
  const src = allowedSrc(props.media.src);
  const shared = {
    className: text.slotColors,
    title: props.title ?? '', // the data may hold nothing yet
    headingLevel: props.headingLevel && (Number(props.headingLevel[1]) as 2 | 3 | 4 | 5 | 6),
    href: allowedHref(props.href),
    media: src && <img src={src} alt={props.media.alt ?? ''} />,
    children: renderChildren(props.children, buildChild),
    footer: renderChildren(props.footer, buildChild),
    orientation: props.orientation,
  };
  return props.variant === 'cover'
    ? <Card {...shared} variant="cover" top={renderChildren(props.top, buildChild)} />
    : <Card {...shared} variant={props.variant} ratio={props.ratio} />;
});
