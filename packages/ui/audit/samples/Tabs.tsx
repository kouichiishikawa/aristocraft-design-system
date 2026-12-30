import { File, Info } from 'lucide-react';
import { Tabs, type TabItem } from '../../src/index';
import { DISABLED, ground, icon, ring, text, type Entry, type Sample, type Target } from '../define';
import { LONG_LABEL } from './TextField';

const STATES = ['default', 'hovered', 'pressed', 'focused', 'disabled'] as const;
const act = { hovered: 'hover', pressed: 'press', focused: 'focus' } as const;
const items: TabItem[] = [
  { value: 'about', label: '概要', icon: Info, content: '公開した日と、使った道具。', count: 3, countLabel: '3件' },
  { value: 'files', label: 'ファイル', icon: File, content: 'ファイルの一覧。', count: 12, countLabel: '12件' },
];
const CHOSEN = '[role="tab"][data-active]';
const OTHER = '[role="tab"]:not([data-active])';
const SURFACE = `${CHOSEN} > [data-surface]`;

const samples: Sample[] = [['選んだ見出し', CHOSEN], ['ほかの見出し', OTHER]].flatMap(([look, at]) => STATES.map((state): Sample => {
  const off = state === 'disabled' ? DISABLED : {};
  const on: Partial<Target> = at === CHOSEN ? { surface: SURFACE } : {};
  const targets = ([['文字', text, '_label_'], ['アイコン', icon, '_glyph_'], ['件数', text, '_count_']] as const)
    .map(([id, make, name]) => make(id, `${at} > [class*="${name}"]`, { ...on, ...off }));
  if (at === CHOSEN) targets.push(ground('選んだ所の面', SURFACE, off));
  if (state === 'focused') targets.push(ring(at!));
  return {
    look: look!, state, act: state in act ? { do: act[state as keyof typeof act], at: at! } : undefined, targets,
    node: <Tabs label="作品A" items={items.map((item) => ({ ...item, disabled: state === 'disabled' }))} defaultValue="about" activation="manual" />, // or the focus would choose the tab
  };
}));

const nth = (n: number) => `[role="tab"]:nth-of-type(${n})`;
const sizes = (first: string) => (['sm', 'md', 'lg'] as const).flatMap((size) => [false, true].map((fullWidth) => (
  <Tabs key={size + fullWidth} label="作品A" {...{ size, fullWidth }} items={[{ ...items[0]!, label: first }, items[1]!]} />
)));

// The content can be focused, so it takes a second Tab to leave.
const entry: Entry = {
  component: 'Tabs',
  samples,
  keyboard: [
    { id: 'ふつう', node: (log) => <Tabs label="作品A" items={items} defaultValue="files" onValueChange={log} />, leave: 2,
      steps: [
        { keys: ['Tab'], focus: nth(2), has: [nth(2), 'aria-label', 'ファイル, 12件'] },
        { keys: ['Space', 'Enter'], log: '' },
        { keys: ['ArrowRight'], focus: nth(1), log: 'about', has: [nth(1), 'aria-selected', 'true'] },
        { keys: ['ArrowLeft'], focus: nth(2), log: 'about,files' },
        { keys: ['Home'], focus: nth(1), log: 'about,files,about' },
        { keys: ['End'], focus: nth(2), log: 'about,files,about,files' },
      ] },
    { id: 'Enterで切り替える', node: (log) => <Tabs label="作品A" items={items} activation="manual" onValueChange={log} />, leave: 2,
      steps: [{ keys: ['Tab'], focus: nth(1) }, { keys: ['ArrowRight'], focus: nth(2), log: '' }, { keys: ['Enter'], log: 'files', has: [nth(2), 'aria-selected', 'true'] }] },
  ],
  layout: { normal: sizes('概要'), long: sizes(LONG_LABEL) },
};
export default entry;
