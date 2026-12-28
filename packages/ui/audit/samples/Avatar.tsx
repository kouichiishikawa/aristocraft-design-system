import { Check } from 'lucide-react';
import { Avatar, AvatarGroup, type AvatarStatus } from '../../src/index';
import { ground, icon, text, type Entry } from '../define';
import { COLORS } from './Tag';

const statuses: AvatarStatus[] = ['online', 'away', 'busy', 'offline'];
const FACE = '[data-color] > span > span';
const sizes = (name: string) => (['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const).map((size) => <Avatar key={size} size={size} name={name} status="online" />);
const people = (name: string) => Array.from({ length: 7 }, () => ({ name }));
const groups = (name: string) => (['xs', 'sm', 'md', 'lg'] as const).map((size) => <AvatarGroup key={size} size={size} label="参加者" people={people(name)} />);

const entries: Entry[] = [
  {
    component: 'Avatar',
    samples: [
      ...COLORS.map((color) => ({ look: color, state: '頭文字', node: <Avatar name="青木 陽" color={color} />, targets: [text('文字', `${FACE} > span`)] })),
      ...COLORS.map((color) => ({ look: color, state: 'アイコン', node: <Avatar name="" color={color} />, targets: [icon('アイコン', `${FACE} svg`)] })),
      // The marks stand in a cut-out, so what is around them is the page and not the avatar.
      ...statuses.map((status) => ({
        look: status, state: '状態の印', node: <Avatar name="青木 陽" status={status} />,
        targets: [
          icon('印', '[data-status]', { bg: { outside: '[data-corner]' } }),
          ...(status === 'busy' ? [icon('横線', '[data-status] rect', { fg: { at: '[data-status] rect', prop: 'fill' }, bg: { paint: { at: '[data-status]', prop: 'color' } } })] : []),
        ],
      })),
      { look: '小さなアイコン', state: '印', node: <Avatar name="青木 陽" badgeIcon={Check} badgeLabel="確認済み" />,
        targets: [icon('アイコン', '[data-corner] > span:last-child svg'), ground('丸の面', '[data-corner] > span:last-child > span', { bg: { outside: '[data-corner]' } })] },
      { look: '件数', state: '印', node: <Avatar name="青木 陽" count={3} countLabel="未読{count}件" />, targets: [text('文字', '[data-count] > span:last-child > [aria-hidden]')] },
    ],
    keyboard: '押せない部品',
    layout: { normal: sizes('青木 陽'), long: sizes('Wolfeschlegelsteinhausenbergerdorff Wolverhampton') },
  },
  {
    component: 'AvatarGroup',
    samples: [{ look: '人と残りの人数', state: 'default', node: <AvatarGroup label="参加者" people={people('青木 陽')} />,
      targets: [text('頭文字', `li:first-child ${FACE} > span`), text('残りの人数', `li:last-child ${FACE} > span`)] }],
    keyboard: '押せない部品',
    layout: { normal: groups('青木 陽'), long: groups('Wolfeschlegelsteinhausenbergerdorff Wolverhampton') },
  },
];
export default entries;
