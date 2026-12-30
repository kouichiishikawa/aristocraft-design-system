import { ArrowRight } from 'lucide-react';
import { Button, Menu } from '../../../src/index.ts';
import { FILLS, FRAME_ONLY, SAMPLE_WIDTH, SIZE, nested } from './shared.js';

const nothing = () => {};
const ITEM = {
  '': { at: '', line: '::before', omit: { 幅の変数: SAMPLE_WIDTH } }, // the ring
  Row: { at: '.Menu-row' },
  'Row/Icon Box': { skip: FRAME_ONLY }, 'Row/Icon Box/Icon': { at: '.Menu-icon:first-child svg' },
  'Row/Text': { at: '.Menu-text' },
  'Row/Text/Label': { at: '[id$=label]' },
  'Row/Text/Description': { at: '.Menu-description' },
  'Row/Shortcut Box': { skip: FRAME_ONLY }, 'Row/Shortcut Box/Shortcut': { at: '.Menu-shortcut' },
  'Row/Check Slot': { skip: FRAME_ONLY }, 'Row/Check Slot/Check': { at: '.Menu-check svg' },
  'Row/Arrow Box': { skip: FRAME_ONLY }, 'Row/Arrow Box/Arrow': { at: '.Menu-icon:last-child svg' },
};
// Figma puts a thin box in a frame with padding. The code draws a border with a margin around it.
const LINE = { '': { skip: FRAME_ONLY }, Line: { at: '', bar: true, tokens: { 高さの変数: { at: '', css: 'borderTopWidth' } } } };
const ALONE = { ...LINE, Line: { ...LINE.Line, omit: { x: FRAME_ONLY, y: FRAME_ONLY } } };
const FIRST = '.Menu-popup .Menu-item', LAST = '.Menu-popup .Menu-item:last-child';
const CLICK = ['click', '{case} button'], AWAY = [CLICK, ['hover', LAST]];
// The keyboard reaches the item to look at last, so the ring is on it.
const KEYS = [...AWAY, ['press', LAST, 'ArrowUp']];

const itemOf = ({ v, on, text }) => {
  const look = {
    label: text('Row/Text/Label'), disabled: v.State.startsWith('Disabled'), icon: on('Show Icon') ? ArrowRight : undefined,
    description: on('Show Description') ? text('Row/Text/Description') : undefined,
  };
  if (v.Type === 'Submenu') return { ...look, items: [{ label: '例', onSelect: nothing }] };
  const shortcut = on('Show Shortcut') ? text('Row/Shortcut Box/Shortcut') : undefined;
  if (v.Type === 'Check') return { ...look, shortcut, checked: on('Checked'), onCheckedChange: nothing };
  return { ...look, shortcut, danger: v.Type === 'Danger', onSelect: nothing };
};
/** A menu is as wide as its longest item. Here it gets the width of the sample in Figma: 240, or 240 for the items in it. */
const open = (v, items, width = 248) => (
  <>
    <style>{`.Menu-popup:not([data-nested]) { width: ${width}px !important; }`}</style>
    <Menu size={SIZE[v.Size]} trigger={<Button>例</Button>} items={items} />
  </>
);
const OTHER = { label: 'ほか', onSelect: nothing };

export default {
  'Menu Item': {
    scope: 'page', root: '.Menu-item',
    steps: { '*': AWAY, Highlighted: [...AWAY, ['hover', FIRST]], Focused: KEYS, 'Disabled Focused': KEYS },
    configs: [{}, { switches: { 'Show Icon': true, 'Show Description': true, 'Show Shortcut': true } }, { switches: { 'Show Icon': true, 'Show Description': true } }, { switches: { Checked: false }, only: ['Row', 'Row/Text'] }],
    layers: ITEM, render: (c) => open(c.v, [itemOf(c), OTHER]),
    code: {
      component: 'Menu', also: 'MenuItem',
      props: { Size: 'size', Type: null, Label: 'label', Description: 'description', Shortcut: 'shortcut', 'Show Icon': 'icon', 'Show Description': 'description', 'Show Shortcut': 'shortcut', Checked: 'checked' },
      states: { Highlighted: null, Disabled: 'disabled', 'Disabled Focused': 'disabled' },
    },
  },
  'Menu Group Label': {
    scope: 'page', root: '.Menu-heading', steps: { '*': AWAY },
    layers: { '': { at: '', omit: { 幅の変数: SAMPLE_WIDTH } }, Label: { at: '', omit: { w: FILLS } } },
    render: ({ v, text }) => open(v, [{ heading: text('Label'), items: [OTHER] }]),
    code: { component: 'Menu', also: 'MenuGroup', props: { Size: 'size', Label: 'heading' } },
  },
  'Menu Divider': {
    scope: 'page', root: '.Menu-divider', steps: { '*': AWAY },
    layers: ALONE, render: ({ v }) => open(v, [OTHER, 'divider', OTHER]),
    code: { component: 'Menu', props: { Size: 'size' } },
  },
  Menu: {
    scope: 'page', root: '.Menu-popup', steps: { '*': [CLICK] },
    layers: {
      '': { at: '', line: '::before', omit: { 幅の変数: SAMPLE_WIDTH }, tokens: Object.fromEntries(['Top', 'Right', 'Bottom', 'Left'].map((s, i) => [`${'上右下左'[i]}の余白の変数`, { at: '.Menu-list', css: `padding${s}` }])) },
      Items: { at: '.Menu-list', omit: Object.fromEntries('xywh'.split('').map((k) => [k, FRAME_ONLY])) },
      ...Object.assign({}, ...[1, 2, 3].map((n) => nested(`Items/Menu Item#${n}`, `.Menu-item:nth-child(${n})`, ITEM))),
      ...nested('Items/Menu Divider', '.Menu-divider', LINE),
      ...nested('Items/Menu Item#4', '.Menu-item:last-child', ITEM),
    },
    render: ({ v, text }) => {
      const item = (n, more) => ({ label: text(`Items/Menu Item#${n}/Row/Text/Label`), onSelect: nothing, ...more });
      return open(v, [item(1), item(2), item(3), 'divider', item(4, { danger: true })], 240);
    },
    code: { component: 'Menu', props: { Size: 'size', Items: 'items' } },
  },
};
