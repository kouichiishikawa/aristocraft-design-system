import { Music } from 'lucide-react';
import { BrandIcon, Icon, Spinner } from '../../src/index';
import { icon, type Entry } from '../define';

const sizes = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const;
const same = <T,>(node: T) => ({ normal: node, long: node });

/** The three have no color of their own: they take the one of the text around them. Here that is text.default. */
const entries: Entry[] = [
  { component: 'Icon', samples: [{ look: 'まわりの文字の色', state: 'default', node: <Icon icon={Music} label="音楽" />, targets: [icon('アイコン', 'svg')] }],
    keyboard: '押せない部品', layout: same(sizes.map((size) => <Icon key={size} size={size} icon={Music} label="音楽" />)) },
  { component: 'BrandIcon', samples: [{ look: 'まわりの文字の色', state: 'default', node: <BrandIcon brand="github" />, targets: [icon('アイコン', 'svg')] }],
    keyboard: '押せない部品', layout: same(sizes.map((size) => <BrandIcon key={size} size={size} brand="github" />)) },
  // The strongest of the eight dots. The others are weaker on purpose: together they turn.
  { component: 'Spinner', samples: [{ look: 'まわりの文字の色', state: 'default', node: <Spinner />, targets: [icon('一番濃い点', '[role="status"]')] }],
    keyboard: '押せない部品', layout: same(sizes.map((size) => <Spinner key={size} size={size} />)) },
];
export default entries;
