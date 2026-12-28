import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Icon, TextArea, TextField } from '../../src/index';
import { DISABLED, ground, icon, line, ring, text, type Entry, type Sample, type Target } from '../define';

export const LONG_LABEL = 'お問い合わせの内容に一番近いものと、そのほかに相談したいことの名前';
export const LONG_HELP = '返信の宛先に使います。会社のメールアドレスが無いときは、ふだん使っているアドレスを書いてください。https://example.com/a-very-long-address-without-any-space-in-it-at-all';

/** What is around the control in every state: the label, the *, and the help or the error. */
export const around = (state: string): Target[] => [
  text('ラベル', '[data-full-width] > :first-child'),
  text('必須の*', '[data-full-width] > :first-child > [aria-hidden]'),
  ...(state.startsWith('invalid') ? [text('エラーの文', '[class*="_errorText_"]'), icon('エラーのアイコン', '[class*="_errorIcon_"] svg')] : [text('説明', '[class*="_description_"]')]),
];

/** The line of the box and, when there is none, its ground. */
export function box(state: string, at: string): Target[] {
  if (state.startsWith('focused') || state === 'open' || state.endsWith('focused')) {
    return [
      line('フォーカスの枠（外側と）', at, '::before'),
      line('フォーカスの枠（内側と）', at, '::before', { bg: { behind: at } }),
    ];
  }
  if (state === 'readOnly') return [ground('欄の地', at, { rule: 'reference', why: '値は文として読めて、入力もできないので、欄の形は無くても使える' })];
  return [line('枠', at, '::before', state === 'disabled' ? DISABLED : {})];
}

type State = 'default' | 'filled' | 'hovered' | 'focused' | 'invalid' | 'invalid+focused' | 'disabled' | 'readOnly' | 'readOnly（空）';
interface Props { placeholder: string; defaultValue?: string; error?: string; disabled?: boolean; readOnly?: boolean; description: string; required: true }
const STATES: State[] = ['default', 'filled', 'hovered', 'focused', 'invalid', 'invalid+focused', 'disabled', 'readOnly', 'readOnly（空）'];

function fieldSamples(control: 'input' | 'textarea', draw: (props: Props) => ReactNode, extra: (state: State) => Target[]): Sample[] {
  const at = `:has(> ${control})`;
  return STATES.map((state): Sample => {
    const empty = !['filled', 'readOnly', 'disabled'].includes(state);
    const props: Props = {
      placeholder: '例: 青木 陽', description: '返信の宛先に使います。', required: true,
      ...(!empty && { defaultValue: '青木 陽' }),
      ...(state.startsWith('invalid') && { error: '名前を入れてください。' }),
      ...(state === 'disabled' && { disabled: true }),
      ...(state.startsWith('readOnly') && { readOnly: true }),
    };
    const off = state === 'disabled' ? DISABLED : {};
    return {
      look: 'ふつう', state, node: draw(props),
      act: state === 'hovered' ? { do: 'hover', at: control } : state.endsWith('focused') ? { do: 'focus', at: control } : undefined,
      targets: [
        ...around(state),
        empty ? text('入力例', control, { fg: { at: control, prop: 'color', pseudo: '::placeholder' } }) : text('入力した文字', control, off),
        ...box(state.replace('（空）', ''), at),
        text('文字数', '[class*="_count_"]'),
        ...extra(state),
      ],
    };
  });
}

const slots = (state: string): Target[] => {
  const off = state === 'disabled' ? DISABLED : {};
  return [icon('前のアイコン', '[class*="_before_"] svg', off), text('後ろの単位', '[class*="_after_"]', off)];
};
const clear = 'button[aria-label="消す"]';
const clearSample = (state: string, act?: Sample['act']): Sample => ({
  look: '消す×', state, act, node: <TextField label="作品を探す" defaultValue="音楽" clearable clearLabel="消す" />,
  targets: [icon('×', `${clear} svg`), ...(state === 'focused' ? [ring(`${clear} > span`)] : [])],
});

const sizes = ['sm', 'md', 'lg'] as const;
const entries: Entry[] = [
  {
    component: 'TextField',
    samples: [
      ...fieldSamples('input', (props) => <TextField label="お名前" maxLength={40} showCount before={<Icon icon={Search} size="sm" />} after="様" {...props} />, slots),
      clearSample('default'), clearSample('hovered', { do: 'hover', at: clear }), clearSample('focused', { do: 'focus', at: clear }),
    ],
    keyboard: [
      { id: 'ふつう', node: (log) => <TextField label="お名前" onValueChange={log} />,
        steps: [{ keys: ['Tab'], focus: 'input' }, { type: 'ab', log: 'a,ab', has: ['input', 'value', 'ab'] }] },
      { id: '消す×', node: () => <TextField label="作品を探す" defaultValue="音楽" clearable clearLabel="消す" />,
        steps: [{ keys: ['Tab'], focus: 'input' }, { keys: ['Tab'], focus: clear }, { keys: ['Enter'], focus: 'input', gone: clear, has: ['input', 'value', ''] }] },
      { id: '読み取り専用', node: (log) => <TextField label="お名前" defaultValue="青木" readOnly onValueChange={log} />,
        steps: [{ keys: ['Tab'], focus: 'input' }, { type: 'a', log: '', has: ['input', 'value', '青木'] }] },
    ],
    layout: {
      normal: sizes.map((size) => <TextField key={size} size={size} label="お名前" description="返信の宛先に使います。" defaultValue="青木 Ågot" maxLength={40} showCount />),
      long: sizes.map((size) => <TextField key={size} size={size} label={LONG_LABEL} required description={LONG_HELP} defaultValue={LONG_LABEL} maxLength={400} showCount />),
    },
  },
  {
    component: 'TextArea',
    samples: fieldSamples('textarea', (props) => <TextArea label="ご相談の内容" maxLength={400} showCount {...props} />, () => []),
    keyboard: [{ id: 'ふつう', node: () => <TextArea label="ご相談の内容" />,
      steps: [{ keys: ['Tab'], focus: 'textarea' }, { type: 'a', has: ['textarea', 'value', 'a'] }, { keys: ['Enter'], has: ['textarea', 'value', 'a\n'] }] }],
    layout: {
      normal: <TextArea label="ご相談の内容" description="返信の宛先に使います。" defaultValue="サイトの相談" maxLength={400} showCount />,
      long: <TextArea label={LONG_LABEL} required error={LONG_HELP} defaultValue={LONG_HELP} maxLength={400} showCount />,
    },
  },
];
export default entries;
