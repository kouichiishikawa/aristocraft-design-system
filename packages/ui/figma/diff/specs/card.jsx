import { Card, Tag } from '../../../src/index.ts';
import { TAG } from './label.jsx';
import { FILLS, FRAME_ONLY, lower, nested } from './shared.js';

const FADE = '濃さの変わり方。Figmaは透け具合を変えるマスク、コードは `mask`。両方の絵を目で見て比べる（docs/components/card.md）';
const PICTURE = '見本の絵。差し替えて使う';
const BOX = '置き場所を決めるだけの枠。コードは、外の枠と1つの要素で持つ';
const SHADOW = '輪とカードは、コードでは1つの要素。影は「全体」の層で比べる';
const NOT_COVER = '.Card-card:not([data-variant="cover"]) > .Card-surface';
const picture = { at: ['.Card-backdrop > .Card-media', '.Card-surface > .Card-media'] };
/** The veil: the layer `Shade` has the color, the frame around it the place. Both are one element in the code. */
const veil = (path, at) => ({
  [path]: { skip: FRAME_ONLY },
  [`${path}/Mask`]: { skip: FADE },
  [`${path}/Shade`]: { at, omit: { ほかの見た目: FADE } },
});
const TEXT = {
  '': { at: '.Card-text' },
  Body: { at: '.Card-body' },
  'Body/Title': { at: '.Card-link', omit: { w: FILLS } },
  'Body/Content': { at: '.Card-content' },
  'Body/Content/説明を1〜2文で書きます。': { at: '.Card-content > p' },
  Footer: { at: '.Card-footer' },
  'Footer/2026年': { at: '.Card-footer > span:first-child' },
  ...nested('Footer/Tag', '.Card-footer > .Tag-tag', TAG),
};
const under = (path, layers) => Object.fromEntries(Object.entries(layers).map(([layer, rule]) => [layer ? `${path}/${layer}` : path, rule]));

export default {
  Card: {
    // Figma's Cover has a frame around its surface, so that the focus ring is not cut. The others are the surface themselves.
    root: '.Card-card',
    states: { Hovered: { '.Card-link': 'hover' }, Focused: { '.Card-link': 'focus focus-visible' } },
    configs: [{}, { switches: { 'Show Content': false } }, { switches: { 'Show Footer': false } }, { switches: { 'Show Top': true } }],
    layers: {
      '': { at: [NOT_COVER, ''] },
      'Media Area': picture,
      'Media Area/Media': { at: ['.Card-surface > .Card-media > .Card-picture'] },
      'Media Area/Media/Image': { skip: PICTURE },
      ...under('Text', TEXT),
      'Focus Ring': { at: '.Card-surface', ring: true, omit: { 影: SHADOW, 影の値: SHADOW } },
      Surface: { at: '.Card-card[data-variant="cover"] > .Card-surface' },
      'Surface/Media Area': picture,
      'Surface/Media Area/Media': { at: '.Card-backdrop > .Card-media > .Card-picture' },
      'Surface/Media Area/Media/Image': { skip: PICTURE },
      ...under('Surface/Text', TEXT),
      'Surface/Text/Blur': { skip: 'Figmaは背景のぼかし1枚、コードは絵のコピー4枚を下へ強くぼかす（docs/components/card.md）' },
      ...veil('Surface/Text/Scrim', '.Card-scrim'),
      'Surface/Top Area': { at: '.Card-top' },
      ...veil('Surface/Top Area/Top Scrim', '.Card-topScrim'),
      'Surface/Top Area/Top': { skip: BOX },
      'Surface/Top Area/Top/上の段': { at: '.Card-top > span' },
    },
    render: ({ v, on, text }) => {
      const path = v.Variant === 'Cover' ? 'Surface/Text' : 'Text';
      return (
        <Card
          variant={lower(v.Variant)} title={text(`${path}/Body/Title`)} href="#" media={<div />}
          footer={on('Show Footer') && <><span>{text(`${path}/Footer/2026年`)}</span><Tag size="sm">{text(`${path}/Footer/Tag/Label`)}</Tag></>}
          {...(on('Show Top') && { top: <span>{text('Surface/Top Area/Top/上の段')}</span> })}
        >
          {on('Show Content') && <p>{text(`${path}/Body/Content/説明を1〜2文で書きます。`)}</p>}
        </Card>
      );
    },
    code: {
      component: 'Card', states: {},
      props: { Variant: 'variant', Orientation: 'orientation', Title: 'title', Media: 'media', Content: 'children', 'Show Content': 'children', Footer: 'footer', 'Show Footer': 'footer', Top: 'top', 'Show Top': 'top' },
    },
  },
};
