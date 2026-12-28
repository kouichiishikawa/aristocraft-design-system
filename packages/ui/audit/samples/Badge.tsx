import { Check } from 'lucide-react';
import { Badge, BadgeCount } from '../../src/index';
import { icon, text, type Entry } from '../define';

const statuses = ['neutral', 'success', 'warning', 'error', 'info'] as const;
const emphases = ['subtle', 'bold'] as const;
const badges = (label: string) => (['sm', 'md'] as const).map((size) => <Badge key={size} size={size} iconBefore={Check}>{label}</Badge>);

const entries: Entry[] = [
  {
    component: 'Badge',
    samples: statuses.flatMap((status) => emphases.map((emphasis) => ({
      look: `${status}・${emphasis}`, state: 'default',
      node: <Badge {...{ status, emphasis }} iconBefore={Check}>公開中</Badge>,
      targets: [text('文字', '[data-status]'), icon('アイコン', 'svg')],
    }))),
    keyboard: '押せない部品',
    layout: { normal: badges('公開中'), long: badges('公開の準備ができていて、確認を待っている状態') },
  },
  {
    component: 'BadgeCount',
    samples: [{ look: '件数', state: 'default', node: <BadgeCount count={12} label="未読" />, targets: [text('文字', '[aria-hidden]')] }],
    keyboard: '押せない部品',
    layout: { normal: <BadgeCount count={3} label="未読" />, long: <BadgeCount count={1200} label="未読" /> },
  },
];
export default entries;
