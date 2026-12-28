import { Moon, Sun } from 'lucide-react';
import { SegmentedControl } from '../../src/index';
import { DISABLED, ground, icon, ring, text, type Entry, type Sample, type Target } from '../define';
import { LONG_LABEL } from './TextField';

const STATES = ['default', 'hovered', 'pressed', 'focused', 'disabled'] as const;
const act = { hovered: 'hover', pressed: 'press', focused: 'focus' } as const;
const options = [{ value: 'light', label: 'ライト', icon: Sun }, { value: 'dark', label: 'ダーク', icon: Moon }];
const CHOSEN = '[role="radio"][data-checked]';
const OTHER = '[role="radio"]:not([data-checked])';
const SURFACE = `${CHOSEN} > [data-surface]`;

const samples: Sample[] = [['選んだ項目', CHOSEN], ['ほかの項目', OTHER]].flatMap(([look, at]) => STATES.map((state): Sample => {
  const off = state === 'disabled' ? DISABLED : {};
  // The surface lies next to the label and not around it, so it has to be named.
  const on: Partial<Target> = at === CHOSEN ? { bg: { paint: { at: SURFACE, prop: 'backgroundColor' } } } : {};
  const targets = [text('文字', `${at} > [class*="_label_"]`, { ...on, ...off }), icon('アイコン', `${at} > svg`, { ...on, ...off })];
  if (at === CHOSEN) targets.push(ground('選んだ所の面', SURFACE, off));
  if (state === 'focused') targets.push(ring(at!));
  return {
    look: look!, state, act: state in act ? { do: act[state as keyof typeof act], at: at! } : undefined, targets,
    node: <SegmentedControl label="テーマ" options={options} disabled={state === 'disabled'} />,
  };
}));

const nth = (n: number) => `[role="radio"]:nth-of-type(${n})`;
const sizes = (first: string) => (['sm', 'md', 'lg'] as const).flatMap((size) => (['rounded', 'pill'] as const).map((shape) => (
  <SegmentedControl key={size + shape} label="テーマ" {...{ size, shape }} options={[{ ...options[0]!, label: first }, options[1]!]} />
)));

const entry: Entry = {
  component: 'SegmentedControl',
  samples,
  keyboard: [
    { id: 'ふつう', node: (log) => <SegmentedControl label="テーマ" options={options} defaultValue="dark" onValueChange={log} />,
      steps: [{ keys: ['Tab'], focus: nth(2) }, { keys: ['Space', 'Enter'], log: '' }, { keys: ['ArrowRight'], focus: nth(1), log: 'light' }, { keys: ['ArrowLeft'], focus: nth(2), log: 'light,dark', has: [nth(2), 'aria-checked', 'true'] }] },
    { id: 'アイコンだけ', node: (log) => <SegmentedControl label="テーマ" options={options} iconOnly onValueChange={log} />,
      steps: [{ keys: ['Tab'], focus: nth(1), has: [nth(1), 'aria-label', 'ライト'] }, { keys: ['ArrowRight'], focus: nth(2), log: 'dark' }] },
  ],
  layout: { normal: sizes('ライト'), long: sizes(LONG_LABEL) },
};
export default entry;
