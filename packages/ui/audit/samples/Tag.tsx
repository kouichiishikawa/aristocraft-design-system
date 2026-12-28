import { Music } from 'lucide-react';
import { Tag, type TagColor } from '../../src/index';
import { icon, ring, text, type Entry, type Sample } from '../define';

export const COLORS: TagColor[] = ['neutral', 'blue', 'sky', 'cyan', 'teal', 'green', 'lime', 'amber', 'orange', 'red', 'pink', 'purple', 'violet'];
const act = { default: undefined, hovered: 'hover', pressed: 'press', focused: 'focus' } as const;

const samples = COLORS.flatMap((color): Sample[] => [
  ...(['default', 'hovered', 'pressed', 'focused'] as const).map((state): Sample => ({
    look: color, state, act: act[state] && { do: act[state], at: 'a' },
    node: <Tag color={color} iconBefore={Music} href="#x">音楽</Tag>,
    // The ring goes around the whole tag.
    targets: [text('文字', 'a'), icon('アイコン', 'svg'), ...(state === 'focused' ? [ring('[data-color]')] : [])],
  })),
  { look: color, state: 'default（×付き）', node: <Tag color={color} onRemove={() => {}}>音楽</Tag>, targets: [icon('×', 'button svg')] },
  // This ring stands on the ground of the tag, without a gap.
  { look: color, state: 'focused（×）', act: { do: 'focus', at: 'button' }, node: <Tag color={color} onRemove={() => {}}>音楽</Tag>, targets: [icon('×', 'button svg'), ring('button > span')] },
]);

const tags = (label: string) => (['sm', 'md'] as const).map((size) => <Tag key={size} size={size} iconBefore={Music} onRemove={() => {}} href="#x">{label}</Tag>);

const entry: Entry = {
  component: 'Tag',
  samples,
  keyboard: [
    { id: 'リンクと×', node: (log) => <Tag href="#x" onRemove={() => log('remove')} removeLabel="音楽を消す">音楽</Tag>,
      steps: [{ keys: ['Tab'], focus: 'a' }, { keys: ['Tab'], focus: 'button' }, { keys: ['Enter'], log: 'remove' }, { keys: ['Space'], log: 'remove,remove' }] },
  ],
  layout: { normal: tags('音楽'), long: tags('映像と音楽を組み合わせた、とても長い名前の作品の分類') },
};
export default entry;
