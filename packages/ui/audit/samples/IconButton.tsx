import { Heart } from 'lucide-react';
import { IconButton, type ButtonProps } from '../../src/index';
import type { Entry } from '../define';
import { buttonSamples } from './Button';

const variants = ['default', 'primary', 'secondary', 'tertiary', 'danger'] as const;
const looks = [...variants.map((look) => ({ look, line: look === 'secondary' })), { look: 'オン', on: true }, { look: 'リンク', link: true }];
const sizes = (label: string) => (['sm', 'md', 'lg'] as const).map((size) => <IconButton key={size} size={size} icon={Heart} label={label} variant="secondary" />);

const entry: Entry = {
  component: 'IconButton',
  samples: buttonSamples(looks, false, (look, { disabled, loading }) => {
    if (look === 'リンク') return <IconButton icon={Heart} label="お気に入り" href="#x" />;
    if (look === 'オン' || look === 'off') return <IconButton icon={Heart} label="お気に入り" pressed={look === 'オン'} {...{ disabled, loading }} />;
    return <IconButton icon={Heart} label="お気に入り" variant={look as ButtonProps['variant']} {...{ disabled, loading }} />;
  }),
  keyboard: [
    { id: 'ふつう', node: (log) => <IconButton icon={Heart} label="お気に入り" onClick={() => log('click')} />,
      steps: [{ keys: ['Tab'], focus: 'button' }, { keys: ['Enter'], log: 'click' }, { keys: ['Space'], log: 'click,click' }] },
    { id: 'リンク', node: (log) => <IconButton icon={Heart} label="お気に入り" href="#x" onClick={() => log('click')} />,
      steps: [{ keys: ['Tab'], focus: 'a' }, { keys: ['Enter'], log: 'click' }] },
  ],
  layout: { normal: sizes('お気に入り'), long: sizes('とても長い名前を付けたお気に入りの作品の一覧を開く') },
};
export default entry;
