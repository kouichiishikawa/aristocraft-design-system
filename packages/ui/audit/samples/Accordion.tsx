import { Globe } from 'lucide-react';
import { Accordion, Button, type AccordionItem } from '../../src/index';
import { DISABLED, ground, icon, line, ring, text, type Entry, type Sample } from '../define';
import { LONG_HELP, LONG_LABEL } from './TextField';

const STATES = ['default', 'hovered', 'pressed', 'focused', 'disabled'] as const;
const act = { hovered: 'hover', pressed: 'press', focused: 'focus' } as const;
const FIRST = 'button[aria-expanded]';
const BOX = 'div:has(> div > :is(h2, h3) > button[aria-expanded])';
const full: AccordionItem = { value: 'language', title: '言語', description: '画面とメールの言葉', detail: '日本語', icon: Globe, content: '画面とメールの言葉を変えられます。' };
const FRAME = { rule: 'reference', why: '箱の枠は飾り。題名と矢印で、押して開ける所だと分かる' } as const;

const samples: Sample[] = [['閉じた項目', []], ['開いた項目', ['language']]].flatMap(([look, open]) => STATES.map((state): Sample => {
  const off = state === 'disabled' ? DISABLED : {};
  const targets = [
    text('題名', `${FIRST} [class*="_title_"]`, off), text('説明', `${FIRST} [class*="_description_"]`, off), text('右側の文字', `${FIRST} [class*="_detail_"]`, off),
    icon('アイコン', `${FIRST} > svg`, off), icon('矢印', `${FIRST} [class*="_chevron_"] svg`, off),
  ];
  if (open!.length) targets.push(text('中身の文', '[class*="_content_"]'));
  if (state === 'default') targets.push(line('枠', BOX, undefined, FRAME));
  if (state === 'hovered' || state === 'pressed') targets.push(ground('矢印の地', `${FIRST} [class*="_chevron_"]`, { rule: 'reference', why: '指している印の飾り。題名と矢印は、地が無くても見える' }));
  if (state === 'focused') targets.push(ring(FIRST));
  return {
    look: look as string, state: open!.length && state === 'default' ? 'open' : state, act: state in act ? { do: act[state as keyof typeof act], at: FIRST } : undefined, targets,
    node: <Accordion items={[{ ...full, disabled: state === 'disabled' }]} defaultValue={open as string[]} />,
  };
}));

const nth = (n: number) => `div:nth-child(${n}) > h3 > button`;
const three = (log: (text: string) => void): AccordionItem[] => [
  { value: 'a', title: '連絡先', content: <Button onClick={() => log('save')}>保存する</Button> },
  { value: 'b', title: '支払い', content: '準備中です。', disabled: true },
  { value: 'c', title: '言語', content: '画面の言葉を変えられます。' },
];
const lists = (words: string, body: string) => [[], ['a', 'b', 'c']].map((open) => (
  <Accordion key={open.length} defaultValue={open} items={[
    { value: 'a', title: words, content: body }, { value: 'b', title: words, description: words, icon: Globe, content: body }, { value: 'c', title: words, description: words, detail: words, content: <Button>{words}</Button> },
  ].map((item) => ({ ...item, icon: Globe }))} />
));

const entry: Entry = {
  component: 'Accordion',
  samples,
  keyboard: [
    { id: 'いくつでも開く', node: (log) => <Accordion items={three(log)} onValueChange={(open) => log(open.join('+') || 'none')} />,
      steps: [
        { keys: ['Tab'], focus: nth(1), has: [nth(1), 'aria-expanded', 'false'] },
        { keys: ['Enter'], log: 'a', has: [nth(1), 'aria-expanded', 'true'] },
        { keys: ['Tab'], focus: '[class*="_content_"] button' }, { keys: ['Enter'], log: 'a,save' },
        { keys: ['Tab'], focus: nth(2), has: [nth(2), 'aria-disabled', 'true'] }, { keys: ['Enter', 'Space'], log: 'a,save', has: [nth(2), 'aria-expanded', 'false'] },
        { keys: ['Tab'], focus: nth(3) }, { keys: ['Space'], log: 'a,save,a+c', has: [nth(3), 'aria-expanded', 'true'] },
        { keys: ['Space'], log: 'a,save,a+c,a', has: [nth(3), 'aria-expanded', 'false'] },
      ] },
    { id: '1つだけ開く', node: (log) => <Accordion items={three(log)} multiple={false} defaultValue={['a']} onValueChange={(open) => log(open.join('+') || 'none')} />,
      steps: [
        { keys: ['Tab', 'Tab', 'Tab', 'Tab'], focus: nth(3) }, { keys: ['Enter'], log: 'c', has: [nth(1), 'aria-expanded', 'false'] },
        { keys: ['Enter'], log: 'c,none', has: [nth(3), 'aria-expanded', 'false'] },
      ] },
  ],
  layout: { normal: lists('題名', '中身の文。'), long: lists(LONG_LABEL, LONG_HELP) },
};
export default entry;
