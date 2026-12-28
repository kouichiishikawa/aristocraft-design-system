// What to do about every pair that does not reach the ratio, and every layout problem. The first match counts.
// A result without a match stops run/report.ts, so nothing new goes into the list unnoticed.
import type { Problem } from './lib/layout.ts';
import type { Row } from './run/colors.ts';

export type Plan = '直す' | '文書に書く' | '本人に聞く' | '承知' | '仕様';
export interface Proposal<T> { id: string; plan: Plan; title: string; note: string; match: (item: T) => boolean }

const FIELDS = ['TextField', 'TextArea', 'Select', 'Checkbox', 'CheckboxGroup', 'Radio', 'RadioGroup'];

export const colorProposals: Proposal<Row>[] = [
  { id: 'K1', plan: '承知', title: '入力欄・Select・Checkbox・Radioの薄い枠',
    note: '本人が承知で選んだ（2026-12-25と27。`text-field.md`、`checkbox.md`、色の規則5の例外）。変えない',
    match: (r) => FIELDS.includes(r.component) && ['枠', '形（枠）', '四角（枠）'].includes(r.target) },
  { id: 'K2', plan: '承知', title: 'リンクの色（LightのSunkenと、DarkのOverlayの訪問済み）',
    note: 'この2つの面ではSubtleを使うと、`link.md` に書いてある（2026-12-25に本人が決定）。色は `DEV-1207` で見直す',
    match: (r) => r.component === 'Link' && ((r.theme === 'light' && r.surface === 'sunken') || (r.theme === 'dark' && r.surface === 'overlay' && r.state === 'visited')) },
  { id: 'C1', plan: '直す', title: 'DarkのOverlayの上の、赤い文字（エラーの文と必須の*）',
    note: 'トークン `text.status.error` のDarkを、red.400からred.300にする（この面で5.58、ほかの面は7.35以上）。`text-field.md` は、この面に「できるだけ置かない」と書いて避けている。ただしDialogがOverlayの面を使うなら、中のフォームで当たる。トークンの変更なので、本人の承認と、Figmaの変数の変更が要る',
    match: (r) => r.theme === 'dark' && r.surface === 'overlay' && ['必須の*', 'エラーの文'].includes(r.target) },
  { id: 'C2', plan: '文書に書く', title: 'LightのSunkenの上の、入力例と選ぶ前の文字',
    note: '`text-field.md` には「できるだけ置かない」とあるが、`text-area.md` と `select.md` には無い。同じことを `text-area.md` と `select.md` にも書く。`text-field.md` の表の4.50は、丸める前は4.496で届いていないので、太字にする',
    match: (r) => r.theme === 'light' && r.surface === 'sunken' && ['入力例', '選ぶ前の文字'].includes(r.target) },
  { id: 'C3', plan: '本人に聞く', title: '読み取り専用で、選んでいないCheckboxとRadioの形',
    note: '枠が無く、薄い地だけなので、四角や丸がほとんど見えない。「選んでいない」ことが目で分からない。案: 読み取り専用のときも、ふだんと同じ薄い枠を残す（3には届かないが、K1と同じ見え方になる）',
    match: (r) => ['Checkbox', 'Radio'].includes(r.component) && r.state === 'readOnly' && r.target === '形（地）' },
  { id: 'C4', plan: '本人に聞く', title: 'Selectの開いた一覧で、今いる項目の印',
    note: 'キーボードの現在地を示すものが、薄い地の色だけ。案: 地はそのままで、キーボードで動かしたときだけ、項目の内側に2pxのborder.focusedの線を足す',
    match: (r) => r.component === 'Select' && r.target === '今いる項目の地（フォーカスの印）' },
  { id: 'C5', plan: '本人に聞く', title: 'ButtonとIconButtonの、オンとオフの違い',
    note: '違いは色だけで（青と黒、面の濃さ）、色の見分けにくい人には伝わりにくい。読み上げには `aria-pressed` で伝わる。見た目は2026-12-25に決めたものなので、変えるかを聞く。案: IconButtonは、オンのときにアイコンの中を塗る。Buttonは、オンのときに印のアイコンを付けるよう文書に書く',
    match: (r) => r.target === 'オンとオフの色の差' },
  { id: 'C6', plan: '文書に書く', title: 'LightのSunkenの上の、Avatarの「離席中」の印',
    note: '`avatar.md` に、LightのSunkenでは印だけに頼らず、状態を文字でも添えると書く。形（欠けた丸）と読み上げでは区別できている',
    match: (r) => r.component === 'Avatar' && r.look === 'away' && r.theme === 'light' && r.surface === 'sunken' },
];

export interface LayoutItem { component: string; text: string; zoom: string; problem: Problem | null; lost: string | null }

export const layoutProposals: Proposal<LayoutItem>[] = [
  { id: 'L1', plan: '直す', title: '文字だけを200%にしたとき、小さい（`sm`）TextFieldとSelectの文字が枠からはみ出す',
    note: '高さが32で固定のため。`height` を `min-height` にし、1行の高さより低くならないようにする。試すと、ふだんの高さは変わらず、はみ出しも消えた',
    match: ({ component, zoom, problem }) => ['TextField', 'Select'].includes(component) && zoom === '文字だけ200%' && !!problem && ['切れる', 'はみ出し（部品）'].includes(problem.kind) },
  { id: 'L2', plan: '本人に聞く', title: '長い文字のButtonとTagが、狭い画面で横にはみ出す',
    note: '折り返さない作り（`white-space: nowrap`）のため。案: 入りきらないときだけ折り返す。または、文字を短くすることを `button.md` と `tag.md` に書く',
    match: ({ component, text }) => ['Button', 'Tag'].includes(component) && text === 'long' },
  { id: 'L3', plan: '文書に書く', title: '文字だけを200%にしたとき、Avatarの幅の広い頭文字（WW）の端が切れる',
    note: '一番幅の広い組で測った。日本語の1文字は切れない。`avatar.md` に、大切な場面では名前を画面にも書くと足す',
    match: ({ component, text, zoom }) => ['Avatar', 'AvatarGroup'].includes(component) && text === 'long' && zoom === '文字だけ200%' },
  { id: 'L4', plan: '文書に書く', title: '400%で、Selectの一覧のとても長い項目が、一度に全部は見えない',
    note: '項目が一覧の高さを超えると、キーボードでは続きを読めない（マウスや指では動かせる）。`select.md` に、説明は1〜2行までと書く',
    match: ({ component, text, lost }) => component === 'Select' && text === 'long' && !!lost },
  { id: 'L5', plan: '仕様', title: '長い値は、欄の中で「…」になる',
    note: '1行の欄なので決めてある（`select.md`）。TextFieldは欄の中で動かして、Selectは一覧を開いて、全部を読める',
    match: ({ component, problem }) => ['TextField', 'Select'].includes(component) && problem?.kind === '…で省く' },
];

export function proposalFor<T>(list: Proposal<T>[], item: T): Proposal<T> {
  const found = list.find(({ match }) => match(item));
  if (!found) throw new Error(`No proposal for ${JSON.stringify(item)}`);
  return found;
}
