import { Music } from 'lucide-react';
import { Select, type SelectOption } from '../../src/index';
import { DISABLED, ground, icon, line, text, type Entry, type Sample, type Target } from '../define';
import { around, box, LONG_HELP, LONG_LABEL } from './TextField';

const FIELD = '[role="combobox"]';
const options: SelectOption[] = [
  { value: 'a', label: '音楽', description: '曲とアルバム', icon: Music },
  { value: 'b', label: '映像', description: '短い動画', icon: Music },
  { value: 'c', label: '写真', description: '準備中', icon: Music, disabled: true },
];
const many = Array.from({ length: 12 }, (_, i) => ({ value: String(i), label: `項目${i + 1}` }));

const fields = (['default', 'filled', 'hovered', 'focused', 'open', 'invalid', 'disabled', 'readOnly'] as const).map((state): Sample => {
  const full = ['filled', 'readOnly', 'disabled'].includes(state);
  const off = state === 'disabled' ? DISABLED : {};
  return {
    look: '欄', state,
    act: state === 'hovered' ? { do: 'hover', at: FIELD } : state === 'focused' ? { do: 'focus', at: FIELD } : state === 'open' ? { do: 'keys', at: FIELD, keys: ['Enter'] } : undefined,
    node: <Select label="分野" required placeholder="選んでください" description="1つ選びます。" options={options} defaultValue={full ? 'a' : ''}
      error={state === 'invalid' ? '分野を選んでください。' : undefined} disabled={state === 'disabled'} readOnly={state === 'readOnly'} />,
    targets: [
      ...around(state), text(full ? '選んだ名前' : '選ぶ前の文字', `${FIELD} [class*="_value_"]`, off), ...box(state, FIELD),
      ...(full ? [icon('アイコン', `${FIELD} [class*="_line_"] svg`, off)] : []),
      ...(state === 'readOnly' ? [] : [icon('矢印', `${FIELD} > span:last-child svg`, off)]),
    ],
  };
});

/** An item of the open list. The keys put the highlight on it, or on another one. */
const items = [false, true].flatMap((multiple) => [false, true].flatMap((chosen) => (['default', 'highlighted', 'disabled', 'disabled+highlighted'] as const).map((state): Sample => {
  const isOff = state.startsWith('disabled');
  const measured = isOff ? 2 : chosen ? 1 : 0;
  const value = chosen ? options[measured]!.value : isOff ? 'b' : 'b';
  const start = options.findIndex((option) => option.value === value); // the list opens on the chosen one
  const goal = state.endsWith('highlighted') ? measured : measured === 0 ? 1 : measured - 1;
  const keys = ['Enter', ...Array.from({ length: Math.abs(goal - start) }, () => (goal > start ? 'ArrowDown' : 'ArrowUp'))];
  const at = `:nth-child(${measured + 1} of [role="option"])`;
  const off = isOff ? DISABLED : {};
  const targets: Target[] = [
    text('名前', `${at} [id$="label"]`, off), text('説明', `${at} [id$="description"]`, off), icon('アイコン', `${at} [class*="_icon_"] svg`, off),
  ];
  if (multiple) {
    const square = `${at} [class*="_box_"] > span`;
    if (chosen) targets.push(icon('印', `${square} > [class*="_check_"] svg`, off), ground('四角（地）', square, off));
    else targets.push(line('四角（枠）', square, undefined, off));
  } else if (chosen) targets.push(icon('チェック', `${at} [class*="_check_"] svg`, off));
  if (state.endsWith('highlighted')) targets.push(
    line('今いる項目の輪（外側と）', at, '::before'), line('今いる項目の輪（内側と）', at, '::before', { bg: { behind: at } }), ground('今いる項目の地', at),
  );
  return {
    look: `一覧・${multiple ? 'いくつも' : '1つだけ'}・${chosen ? '選んだ' : '選んでいない'}`, state, own: 'list', act: { do: 'keys', at: FIELD, keys }, targets,
    node: multiple ? <Select label="分野" multiple options={options} defaultValue={[value]} /> : <Select label="分野" options={options} defaultValue={value} />,
  };
})));

const list: Sample = {
  look: '一覧・見出しと続き', state: 'default', own: 'list', act: { do: 'keys', at: FIELD, keys: ['Enter'] },
  node: <Select label="分野" options={[{ label: '見出し', options: many }]} />,
  targets: [text('見出し', '[role="listbox"] [role="group"] > :first-child'), icon('続きの矢印', '[class*="_down_"] svg')],
};

const long: SelectOption[] = [{ value: 'a', label: LONG_LABEL, description: LONG_HELP }, { value: 'b', label: '映像' }];
// Å and g reach higher and lower than kanji.
const folk = options.map((option, i) => (i ? option : { ...option, label: 'Ågotの曲' }));
const sizes = ['sm', 'md', 'lg'] as const;
const entry: Entry = {
  component: 'Select',
  samples: [...fields, ...items, list],
  keyboard: [
    { id: '1つだけ', node: (log) => <Select label="分野" options={options} onValueChange={log} />, steps: [
      { keys: ['Tab'], focus: FIELD }, { keys: ['Enter'], shown: '[role="listbox"]', focus: '[role="option"]' },
      { keys: ['ArrowDown', 'Enter'], log: 'b', gone: '[role="listbox"]', focus: FIELD },
      { keys: ['Space'], shown: '[role="listbox"]' }, { keys: ['Escape'], gone: '[role="listbox"]', focus: FIELD, log: 'b' },
    ] },
    { id: 'いくつも', node: (log) => <Select label="分野" multiple options={options} onValueChange={(now) => log(now.join('+'))} />, steps: [
      { keys: ['Tab', 'Enter'], shown: '[role="listbox"]' }, { keys: ['Enter'], log: 'a', shown: '[role="listbox"]' },
      { keys: ['ArrowDown', 'Space'], log: 'a,a+b' }, { keys: ['Escape'], gone: '[role="listbox"]', focus: FIELD },
    ] },
    { id: '開いた一覧からTab', node: () => <Select label="分野" options={options} />, steps: [{ keys: ['Tab', 'Enter'], shown: '[role="listbox"]' }] },
    { id: '読み取り専用', node: () => <Select label="分野" readOnly defaultValue="a" options={options} />, steps: [{ keys: ['Tab'], focus: FIELD }, { keys: ['Enter'], gone: '[role="listbox"]' }] },
  ],
  layout: {
    opens: { at: FIELD, what: 'list' },
    normal: sizes.map((size) => <Select key={size} size={size} label="分野" description="1つ選びます。" options={folk} defaultValue="a" />),
    long: sizes.map((size) => <Select key={size} size={size} label={LONG_LABEL} required description={LONG_HELP} options={long} defaultValue="a" />),
  },
};
export default entry;
