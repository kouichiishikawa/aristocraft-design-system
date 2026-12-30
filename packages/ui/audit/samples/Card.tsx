import { Play } from 'lucide-react';
import { Card, IconButton, Tag } from '../../src/index';
import { line, ring, text, type Entry, type Sample, type Target } from '../define';

const VARIANTS = ['plain', 'outlined', 'elevated', 'cover'] as const;
const STATES = ['default', 'hovered', 'pressed', 'focused'] as const;
const act = { default: undefined, hovered: 'hover', pressed: 'press', focused: 'focus' } as const;
// One color, a mid grey: on a picture the ratio depends on the picture (docs/components/card.md).
const picture = <div style={{ background: '#6b6b6b' }} />;
const card = (variant: (typeof VARIANTS)[number], title = '夕方の街', body = '仕事帰りに見た空の色を残した。', onClick?: () => void) => (
  <Card key={variant} variant={variant} title={title} href="#x" media={picture} footer={<><span>2026年</span><Tag size="sm">音楽</Tag><IconButton icon={Play} label="再生する" size="sm" shape="circle" onClick={onClick} /></>}>{body}</Card>
);

const EDGE = '枠線は飾り。題名と画像だけで1つのカードと分かる';
const TEXTS: Target[] = [text('題名', 'h3 a'), text('説明', '[class*="_content_"]'), text('下の段', '[class*="_footer_"] > span')];
const samples = VARIANTS.flatMap((variant) => STATES.map((state): Sample => ({
  look: variant, state, act: act[state] && { do: act[state], at: 'a' },
  node: <div style={{ width: 280 }}>{card(variant)}</div>,
  // cover: the ground is a picture, a blur and a veil. No color of an element says what is behind the text.
  targets: [
    ...(variant === 'cover' ? [] : TEXTS),
    ...(variant === 'outlined' && state === 'default' ? [line('枠線', '[class*="_surface_"]', undefined, { rule: 'reference', why: EDGE })] : []),
    ...(state === 'focused' ? [ring('[class*="_surface_"]')] : []),
  ],
})));

const cards = (title: string, body: string) => <div style={{ display: 'grid', gap: 24, width: 'min(100%, 280px)' }}>{VARIANTS.map((variant) => card(variant, title, body))}</div>;

const entry: Entry = {
  component: 'Card',
  samples: samples.filter(({ targets }) => targets.length > 0),
  // The ring is around the card, not around its link. run/keyboard.ts looks around the nearest [data-color] of a link, so this box is that mark;
  // the ring of `plain` is 8px outside, so its box is 8px larger.
  keyboard: VARIANTS.map((variant) => ({
    id: variant, node: (log) => (
      <div data-color="" style={{ width: 280, padding: variant === 'plain' ? 8 : 0 }} onClick={(event) => { if ((event.target as Element).closest('a')) { event.preventDefault(); log('link'); } }}>
        {card(variant, undefined, undefined, () => log('button'))}
      </div>
    ),
    steps: [{ keys: ['Tab'], focus: 'h3 a' }, { keys: ['Enter'], log: 'link' }, { keys: ['Tab'], focus: 'button' }, { keys: ['Enter'], log: 'link,button' }, { keys: ['Space'], log: 'link,button,button' }],
  })),
  layout: { normal: cards('夕方の街', '仕事帰りに見た空の色を残した。'), long: cards('3日間の音楽フェスの出演者と時間割を見やすくまとめたサイト FestivalTimetableWebsite', 'とても長い説明を入れたときに、カードの中で折り返し、下へ伸びることを確認するための文です。文字を大きくしても、切れたり重なったりしません。') },
};
export default entry;
