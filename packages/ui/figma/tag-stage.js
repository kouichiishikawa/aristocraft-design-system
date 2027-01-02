// Prints the `use_figma` script that builds the Tag set on the "Tag" page: Color 13 × Size 2 × State 3 = 78 variants.
//   node figma/tag-stage.js → use_figma, then node figma/tag-doc-stage.js → use_figma
// An existing set is updated in place and keeps its ids (lib/label-set.js), so the page is only laid out again when variants change.
// Design: docs/components/tag.md. Every value is bound to a variable or Text Style.
import { SIZE_WORDS, figmaName } from '@aristocraft/tokens/figma-name';
import { LABEL_SET_LIB } from './lib/label-set.js';

const HUES = ['blue', 'sky', 'cyan', 'teal', 'green', 'lime', 'amber', 'orange', 'red', 'pink', 'purple', 'violet'];
// [fill, hovered fill, text]. Neutral starts one step stronger (approved 2026-12-24): neutral.default is 1.06:1 against the
// dark page and disappears. The accent text is the bold step: it keeps 4.5:1 on the hovered fill too (the pressed fill does not, so
// pressed looks the same as hovered in code and is not a variant here).
const COLORS = {
  neutral: ['color.background.neutral.default.hovered', 'color.background.neutral.default.pressed', 'color.text.default'],
  ...Object.fromEntries(HUES.map((h) => [h, [`color.background.accent.${h}.default`, `color.background.accent.${h}.default.hovered`, `color.text.accent.${h}.bold`]])),
};
// pad = the side of the label. An icon or the × keeps 4px less: it is 16 / 12 wide in a slot of 12 / 8 (lib/slot.js, DEV-1402).
// md first: Figma takes the top-left variant as the default
const SIZES = {
  md: { height: 'dimension.size.800', pad: 'dimension.space.400', style: 'font.label.md', slot: 'dimension.space.300' },
  sm: { height: 'dimension.size.600', pad: 'dimension.space.300', style: 'font.label.sm', slot: 'dimension.space.200' },
};
const ICONS = { md: SIZE_WORDS.sm, sm: SIZE_WORDS.xs }; // 16 / 12

const names = (o) => Object.fromEntries(Object.entries(o).map(([k, token]) => [k, figmaName(token)]));
const SPEC = {
  page: 'Tag', name: 'Tag', label: 'Tag', gap: figmaName('dimension.space.100'), radius: figmaName('dimension.radius.full'), smoothing: 0,
  icons: true, remove: true, variant: 'Color={group}, Size={size}, State={col}', ringCol: 'Focused',
  sizes: Object.fromEntries(Object.entries(SIZES).map(([k, s]) => [SIZE_WORDS[k], { ...names(s), icon: ICONS[k] }])),
  groups: Object.entries(COLORS).map(([k, [fill, hovered, text]]) => {
    const rest = [figmaName(fill), figmaName(text)];
    return { name: figmaName(k), glyph: 'Icon/Tag', cols: { Default: rest, Hovered: [figmaName(hovered), rest[1]], Focused: rest } };
  }),
  grid: { colW: 160, rowH: 48, pad: 32, groupGap: 16 }, // tag-doc-stage.js uses the same numbers
  description: '作品の分野や記事のカテゴリを示す。色は分類の見分けに使い、意味を持たせない（状態はBadge）。Colorは13（既定はNeutral）、SizeはSmall 24 / Medium 32（既定はMedium）。StateのHoveredとFocusedはリンクにしたときだけ使う。Removeは×で外せるとき。選んで絞り込む用途には使わない。実装: <Tag color size iconBefore href onRemove>',
};
process.stdout.write(`${LABEL_SET_LIB}\nreturn await buildLabelSets([${JSON.stringify(SPEC)}]);`);
