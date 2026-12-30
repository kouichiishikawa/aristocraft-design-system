import { Banner, Button } from '../../../src/index.ts';
import { BUTTON, ICON_BUTTON, lookOf } from './button.jsx';
import { FRAME_ONLY, lower, nested } from './shared.js';

const FRAME = { skip: FRAME_ONLY };
const WIDTH = { Wide: 640, Narrow: 343 };
const actions = (path, omit) => ({ [path]: { at: '.Banner-actions', omit }, ...nested(`${path}/Button`, '.Banner-actions > .Button-button', BUTTON) });

export default {
  Banner: {
    root: '.Banner-box',
    configs: [{}, { switches: { 'Show Actions': true, 'Show Close': true } }, { switches: { 'Show Actions': true } }, { switches: { 'Show Close': true } }],
    layers: {
      '': { at: '' },
      'Icon Area': FRAME,
      'Icon Area/Icon': { at: '.Banner-icon' },
      Main: FRAME,
      'Main/Text': FRAME,
      'Main/Text/Title Area': { at: '.Banner-title' },
      'Main/Text/Title Area/Title': { at: '.Banner-title' },
      'Main/Text/Message': { at: '.Banner-text' },
      ...actions('Actions'),
      ...actions('Main/Actions', { w: '並べる枠。コードは文の幅いっぱいで、入りきらないボタンが下の段へ回る。ボタンは左端がそろう' }),
      'Close Area': FRAME,
      ...nested('Close Area/Close', '.Banner-close > .Button-button', ICON_BUTTON),
    },
    render: ({ v, on, text, main }) => {
      const path = v.Layout === 'Wide' ? 'Actions/Button' : 'Main/Actions/Button';
      return (
        <div style={{ width: WIDTH[v.Layout] }}>
          <Banner
            status={lower(v.Status)} title={v.Titled === 'True' ? text('Main/Text/Title Area/Title') : undefined} onClose={on('Show Close') ? () => {} : undefined}
            actions={on('Show Actions') && <Button {...lookOf(main(path))}>{text(`${path}/Label`)}</Button>}
          >
            {text('Main/Text/Message')}
          </Banner>
        </div>
      );
    },
    code: {
      component: 'Banner', states: {},
      props: { Status: 'status', Titled: 'title', Layout: null, Title: 'title', Message: 'children', Actions: 'actions', 'Show Actions': 'actions', 'Show Close': 'onClose' },
    },
  },
};
