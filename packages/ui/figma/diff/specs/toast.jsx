import { Button, ToastRegion, toast } from '../../../src/index.ts';
import { BUTTON, ICON_BUTTON } from './button.jsx';
import { SAMPLE_WIDTH, lower, nested } from './shared.js';

// One region for the whole page: every region there is shows every toast.
let hasRegion = false;
function Region() {
  if (hasRegion) return null;
  hasRegion = true;
  return <ToastRegion />;
}
const show = ({ v, on, text }) => {
  const isDescribed = v.Described === 'True';
  const message = text(isDescribed ? 'Words/Title Area/Title' : 'Words/Message');
  const options = {
    description: isDescribed ? text('Words/Description') : undefined,
    action: on('Show Action') ? { label: text('End/Action/Label'), onClick: () => {} } : undefined,
  };
  toast.close();
  if (v.Type === 'Loading') toast.promise(new Promise(() => {}), { loading: { message, description: options.description }, success: '', error: '' });
  else (v.Type === 'Default' ? toast : toast[lower(v.Type)])(message, options);
};

export default {
  Toast: {
    scope: 'page', root: '.Toast-toast:not([data-ending-style])', steps: { '*': [['click', '{case} button']] },
    configs: [{}, { switches: { 'Show Action': true } }],
    layers: {
      '': {
        at: '', line: '::before', omit: { 幅の変数: SAMPLE_WIDTH },
        tokens: Object.fromEntries([...['Top', 'Right', 'Bottom', 'Left'].map((s, i) => [`${'上右下左'[i]}の余白の変数`, `padding${s}`]), ['間隔の変数', 'columnGap'], ['最小の高さの変数', 'minHeight']].map(([k, css]) => [k, { at: '.Toast-content', css }])),
      },
      'Icon Area': { at: '.Toast-glyph' },
      'Icon Area/Icon': { at: ['.Toast-glyph svg', '.Toast-glyph .Spinner-spinner'] },
      Words: { at: '.Toast-words' },
      'Words/Message': { at: '.Toast-message' },
      'Words/Title Area': { at: '.Toast-title' },
      'Words/Title Area/Title': { at: '.Toast-title' },
      'Words/Description': { at: '.Toast-description' },
      End: { at: '.Toast-end' },
      ...nested('End/Action', '.Toast-end > button:first-child:not(:last-child)', BUTTON),
      ...nested('End/Close', '.Toast-end > button:last-child', ICON_BUTTON),
    },
    render: (c) => (
      <>
        <style>{'.Toast-toast { width: 400px !important; }'}</style>
        <Button onClick={() => show(c)}>例</Button><Region />
      </>
    ),
    code: { component: 'ToastRegion', also: 'ToastContent', props: { Type: null, Described: null, Message: 'message', Title: 'message', Description: 'description', 'Show Action': 'action' } },
  },
};
