import { Button, Dialog, Drawer } from '../../../src/index.ts';
import { BUTTON, ICON_BUTTON } from './button.jsx';
import { SIZE, lower, nested } from './shared.js';

const LENGTH = '見本の中身の長さで決まる';
const ROOM = 'コードは中身の下に、フォーカスの輪が切れないための4pxを置き、その分だけFooterの上の余白を減らす。見える位置は、中身とボタンの層で比べる';
const line = (at, omit) => ({ at, bar: true, omit, tokens: { 高さの変数: { at, css: 'borderTopWidth' } } });
const SURFACE = { at: '', tokens: { 下の余白の変数: { at: '.Overlay-footer', css: 'paddingBottom' } } };
const LAYERS = {
  Header: { at: '.Overlay-header' },
  'Header/Title Area': { at: '.Overlay-titleArea' },
  'Header/Title Area/Title': { at: '.Overlay-title' },
  ...nested('Header/Close', '.Overlay-header > button', ICON_BUTTON),
  'Header/Top Line': line('.Overlay-header > .Overlay-line'),
  Body: { at: '.Overlay-body', omit: { h: ROOM } },
  'Body/Content': { at: '.Overlay-content' },
  'Body/Content/Text': { at: '.Overlay-content > p' },
  Footer: { at: '.Overlay-footer:has(> .Overlay-actions)', omit: { y: ROOM, h: ROOM, 上の余白の変数: ROOM } },
  'Footer/Actions': { at: '.Overlay-actions' },
  ...nested('Footer/Actions/Button#1', '[data-layer="1"]', BUTTON),
  ...nested('Footer/Actions/Button#2', '[data-layer="2"]', BUTTON),
  'Footer/Bottom Line': line('.Overlay-footer > .Overlay-line', { y: LENGTH }),
};
const CONFIGS = [
  {},
  { switches: { 'Show Title': false } },
  { switches: { 'Show Actions': false } },
  { switches: { 'Show Top Line': true, 'Show Bottom Line': true }, only: ['Header/Top Line', 'Footer/Bottom Line'] },
];
const CODE = { Title: 'title', 'Show Title': 'hideTitle', Content: 'children', Actions: 'actions', 'Show Actions': 'actions', 'Show Top Line': null, 'Show Bottom Line': null, Layout: null };

/** The screen around it: Layout is no prop, the components ask how wide it is. The style goes away with the content. */
const screen = (width, height, isStacked) => `
  .Overlay-viewport { right: auto; bottom: auto; width: ${width}px; height: ${height}px; }
  ${isStacked ? '.Overlay-actions > * { min-width: 100%; }' : ''}`; // as with labels that do not fit into a half

const contents = ({ v, on, text }, size) => {
  const isStacked = v.Layout === 'Stacked', isLong = on('Show Top Line') ?? false;
  // The main button is the last one in the code. In Figma the layers follow the screen, where it is on top when stacked.
  const [cancel, main] = isStacked ? [2, 1] : [1, 2];
  return {
    title: text('Header/Title Area/Title'),
    hideTitle: !on('Show Title'),
    trigger: <Button>開く</Button>,
    actions: on('Show Actions') && <><Button data-layer={cancel}>{text(`Footer/Actions/Button#${cancel}/Label`)}</Button><Button data-layer={main} variant="primary">{text(`Footer/Actions/Button#${main}/Label`)}</Button></>,
    children: (
      <>
        <style>{screen(...size, isStacked)}</style>
        <p>{text('Body/Content/Text')}</p>
        {isLong && <div style={{ height: 2000, flexShrink: 0 }} ref={(el) => { if (el) setTimeout(() => { el.closest('.Overlay-body').scrollTop = 100; }, 30); }} />}
      </>
    ),
  };
};
const steps = { '*': [['click', '{case} button']] };

export default {
  Dialog: {
    scope: 'page', root: '.Overlay-surface', steps, configs: CONFIGS, layers: { '': SURFACE, ...LAYERS },
    render: (c) => <Dialog {...contents(c, [c.v.Layout === 'Wide' ? 900 : 375, 800])} {...(c.v.Variant === 'Confirmation' ? { variant: 'confirmation' } : { size: SIZE[c.v.Size] })} />,
    code: { component: 'Dialog', props: { ...CODE, Variant: 'variant', Size: 'size' } },
  },
  Drawer: {
    scope: 'page', root: '.Overlay-surface', steps, configs: CONFIGS, layers: { '': SURFACE, Handle: { at: '.Drawer-handle' }, ...LAYERS },
    render: (c) => <Drawer {...contents(c, c.v.Side === 'Right' ? [c.v.Layout === 'Wide' ? 900 : 375, 496] : [c.v.Layout === 'Wide' ? 576 : 375, 800])} side={lower(c.v.Side)} />,
    code: { component: 'Drawer', props: { ...CODE, Side: 'side' } },
  },
};
