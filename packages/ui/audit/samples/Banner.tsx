import { Banner, Button, type BannerStatus } from '../../src/index';
import { ground, icon, text, ring, type Entry, type Sample } from '../define';

const STATUSES: BannerStatus[] = ['info', 'success', 'warning', 'error', 'neutral'];
const WHY = '地は飾り。アイコンの形と色、文で知らせだと分かる';
const buttons = (log?: (text: string) => void, first = '見る', second = 'あとで') => <><Button size="sm" onClick={() => log?.('first')}>{first}</Button><Button size="sm" variant="tertiary" onClick={() => log?.('second')}>{second}</Button></>;

const samples = STATUSES.flatMap((status): Sample[] => [
  {
    look: status, state: 'default',
    node: <div style={{ width: 640 }}><Banner status={status} title="題名" actions={buttons()} onClose={() => {}}>お知らせの文。</Banner></div>,
    targets: [
      icon('アイコン', '[class*="_icon_"]'), text('題名', '[class*="_title_"]'), text('文', '[class*="_text_"]'),
      text('ボタンの文字', '[class*="_actions_"] > button:first-child'), text('2つ目のボタンの文字', '[class*="_actions_"] > button:last-child'),
      icon('×', '[class*="_close_"] svg'), ground('地', '[class*="_box_"]', { rule: 'reference', why: WHY }),
    ],
  },
  {
    look: status, state: 'focused', act: { do: 'focus', at: '[class*="_close_"] button' },
    node: <div style={{ width: 640 }}><Banner status={status} onClose={() => {}}>お知らせの文。</Banner></div>,
    targets: [{ ...ring('[class*="_close_"] button') }, text('題名の無い文', '[class*="_text_"]')],
  },
]);

const banners = (title: string, body: string, first?: string, second?: string) => <div style={{ display: 'grid', gap: 16, width: 'min(100%, 640px)' }}>{STATUSES.map((status, i) => (
  <Banner key={status} status={status} title={i % 2 ? title : undefined} actions={i > 1 && buttons(undefined, first, second)} onClose={i < 3 ? () => {} : undefined}>{body}</Banner>
))}</div>;

/** Something has to stay after the banner has gone: the walk goes back into the sample. */
const Closing = ({ log }: { log: (text: string) => void }) => <><Banner onClose={() => log('close')}>お知らせの文。</Banner><Button>残るボタン</Button></>;

const entry: Entry = {
  component: 'Banner',
  samples,
  keyboard: [
    { id: 'ボタンと×', node: (log) => <Banner actions={buttons(log)} onClose={() => log('close')}>お知らせの文。</Banner>,
      steps: [
        { keys: ['Tab'], focus: 'button:first-child' }, { keys: ['Enter'], log: 'first' },
        { keys: ['Tab'], focus: 'button:nth-child(2)' }, { keys: ['Space'], log: 'first,second' },
        { keys: ['Tab'], focus: '[class*="_close_"] button', log: 'first,second' },
      ] },
    { id: 'Enterで閉じる', leave: 2, node: (log) => <Closing log={log} />, steps: [{ keys: ['Tab'], focus: 'button' }, { keys: ['Enter'], log: 'close', gone: '[data-status]' }] },
    { id: 'Spaceで閉じる', leave: 2, node: (log) => <Closing log={log} />, steps: [{ keys: ['Tab'], focus: 'button' }, { keys: ['Space'], log: 'close', gone: '[data-status]' }] },
  ],
  layout: {
    normal: banners('題名', 'お知らせの文。'),
    long: banners('Safari 15より前のブラウザでは、2027年4月1日から、作品の編集と公開ができなくなります', 'とても長いお知らせを入れたときに、箱の中で折り返し、下へ伸びることを確認するための文です。Your existing works stay online. 切れたり重なったりしません。', '対応するブラウザを見る', 'あとで知らせる'),
  },
};
export default entry;
