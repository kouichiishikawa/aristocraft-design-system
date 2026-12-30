import { ArrowRight } from 'lucide-react';
import { Tabs } from '../../../src/index.ts';
import { SIZE, nested } from './shared.js';

const TAB = {
  '': { at: '', face: '[data-surface]' },
  Icon: { at: '.Tabs-glyph' },
  Label: { at: '.Tabs-label' },
  Count: { at: '.Tabs-count' },
  'Count/Label': { at: '.Tabs-count' },
  'Focus Ring': { at: '', ring: true },
};
const HUG = { Width: 'Hug' };
const ALL = [1, 2, 3, 4, 5, 6];
// The row scrolls in a box that is larger by the focus ring, and a margin takes that back. Without the ring, the list is the row.
const NO_RING = '.Tabs-scroller { --tabs-ring: 0px !important; }';
const count = (words) => (words ? { count: Number(words), countLabel: '例' } : {});

export default {
  Tabs: {
    root: '.Tabs-list',
    // In a row that is filled, layout.js cannot work out new shares, so the number of tabs only changes in the others.
    configs: [{}, { variant: HUG, switches: { 'Show Tab 5': true, 'Show Tab 6': true } }, { variant: HUG, switches: { 'Show Tab 3': false, 'Show Tab 4': false } }],
    layers: { '': { at: '' }, ...Object.assign({}, ...ALL.map((n) => nested(`Tab ${n}`, `.Tabs-tab:nth-of-type(${n})`, TAB))) },
    render: ({ v, on, text, main, shown }) => {
      const there = ALL.filter((n) => n < 3 || on(`Show Tab ${n}`));
      const items = there.map((n) => ({ value: String(n), label: text(`Tab ${n}/Label`), content: null, icon: shown(`Tab ${n}/Icon`) ? ArrowRight : undefined }));
      return <><style>{NO_RING}</style><Tabs label="例" size={SIZE[v.Size]} fullWidth={v.Width === 'Fill'} items={items} value={String(there.find((n) => main(`Tab ${n}`).Selected === 'True'))} /></>;
    },
    code: { component: 'Tabs', props: { Size: 'size', Width: 'fullWidth', ...Object.fromEntries([3, 4, 5, 6].map((n) => [`Show Tab ${n}`, 'items'])) } },
  },
  Tab: {
    root: '.Tabs-tab', // the first of two
    states: { Hovered: { '.Tabs-tab': 'hover' }, Focused: { '.Tabs-tab': 'focus focus-visible' } },
    configs: [{}, { switches: { 'Show Icon': true, 'Show Count': true } }, { switches: { 'Show Count': true } }],
    layers: TAB,
    render: ({ v, on, text }) => {
      const icon = on('Show Icon') ? ArrowRight : undefined;
      const tab = { value: 'a', label: text('Label'), content: null, icon, disabled: v.State === 'Disabled', ...(on('Show Count') && count(text('Count/Label'))) };
      return <Tabs label="例" size={SIZE[v.Size]} items={[tab, { value: 'b', label: '例', content: null, icon }]} value={v.Selected === 'True' ? 'a' : 'b'} />;
    },
    code: { component: 'Tabs', also: 'TabItem', props: { Size: 'size', Selected: 'value', 'Show Icon': 'icon', 'Show Count': 'count', Label: 'label' }, states: { Disabled: 'disabled' } },
  },
};
