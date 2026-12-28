import { Divider } from '../../src/index';
import { line, type Entry } from '../define';
import { LONG_HELP } from './TextField';

const LINE = '[data-orientation]';
const Words = ({ children }: { children: string }) => <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{children}</span>;
const between = (text: string) => (
  <>
    <div style={{ display: 'grid', gap: 16, width: '100%' }}><Words>{text}</Words><Divider /><Words>{text}</Words></div>
    <div style={{ display: 'flex', gap: 16 }}><Words>{text}</Words><Divider orientation="vertical" /><Words>{text}</Words></div>
  </>
);

const entry: Entry = {
  component: 'Divider',
  samples: ([['横', 'horizontal'], ['縦', 'vertical']] as const).map(([look, orientation]) => ({
    look, state: 'default', node: <div style={{ display: 'grid', height: 24 }}><Divider orientation={orientation} /></div>,
    targets: [line('線', LINE, undefined, { rule: 'reference', why: '飾りの線。余白でも分かれて見える（divider.md）' })],
  })),
  keyboard: '押せない部品',
  layout: { normal: between('作品'), long: between(LONG_HELP) },
};
export default entry;
