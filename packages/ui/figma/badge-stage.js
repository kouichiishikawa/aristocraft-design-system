// Prints the `use_figma` script that builds, on the "Badge" page, the Badge set (Status 5 × Emphasis 2 × Size 2 = 20
// variants) and the separate Badge Count component.
//   node figma/badge-stage.js → use_figma, then node figma/badge-doc-stage.js → use_figma
//   node figma/badge-stage.js --radius → only bind the corners of the existing set to RADIUS (after editing it)
// Existing components are updated in place and keep their ids (lib/label-set.js), so the page is only laid out again when variants
// change.
// Design: docs/components/badge.md. Every value is bound to a variable or Text Style.
import { SIZE_WORDS, figmaName } from '@aristocraft/tokens/figma-name';
import { FIND_SET_LIB, LABEL_SET_LIB } from './lib/label-set.js';

const RADIUS = 'dimension.radius.100'; // the one place to change the Badge corner (4px)

const status = (s, bold = 'color.text.inverse') => ({ subtle: [`color.background.status.${s}.subtle`, `color.text.status.${s}.bold`], bold: [`color.background.status.${s}.bold`, bold] });
const STATUSES = {
  // subtle is one step stronger than neutral.default, like Tag: neutral.default is 1.06:1 against the dark page
  neutral: { subtle: ['color.background.neutral.default.hovered', 'color.text.default'], bold: ['color.background.neutral.bold', 'color.text.inverse'], glyph: 'Icon/Clock' },
  success: { ...status('success'), glyph: 'Icon/Circle Check' },
  warning: { ...status('warning', 'color.text.static.black'), glyph: 'Icon/Triangle Alert' }, // the bold fill is a light yellow in both modes
  error: { ...status('error'), glyph: 'Icon/Circle Alert' },
  info: { ...status('info'), glyph: 'Icon/Info' },
};
// md first: Figma takes the top-left variant as the default
const SIZES = {
  md: { height: 'dimension.size.600', pad: 'dimension.space.200' },
  sm: { height: 'dimension.size.500', pad: 'dimension.space.150' },
};
const names = (o) => Object.fromEntries(Object.entries(o).map(([k, token]) => [k, figmaName(token)]));
const common = { style: 'font.label.sm' };
const BADGE = {
  page: 'Badge', name: 'Badge', label: 'Badge', gap: figmaName('dimension.space.100'), radius: figmaName(RADIUS), smoothing: 0.6,
  icons: true, remove: false, variant: 'Status={group}, Emphasis={col}, Size={size}',
  sizes: Object.fromEntries(Object.entries(SIZES).map(([k, s]) => [SIZE_WORDS[k], { ...names({ ...s, ...common }), icon: SIZE_WORDS.xs }])),
  groups: Object.entries(STATUSES).map(([k, s]) => ({ name: figmaName(k), glyph: s.glyph, cols: { Subtle: s.subtle.map((t) => figmaName(t)), Bold: s.bold.map((t) => figmaName(t)) } })),
  grid: { colW: 160, rowH: 48, pad: 32, groupGap: 16 }, // badge-doc-stage.js uses the same numbers
  description: '公開中・失敗などの状態を示す。押せない。色だけに頼らず、必ず文字を入れる。Statusは5（既定はNeutral）、EmphasisはSubtle（既定）/ Bold、SizeはSmall 20 / Medium 24（既定はMedium）。分類にはTag、件数にはBadge Countを使う。実装: <Badge status emphasis size iconBefore>',
};
const COUNT = {
  page: 'Badge', name: 'Badge Count', label: '3', gap: BADGE.gap, radius: figmaName('dimension.radius.full'), smoothing: 0, icons: false, remove: false, variant: null,
  sizes: { Small: names({ height: 'dimension.size.500', minWidth: 'dimension.size.500', pad: 'dimension.space.150', ...common }) },
  groups: [{ name: 'Count', cols: { Default: STATUSES.error.bold.map((t) => figmaName(t)) } }],
  description: '未読数などの件数を示す赤いpill。99を超えたら「99+」と書く。押せない。実装: <BadgeCount count label>（labelは読み上げ用で、何の件数かを書く）',
};
const rebind = `${FIND_SET_LIB}
const name = ${JSON.stringify(BADGE.radius)}, radius = (await figma.variables.getLocalVariablesAsync()).find((x) => x.name === name);
if (!radius) throw new Error('variable missing: ' + name);
const set = await findLabelSet(${JSON.stringify({ name: BADGE.name, variant: BADGE.variant })});
if (!set) throw new Error('Badge set missing: run figma/badge-stage.js first');
for (const c of set.children) for (const k of ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius']) c.setBoundVariable(k, radius);
return { rebound: set.children.length, id: set.id, name: set.name };`;

process.stdout.write(process.argv.includes('--radius')
  ? rebind
  : `${LABEL_SET_LIB}\nreturn await buildLabelSets(${JSON.stringify([BADGE, COUNT])});`);
