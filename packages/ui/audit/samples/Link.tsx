import { Link } from '../../src/index';
import { icon, ring, text, type Entry, type Sample } from '../define';

const variants = ['default', 'subtle', 'standalone'] as const;
const states = ['default', 'hovered', 'pressed', 'focused'] as const;
const act = { default: undefined, hovered: 'hover', pressed: 'press', focused: 'focus' } as const;
const LABEL = 'a > span:first-child';

const samples: Sample[] = variants.flatMap((variant) => states.map((state) => ({
  look: variant, state,
  act: act[state] && { do: act[state], at: 'a' },
  // An address of its own, never opened: not visited.
  node: <Link variant={variant} href={`https://not-visited.invalid/${variant}/${state}`}>配色の記事</Link>,
  targets: [text('文字', LABEL), ...(variant === 'standalone' ? [icon('矢印', '.lucide')] : []), ...(state === 'focused' ? [ring('a')] : [])],
})));
samples.push({
  look: 'default', state: 'visited', visited: true,
  // The square is large enough to read its color from the pixels.
  node: <span style={{ fontSize: 48 }}><Link href="#x">■</Link></span>,
  targets: [text('文字', LABEL)],
});

const links = (label: string) => (
  <>
    <p style={{ margin: 0 }}>色の決め方は<Link href="#x">{label}</Link>にまとめました。</p>
    <Link variant="subtle" href="#x">{label}</Link>
    <Link variant="standalone" href="#x">{label}</Link>
    <Link external externalLabel="（新しいタブで開く）" href="#x">{label}</Link>
  </>
);

const entry: Entry = {
  component: 'Link',
  samples,
  keyboard: variants.map((variant) => ({
    id: variant, node: (log) => <Link variant={variant} href="#x" onClick={() => log('click')}>配色の記事</Link>,
    steps: [{ keys: ['Tab'], focus: 'a' }, { keys: ['Enter'], log: 'click' }],
  })),
  layout: { normal: links('配色の記事'), long: links('配色と文字の大きさと余白の決め方を、はじめから順番に説明したとても長い題名の記事 https://example.com/a-very-long-address-without-any-space') },
};
export default entry;
