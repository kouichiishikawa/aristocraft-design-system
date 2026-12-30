import { Globe } from 'lucide-react';
import { Accordion } from '../../../src/index.ts';
import { FILLS, FRAME_ONLY, nested, statesOf } from './shared.js';

const FRAME = { skip: FRAME_ONLY };
const ITEM = {
  '': { at: '' },
  Divider: { at: '.Accordion-line', bar: true },
  Header: { at: '.Accordion-trigger' },
  'Header/Icon Area': FRAME,
  'Header/Icon Area/Icon': { at: '.Accordion-glyph' },
  'Header/Text': { at: '.Accordion-words' },
  'Header/Text/Title': { at: '.Accordion-title' },
  'Header/Text/Description': { at: '.Accordion-description' },
  'Header/Value': { at: '.Accordion-detail' },
  'Header/Chevron Area': FRAME,
  'Header/Chevron Area/Chevron': { at: '.Accordion-chevron' },
  'Header/Chevron Area/Chevron/Icon': { at: '.Accordion-chevron > svg' },
  'Header/Focus Ring': { at: '.Accordion-trigger', ring: true },
  Panel: { at: '.Accordion-panel[data-open] > .Accordion-content' },
  'Panel/Content': FRAME,
  'Panel/Content/Body': { at: '.Accordion-panel[data-open] p', omit: { w: FILLS } },
};
const CLOSED = Object.fromEntries(Object.entries(ITEM).filter(([layer]) => !layer.startsWith('Panel')));
/** The first item has no line above it, so the one that is compared comes second, and the first is taken away. */
const SECOND = '[data-second] .Accordion-item:first-child { display: none; }';

export default {
  'Accordion Item': {
    root: '.Accordion-item:last-child',
    states: statesOf('.Accordion-item:last-child .Accordion-trigger'),
    configs: [{}, { switches: { 'Show Icon': true, 'Show Description': true, 'Show Value': true } }, { switches: { 'Show Divider': false } }],
    layers: ITEM,
    render: ({ v, on, text }) => {
      const item = {
        value: 'a', title: text('Header/Text/Title'), content: <p style={{ margin: 0 }}>{text('Panel/Content/Body')}</p>, disabled: v.State === 'Disabled',
        icon: on('Show Icon') ? Globe : undefined, description: on('Show Description') ? text('Header/Text/Description') : undefined, detail: on('Show Value') ? text('Header/Value') : undefined,
      };
      const before = on('Show Divider') ? [{ value: 'before', title: '前', content: null }] : [];
      return <div style={{ width: 360 }} data-second={before.length ? '' : undefined}><style>{SECOND}</style><Accordion items={[...before, item]} defaultValue={v.Open === 'True' ? ['a'] : []} /></div>;
    },
    code: {
      component: 'Accordion', also: 'AccordionItem', states: { Disabled: 'disabled' },
      props: { Open: 'defaultValue', Title: 'title', Description: 'description', Value: 'detail', Content: 'content', 'Show Icon': 'icon', 'Show Description': 'description', 'Show Value': 'detail', 'Show Divider': null },
    },
  },
  Accordion: {
    root: '.Accordion-accordion',
    layers: {
      '': { at: '' },
      Items: FRAME,
      ...Object.assign({}, ...[1, 2, 3].map((n) => nested(`Items/Accordion Item#${n}`, `.Accordion-item:nth-child(${n})`, n === 2 ? ITEM : CLOSED))),
    },
    render: ({ text }) => {
      const items = [1, 2, 3].map((n) => { const at = `Items/Accordion Item#${n}`; return { value: String(n), title: text(`${at}/Header/Text/Title`), content: n === 2 && <p style={{ margin: 0 }}>{text(`${at}/Panel/Content/Body`)}</p> }; });
      return <div style={{ width: 480 }}><Accordion items={items} defaultValue={['2']} /></div>;
    },
    code: { component: 'Accordion', states: {}, props: { Items: 'items' } },
  },
};
