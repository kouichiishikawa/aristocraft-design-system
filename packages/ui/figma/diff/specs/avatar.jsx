import { Check } from 'lucide-react';
import { Avatar, AvatarGroup } from '../../../src/index.ts';
import { COUNT } from './label.jsx';
import { FRAME_ONLY, SIZE, lower, nested } from './shared.js';

const PHOTO = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>";
const CUT = '切り抜きの形。コードは同じ所を放射状のグラデーションで抜く。画像で比べる';
const SAMPLE = '見本の絵';
const cuts = Object.fromEntries(['', '/Stack Cut', '/Status Cut', '/Icon Badge Cut', '/Count Cut', '/Count Cut/One', '/Count Cut/Wide'].map((k) => [`Face/Mask${k}`, { skip: CUT }]));
const AVATAR = {
  '': { at: '' }, Face: { at: '.Avatar-face', omit: Object.fromEntries(['塗り', '塗りの変数', '角丸', '線'].map((k) => [k, 'Figmaでは中のFallbackにある。そこで比べる'])) }, ...cuts,
  'Face/Fallback': { at: '.Avatar-face' },
  'Face/Fallback/Initials': { at: '.Avatar-fallback:not(:has(svg))' },
  'Face/Fallback/Icon': { at: '.Avatar-fallback svg' },
  'Face/Image': { at: '.Avatar-image', omit: { 塗り: SAMPLE, 塗りの変数: SAMPLE, 角丸: 'コードは外側のFaceが角を切り取る', 角のなめらかさ: 'コードは外側のFaceが角を切り取る', 角丸の変数: 'コードは外側のFaceが角を切り取る' } },
  ...Object.fromEntries(['Body', 'Neck', 'Head', 'Hair'].map((k) => [`Face/Image/${k}`, { skip: SAMPLE }])),
  Status: { at: '.Avatar-status' }, 'Status/Dot': { at: '.Avatar-status circle', svg: true, omit: { 角丸: '丸の図形', 幅の変数: 'SVGの中の図形。外側のStatusで比べる', 高さの変数: 'SVGの中の図形。外側のStatusで比べる' } },
  'Icon Badge': { at: '.Avatar-badge' }, 'Icon Badge/Icon': { at: '.Avatar-badge svg' },
  ...nested('Count', '.BadgeCount-count', { ...COUNT, '': { at: '', omit: { 間隔の変数: '中の文字が1つなので、間隔は効かない' } } }),
};
const inSvg = { 幅の変数: 'SVGの中の図形で、大きさはコードの数値', 高さの変数: 'SVGの中の図形で、大きさはコードの数値', 角丸: '丸の図形', 線の太さの変数: 'SVGの中の図形で、太さはコードの数値' };
/** Avatar Status and Avatar Icon Badge have no component of their own in the code: they are looked at in an Avatar of this size. */
const STATUS_IN = { Small: 'xs', Medium: 'md', Large: 'xl', 'Extra Large': 'xxl' };
const BADGE_IN = { Small: 'md', Medium: 'lg', Large: 'xl', 'Extra Large': 'xxl' };

export default {
  Avatar: {
    root: '.Avatar-avatar',
    configs: [{}, { switches: { 'Show Initials': false, 'Show Image': true } }, { switches: { 'Show Initials': false, 'Show Icon': true, 'Show Status': true } }, { switches: { 'Show Initials': false, 'Show Image': true, 'Show Icon Badge': true, 'Show Count': true } }],
    layers: AVATAR,
    render: ({ v, on, text }) => (
      <Avatar
        name={on('Show Icon') ? '' : '例'} initials={on('Show Icon') ? undefined : text('Face/Fallback/Initials')} src={on('Show Image') ? PHOTO : undefined} color={lower(v.Color)} size={SIZE[v.Size]} shape={lower(v.Shape)}
        {...(on('Show Status') ? { status: 'online' } : on('Show Icon Badge') ? { badgeIcon: Check } : {})} {...(on('Show Count') && { count: 3, countLabel: '例' })}
      />
    ),
    code: {
      component: 'Avatar', defaultsFrom: 'AvatarFace',
      props: { Color: 'color', Size: 'size', Shape: 'shape', Initials: 'initials', 'Show Image': 'src', 'Show Initials': 'initials', 'Show Icon': 'icon', 'Show Status': 'status', 'Show Icon Badge': 'badgeIcon', 'Show Count': 'count', 'Wide Count': 'count', Stacked: null },
    },
  },
  'Avatar Photo': { layers: {}, why: '見本の画像。コードでは使う側が `src` で渡すので、対応する部品が無い' },
  'Avatar Status': {
    root: '.Avatar-status',
    layers: {
      '': { at: '' }, Dot: { at: 'circle', svg: true, omit: inSvg }, Bar: { at: 'rect', svg: true, omit: inSvg }, Ring: { at: 'circle', svg: true, omit: inSvg },
      Moon: { at: 'path', svg: true, omit: inSvg }, 'Moon/Dot': { skip: '月の形を作る材料。できた形をMoonで比べる' }, 'Moon/Bite': { skip: '月の形を作る材料。できた形をMoonで比べる' },
    },
    render: ({ v }) => <Avatar name="例" size={STATUS_IN[v.Size]} status={lower(v.Status)} />,
    code: { component: 'Avatar', defaultsFrom: 'AvatarFace', props: { Status: 'status' }, inGroup: { Size: 'Avatarの `size` で決まる' } },
  },
  'Avatar Icon Badge': {
    root: '.Avatar-badge',
    layers: { '': { at: '' }, Icon: { at: 'svg' } },
    render: ({ v }) => <Avatar name="例" size={BADGE_IN[v.Size]} badgeIcon={Check} />,
    code: { component: 'Avatar', defaultsFrom: 'AvatarFace', props: {}, inGroup: { Size: 'Avatarの `size` で決まる' } },
  },
  'Avatar Group': {
    root: '.AvatarGroup-group',
    layers: {
      '': { at: '', tokens: { 間隔の変数: { at: 'li:nth-child(2)', css: 'marginLeft' } } }, Avatars: { skip: FRAME_ONLY },
      ...Object.assign({}, ...[1, 2, 3, 4].map((n) => nested(`Avatars/Avatar#${n}`, `li:nth-child(${n}) .Avatar-avatar`, AVATAR))),
      ...nested('Overflow', 'li:nth-child(5) .Avatar-avatar', AVATAR),
    },
    render: ({ v, text, main, shown }) => (
      <AvatarGroup
        label="例" size={SIZE[v.Size]}
        people={[1, 2, 3, 4, 5, 6, 7].map((n) => { const m = main(`Avatars/Avatar#${n}`) ?? {}; return { name: '例', color: lower(m.Color), initials: text(`Avatars/Avatar#${n}/Face/Fallback/Initials`), src: shown(`Avatars/Avatar#${n}/Face/Image`) ? PHOTO : undefined }; })}
      />
    ),
    code: { component: 'AvatarGroup', props: { Size: 'size', Avatars: 'people', 'Show Overflow': 'max' } },
  },
};
