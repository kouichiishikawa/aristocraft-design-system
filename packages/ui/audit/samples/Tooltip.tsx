import { Heart, Plus } from 'lucide-react';
import { Button, IconButton, Tooltip, TooltipProvider } from '../../src/index';
import { OWN, text, type Entry } from '../define';

const SHORT = 'PDF、2.4MB';
const LONG = '2026年版の会社案内と料金表をまとめた資料で、大きさは2.4MBあります';
const BUTTON = 'button';
const tooltips = (content: string) => (['sm', 'md', 'lg'] as const).map((size) => <Tooltip key={size} content={content}><Button size={size}>資料</Button></Tooltip>);
const toolbar = (names: string[], log?: (text: string) => void) => (
  <TooltipProvider>{names.map((name, i) => <IconButton key={name} icon={i ? Heart : Plus} label={name} onClick={() => log?.(name)} />)}</TooltipProvider>
);

const entries: Entry[] = [
  {
    component: 'Tooltip',
    samples: [{
      look: '吹き出し', state: 'open', own: 'tooltip', act: { do: 'focus', at: BUTTON },
      node: <Tooltip content={SHORT}><Button>資料</Button></Tooltip>, targets: [text('文字', '[data-open]')],
    }],
    keyboard: [{ id: 'ふつう', node: (log) => <Tooltip content={SHORT}><Button onClick={() => log('click')}>資料</Button></Tooltip>,
      steps: [{ keys: ['Tab'], focus: BUTTON, shown: OWN.tooltip }, { keys: ['Escape'], focus: BUTTON, gone: OWN.tooltip }, { keys: ['Enter'], log: 'click' }] }],
    layout: { normal: tooltips(SHORT), long: tooltips(LONG), opens: { at: BUTTON, what: 'tooltip' } },
  },
  {
    // It draws nothing by itself: its colors are those of Tooltip and IconButton.
    component: 'TooltipProvider',
    samples: [],
    keyboard: [{ id: '並んだボタン', node: (log) => toolbar(['追加', 'お気に入り'], log),
      steps: [{ keys: ['Tab'], focus: '[aria-label="追加"]', shown: OWN.tooltip }, { keys: ['Tab'], focus: '[aria-label="お気に入り"]', shown: OWN.tooltip }, { keys: ['Escape'], gone: OWN.tooltip }] }],
    layout: { normal: toolbar(['追加', 'お気に入り']), long: toolbar(['とても長い名前を付けた作品の一覧に追加する', 'とても長い名前を付けたお気に入りの作品の一覧を開く']), opens: { at: BUTTON, what: 'tooltip' } },
  },
];
export default entries;
