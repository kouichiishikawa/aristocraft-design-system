import type { ReactNode } from 'react';
import { Checkbox, CheckboxGroup, Radio, RadioGroup } from '../../src/index';
import { DISABLED, ground, icon, line, ring, text, type Entry, type Sample, type Target } from '../define';
import { LONG_HELP, LONG_LABEL } from './TextField';

const STATES = ['default', 'hovered', 'pressed', 'focused', 'invalid', 'disabled', 'readOnly'] as const;
type State = (typeof STATES)[number];
const act = { hovered: 'hover', pressed: 'press', focused: 'focus' } as const;
const HELP = '返信の宛先に使います。';
const ERROR = '1つ選んでください。';

/** The box or the circle, its mark and its text. */
function choiceSamples(role: 'checkbox' | 'radio', values: string[], draw: (value: string, state: State) => ReactNode, more: (state: State) => Target[]): Sample[] {
  const at = `[role="${role}"]`;
  return values.flatMap((value) => STATES.map((state): Sample => {
    const off = state === 'disabled' ? DISABLED : {};
    const targets: Target[] = [text('文字', '[class*="_text_"]', off)];
    if (value === 'オフ') {
      // Read only has no line. An empty one has no mark either, so its ground is all there is to see.
      targets.push(state === 'readOnly' ? ground('形（地）', at) : line('形（枠）', at, undefined, off));
    } else {
      const mark = value === 'オン' && role === 'radio' ? { at: `${at} > [class*="_dot_"]`, prop: 'backgroundColor' as const } : { at: `${at} > [class*="${value === '一部' ? '_minus_' : '_check_'}"] svg`, prop: 'color' as const };
      targets.push(icon('印', at, { fg: mark, bg: { behind: at }, ...off }));
      targets.push(ground('形（地）', at, state === 'readOnly' ? { rule: 'reference', why: '印だけで、選んだことが分かる' } : off));
      if (state === 'invalid') targets.push({ id: 'エラーの線', fg: { at, prop: 'outlineColor', pseudo: '::after' }, bg: { outside: at }, rule: 'graphic' });
    }
    if (state === 'focused') targets.push(ring(at));
    const move = state in act ? { do: act[state as keyof typeof act], at } : undefined;
    return { look: value, state, act: move, node: draw(value, state), targets: [...targets, ...more(state)] };
  }));
}

const support = (state: State): Target[] =>
  state === 'invalid' ? [text('エラーの文', '[class*="_errorText_"]'), icon('エラーのアイコン', '[class*="_errorIcon_"] svg')] : [text('説明', '[class*="_description_"]')];
const flags = (state: State) => ({ disabled: state === 'disabled', readOnly: state === 'readOnly', error: state === 'invalid' ? ERROR : undefined });

/** Only what the group adds. Its options are measured above. */
const groupSamples = (draw: (state: State) => ReactNode): Sample[] =>
  (['default', 'invalid', 'disabled', 'readOnly'] as const).map((state) => ({
    look: 'まとまり', state, node: draw(state),
    targets: [text('名前', '[class*="_label_"]'), text('必須の*', '[class*="_required_"]'), ...support(state)],
  }));

const sizes = ['sm', 'md'] as const;
const checkboxes = (label: string, help: string) => sizes.map((size) => <Checkbox key={size} size={size} label={label} description={help} required />);
const groups = (label: string, help: string) => (['vertical', 'horizontal'] as const).map((orientation) => (
  <CheckboxGroup key={orientation} orientation={orientation} label={label} description={help} required>
    {['a', 'b', 'c'].map((value) => <Checkbox key={value} value={value} label={label} />)}
  </CheckboxGroup>
));
const radios = (label: string, help: string) => (['vertical', 'horizontal'] as const).map((orientation) => (
  <RadioGroup key={orientation} orientation={orientation} label={label} error={help} required>
    {['a', 'b', 'c'].map((value) => <Radio key={value} value={value} label={label} />)}
  </RadioGroup>
));

const box = '[role="checkbox"]';
const circle = (n: number) => `[class*="_option_"]:nth-child(${n}) [role="radio"]`;
const entries: Entry[] = [
  {
    component: 'Checkbox',
    samples: choiceSamples('checkbox', ['オフ', 'オン', '一部'], (value, state) => (
      <Checkbox label="同意する" description={HELP} required defaultChecked={value === 'オン'} indeterminate={value === '一部'} {...flags(state)} />
    ), (state) => [text('必須の*', '[class*="_required_"]', state === 'disabled' ? DISABLED : {}), ...support(state)]),
    keyboard: [
      { id: 'ふつう', node: (log) => <Checkbox label="同意する" onCheckedChange={(now) => log(String(now))} />,
        steps: [{ keys: ['Tab'], focus: box }, { keys: ['Space'], log: 'true', has: [box, 'aria-checked', 'true'] }, { keys: ['Space'], log: 'true,false', has: [box, 'aria-checked', 'false'] }] },
      { id: '読み取り専用', node: (log) => <Checkbox label="同意する" readOnly onCheckedChange={(now) => log(String(now))} />,
        steps: [{ keys: ['Tab'], focus: box }, { keys: ['Space'], log: '', has: [box, 'aria-checked', 'false'] }] },
    ],
    layout: { normal: checkboxes('同意する', HELP), long: checkboxes(LONG_LABEL, LONG_HELP) },
  },
  {
    component: 'CheckboxGroup',
    samples: groupSamples((state) => <CheckboxGroup label="分野" description={HELP} required {...flags(state)}><Checkbox value="a" label="音楽" /></CheckboxGroup>),
    keyboard: [{ id: 'ふつう', node: (log) => <CheckboxGroup label="分野" onValueChange={(now) => log(now.join('+'))}><Checkbox value="a" label="音楽" /><Checkbox value="b" label="映像" /></CheckboxGroup>,
      steps: [{ keys: ['Tab'], focus: box }, { keys: ['Space'], log: 'a' }, { keys: ['Tab', 'Space'], log: 'a,a+b' }] }],
    layout: { normal: groups('音楽', HELP), long: groups(LONG_LABEL, LONG_HELP) },
  },
  {
    component: 'Radio',
    samples: choiceSamples('radio', ['オフ', 'オン'], (value, state) => (
      <RadioGroup label="連絡の方法" defaultValue={value === 'オン' ? 'a' : null} {...flags(state)}><Radio value="a" label="メール" description={HELP} /></RadioGroup>
    ), (state) => [text('説明', '[class*="_option_"] [class*="_description_"]', state === 'disabled' ? { why: '説明は無効でもふつうの色（text-field.md）' } : {})]),
    keyboard: 'RadioGroupの中で操作する（RadioGroupの記録を見る）',
    layout: { normal: radios('メール', ERROR), long: radios(LONG_LABEL, LONG_HELP) },
  },
  {
    component: 'RadioGroup',
    samples: groupSamples((state) => <RadioGroup label="連絡の方法" description={HELP} required {...flags(state)}><Radio value="a" label="メール" /></RadioGroup>),
    keyboard: [{ id: 'ふつう', node: (log) => <RadioGroup label="連絡の方法" onValueChange={log}><Radio value="a" label="メール" /><Radio value="b" label="電話" /></RadioGroup>,
      steps: [{ keys: ['Tab'], focus: circle(1) }, { keys: ['Space'], log: 'a' }, { keys: ['ArrowDown'], focus: circle(2), log: 'a,b' }, { keys: ['ArrowUp'], focus: circle(1), log: 'a,b,a' }] }],
    layout: { normal: radios('メール', HELP), long: radios(LONG_LABEL, LONG_HELP) },
  },
];
export default entries;
