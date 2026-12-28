import { ArrowRight } from 'lucide-react';
import { Badge, BadgeCount, Icon, Link, Spinner, Tag } from '../../../src/index.ts';
import { FRAME_ONLY, INHERITED, SIZE, lower } from './shared.js';

const labelLg = Object.fromEntries(['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing'].map((k) => [k, `var(--ac-font-label-lg-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)})`]));

export const TAG = {
  '': { at: '', tokens: { 左の余白の変数: { at: '.Tag-content', css: 'paddingLeft' }, 右の余白の変数: { at: ['.Tag-remove', '.Tag-content'], css: 'paddingRight' }, 間隔の変数: { at: '.Tag-content', css: 'columnGap' } } },
  'Icon Before': { at: '.Tag-content > svg' },
  Label: { at: '.Tag-content' },
  Remove: { at: '.Tag-remove svg' },
  'Focus Ring': { at: '', ring: true },
};
export const COUNT = { '': { at: '' }, Label: { at: '[aria-hidden]' } };
const DOTS = [1, 2, 3, 4, 5, 6, 7, 8];
const arrow = { at: '.Link-glyph' };

export default {
  Tag: {
    root: '.Tag-tag',
    states: { Hovered: { '.Tag-link': 'hover' }, Focused: { '.Tag-link': 'focus focus-visible' } },
    configs: [{}, { switches: { 'Icon Before': true, Remove: true } }],
    layers: TAG,
    render: ({ v, on, text }) => <Tag color={lower(v.Color)} size={SIZE[v.Size]} href="#" iconBefore={on('Icon Before') ? ArrowRight : undefined} onRemove={on('Remove') ? () => {} : undefined}>{text('Label')}</Tag>,
    code: { component: 'Tag', props: { Color: 'color', Size: 'size', 'Icon Before': 'iconBefore', Remove: 'onRemove', Label: 'children' }, states: {} },
  },
  Badge: {
    root: '.Badge-badge',
    configs: [{}, { switches: { 'Icon Before': true } }],
    layers: { '': { at: '' }, 'Icon Before': { at: 'svg' }, Label: { at: '' } },
    render: ({ v, on, text }) => <Badge status={lower(v.Status)} emphasis={lower(v.Emphasis)} size={SIZE[v.Size]} iconBefore={on('Icon Before') ? ArrowRight : undefined}>{text('Label')}</Badge>,
    code: { component: 'Badge', props: { Status: 'status', Emphasis: 'emphasis', Size: 'size', 'Icon Before': 'iconBefore', Label: 'children' } },
  },
  'Badge Count': {
    root: '.BadgeCount-count',
    layers: { ...COUNT, '': { at: '', omit: { 間隔の変数: '中の文字が1つなので、間隔は効かない' } } },
    render: ({ text }) => <BadgeCount count={Number(text('Label'))} label="例" />,
    code: { component: 'BadgeCount', props: { Label: 'count' } },
  },
  Link: {
    root: '.Link-link',
    around: labelLg, // Link takes the font of the text around it; Figma draws it in label.lg
    states: { Hovered: { '.Link-link': 'hover' }, Pressed: { '.Link-link': 'hover active' }, Focused: { '.Link-link': 'focus focus-visible' }, Visited: { '.Link-link': 'visited' } },
    configs: [{}, { switches: { External: true } }],
    layers: {
      '': { at: '', inline: true, tokens: { 間隔の変数: { at: '.Link-arrow', css: 'marginLeft' } } },
      Label: { at: '.Link-label' },
      External: arrow,
      'Arrow Slot': { skip: FRAME_ONLY },
      'Arrow Slot/Arrow': arrow,
      'Arrow Slot/External': arrow,
      'Focus Ring': { at: '', ring: true, inline: true },
    },
    render: ({ v, on, text }) => <Link href="#" variant={lower(v.Variant)} external={on('External')}>{text('Label')}</Link>,
    code: { component: 'Link', props: { Variant: 'variant', External: 'external', Label: 'children' }, states: {} },
  },
  Icon: {
    root: 'svg',
    layers: { '': { at: '' }, Glyph: { at: '', omit: { アイコンの色: INHERITED, アイコンの色の変数: INHERITED } } },
    render: ({ v }) => <Icon icon={ArrowRight} size={SIZE[v.Size]} />,
    code: { component: 'Icon', props: { Size: 'size', Glyph: 'icon' } },
  },
  Spinner: {
    root: '.Spinner-spinner',
    layers: {
      '': { at: '' },
      ...Object.fromEntries(DOTS.map((n) => [`Dot ${n}`, { at: `.Spinner-dot:nth-child(${n})`, center: true, dim: '::before', omit: { 塗り: INHERITED, 塗りの変数: INHERITED, 角丸: '丸の図形。コードは角丸50%' } }])),
    },
    render: ({ v }) => <Spinner size={SIZE[v.Size]} />,
    code: { component: 'Spinner', props: { Size: 'size' } },
  },
};
