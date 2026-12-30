import { Switch } from '../../src/index';
import { DISABLED, ground, icon, line, ring, text, type Entry, type Sample, type Target } from '../define';
import { LONG_HELP, LONG_LABEL } from './TextField';

const STATES = ['default', 'hovered', 'pressed', 'focused', 'disabled', 'readOnly'] as const;
const act = { hovered: 'hover', pressed: 'press', focused: 'focus' } as const;
const HELP = '画面を開いたとき、曲を小さな音で流す。';
const TRACK = '[role="switch"]';
const THUMB = `${TRACK} > [class*="_thumb_"]`;

const samples: Sample[] = ['オフ', 'オン'].flatMap((look) => STATES.map((state): Sample => {
  const off = state === 'disabled' ? DISABLED : {};
  // Read-only: the thumb alone tells the value, by its side and its color.
  const more: Partial<Target> = state === 'readOnly' ? { rule: 'reference', why: '丸だけで、オンかオフかが分かる' } : off;
  const targets: Target[] = [
    text('文字', '[class*="_text_"]', off),
    text('説明', '[class*="_description_"]', state === 'disabled' ? { why: '説明は無効でもふつうの色（text-field.md）' } : {}),
    icon('丸', THUMB, { fg: { at: THUMB, prop: 'backgroundColor' }, bg: { outside: THUMB }, ...off }),
    ground('溝', TRACK, more),
  ];
  if (state === 'disabled' || (state === 'readOnly' && look === 'オフ')) targets.push(line('溝の線', TRACK, '::before', more));
  if (state === 'focused') targets.push(ring(TRACK));
  return {
    look, state, targets,
    act: state in act ? { do: act[state as keyof typeof act], at: TRACK } : undefined,
    node: <Switch label="音を出す" description={HELP} defaultChecked={look === 'オン'} disabled={state === 'disabled'} readOnly={state === 'readOnly'} />,
  };
}));

const sizes = (label: string, help: string) => (['sm', 'md'] as const).map((size) => <Switch key={size} size={size} label={label} description={help} />);

const entry: Entry = {
  component: 'Switch',
  samples,
  keyboard: [
    { id: 'ふつう', node: (log) => <Switch label="音を出す" onCheckedChange={(now) => log(String(now))} />,
      steps: [{ keys: ['Tab'], focus: TRACK }, { keys: ['Space'], log: 'true', has: [TRACK, 'aria-checked', 'true'] }, { keys: ['Enter'], log: 'true,false', has: [TRACK, 'aria-checked', 'false'] }] },
    { id: '読み取り専用', node: (log) => <Switch label="音を出す" readOnly onCheckedChange={(now) => log(String(now))} />,
      steps: [{ keys: ['Tab'], focus: TRACK }, { keys: ['Space'], log: '', has: [TRACK, 'aria-checked', 'false'] }] },
  ],
  layout: { normal: sizes('音を出す', HELP), long: sizes(LONG_LABEL, LONG_HELP) },
};
export default entry;
