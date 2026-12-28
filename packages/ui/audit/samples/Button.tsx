import { Plus } from 'lucide-react';
import { Button, type ButtonProps } from '../../src/index';
import { DISABLED, ground, icon, line, ring, text, type Entry, type Sample, type Target } from '../define';

const variants = ['default', 'primary', 'secondary', 'tertiary', 'danger'] as const;
const LONG = '作品の制作の過程と、使った道具と、配色の決め方をまとめた資料を申し込む';

/** The states of a button, also for IconButton. `on` adds a second button that is off, to compare the two. */
export function buttonSamples(looks: { look: string; line?: boolean; on?: boolean; link?: boolean }[], label: boolean, draw: (look: string, props: ButtonProps) => Sample['node']): Sample[] {
  const at = 'button, a';
  const states: [string, ButtonProps, Sample['act']?][] = [
    ['default', {}], ['hovered', {}, { do: 'hover', at }], ['pressed', {}, { do: 'press', at }], ['focused', {}, { do: 'focus', at }],
    ['disabled', { disabled: true }], ['loading', { loading: true }],
  ];
  return looks.flatMap(({ look, line: hasLine, on, link }) => states.filter(([state]) => !link || !['disabled', 'loading'].includes(state)).map(([state, props, act]) => {
    const off = state === 'disabled' ? DISABLED : {};
    const targets: Target[] = [];
    if (label) targets.push(text('文字', at, off));
    targets.push(state === 'loading' ? icon('Spinner', '[role="status"]', off) : icon('アイコン', 'svg', off));
    if (hasLine && state !== 'disabled') targets.push(line('枠', at, undefined, { rule: 'reference', why: '文字かアイコンでボタンと分かるので、枠は無くても使える' }));
    if (on && state === 'default') {
      targets.push(icon('オンとオフの色の差', 'svg', { bg: { paint: { at: '[aria-pressed="false"] svg', prop: 'color' } } }));
      targets.push(ground('オンの面', at, { rule: 'reference', why: 'オンは、面とアイコンの色の両方で見せている。判定は「オンとオフの色の差」で行う' }));
    }
    if (state === 'focused') targets.push(ring(at));
    return { look, state, act, targets, node: <>{draw(look, props)}{on && state === 'default' && draw('off', {})}</> };
  }));
}

const looks = [...variants.map((look) => ({ look, line: look === 'secondary' })), { look: 'オン', on: true }];

const entry: Entry = {
  component: 'Button',
  samples: buttonSamples(looks, true, (look, props) => {
    const own: ButtonProps = look === 'オン' ? { pressed: true } : look === 'off' ? { pressed: false } : { variant: look as ButtonProps['variant'] };
    return <Button iconBefore={Plus} {...own} {...props}>作品を見る</Button>;
  }),
  keyboard: [
    { id: 'ふつう', node: (log) => <Button onClick={() => log('click')}>送信</Button>,
      steps: [{ keys: ['Tab'], focus: 'button' }, { keys: ['Enter'], log: 'click' }, { keys: ['Space'], log: 'click,click' }] },
    { id: 'フォーカスできる無効', node: (log) => <Button disabled focusableWhenDisabled onClick={() => log('click')}>送信</Button>,
      steps: [{ keys: ['Tab'], focus: 'button' }, { keys: ['Enter', 'Space'], log: '' }] },
    { id: '処理中', node: (log) => <Button loading onClick={() => log('click')}>送信</Button>,
      steps: [{ keys: ['Tab'], focus: 'button' }, { keys: ['Enter', 'Space'], log: '' }] },
  ],
  layout: {
    normal: (['sm', 'md', 'lg'] as const).map((size) => <Button key={size} size={size} iconBefore={Plus}>作品を見る</Button>),
    long: (['sm', 'md', 'lg'] as const).map((size) => <Button key={size} size={size} iconBefore={Plus}>{LONG}</Button>),
  },
};
export default entry;
