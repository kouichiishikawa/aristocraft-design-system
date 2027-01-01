// What to do about every pair that does not reach the ratio, and every layout problem. The first match counts.
// A result without a match stops run/report.ts, so nothing new goes into the list unnoticed.
import type { Problem } from './lib/layout.ts';
import type { Row } from './run/colors.ts';

export type Plan = '直す' | '文書に書く' | '文書に書いた' | '本人に聞く' | '承知' | '仕様';
export interface Proposal<T> { id: string; plan: Plan; title: string; note: string; match: (item: T) => boolean }

const FIELDS = ['TextField', 'TextArea', 'Select', 'DatePicker', 'DateRangePicker', 'AppointmentPicker', 'DateTimePicker', 'DateField', 'Checkbox', 'CheckboxGroup', 'Radio', 'RadioGroup'];

export const colorProposals: Proposal<Row>[] = [
  { id: 'K1', plan: '承知', title: '入力欄・Select・日付の5部品・Checkbox・Radioの薄い枠',
    note: '本人が承知で選んだ（2026-12-25と27。`text-field.md`、`checkbox.md`、色の規則5の例外）。変えない',
    match: (r) => FIELDS.includes(r.component) && ['枠', '時刻の枠', '形（枠）', '四角（枠）'].includes(r.target) },
  { id: 'K2', plan: '承知', title: 'リンクの色（LightのSunkenと、DarkのOverlayの訪問済み）',
    note: 'この2つの面ではSubtleを使うと、`link.md` に書いてある（2026-12-25に本人が決定）。色は `DEV-1207` で見直す',
    match: (r) => r.component === 'Link' && ((r.theme === 'light' && r.surface === 'sunken') || (r.theme === 'dark' && r.surface === 'overlay' && r.state === 'visited')) },
  { id: 'C2', plan: '文書に書いた', title: 'LightのSunkenの上の、入力例と選ぶ前の文字',
    note: 'この面にはできるだけ置かないと、`text-field.md`・`text-area.md`・`select.md`・`date-range-picker.md`・`appointment-picker.md`・`date-time-picker.md` に書いてある',
    match: (r) => r.theme === 'light' && r.surface === 'sunken' && ['入力例', '始まりの入力例', '終わりの入力例', '選ぶ前の文字'].includes(r.target) },
  { id: 'C4', plan: '承知', title: 'Selectの開いた一覧とMenuで、今いる項目の地',
    note: '薄い灰色にすると本人が決めた（2026-12-30、`select.md`、`menu.md`）。キーボードでは、3に届く2pxの輪が現在地を示す。マウスでは、ポインターのある所なので地だけ',
    match: (r) => ['Select', 'Menu'].includes(r.component) && r.target === '今いる項目の地' },
  { id: 'C5', plan: '承知', title: 'ButtonとIconButtonの、オンとオフの違い',
    note: '違いは色だけで（青と黒、面の濃さ）、色の見分けにくい人には伝わりにくい。読み上げには `aria-pressed` で伝わる。見た目は変えないと本人が決めた（2026-12-28）。使う側で補う方法は `button.md` と `icon-button.md` に書いてある',
    match: (r) => r.target === 'オンとオフの色の差' },
  { id: 'C6', plan: '文書に書いた', title: 'LightのSunkenの上の、Avatarの「離席中」の印',
    note: '状態を文字でも書くと、`avatar.md` に書いてある。形（欠けた丸）と読み上げでは区別できている',
    match: (r) => r.component === 'Avatar' && r.look === 'away' && r.theme === 'light' && r.surface === 'sunken' },
  { id: 'C7', plan: '承知', title: 'SegmentedControlの、選んだ所の白い面と溝の差',
    note: '本人が絵と値を見て選んだ（2026-12-28、`segmented-control.md`）。選んだ所は文字の濃さと影、読み上げでも分かる',
    match: (r) => r.component === 'SegmentedControl' && r.target === '選んだ所の面' },
  { id: 'C8', plan: '承知', title: 'Switchの、オフの薄い溝と、Lightの白い丸',
    note: '本人が絵と値を見て選んだ（2026-12-30、`switch.md`、色の規則5の例外）。名前が必ず左にあり、行の全体が押せる。オンとオフは丸の左右でも分かる',
    match: (r) => r.component === 'Switch' && r.look === 'オフ' && ['溝', '丸'].includes(r.target) },
  { id: 'C9', plan: '文書に書いた', title: 'DarkのSwitchの、オンに乗せている間と押している間の白い丸',
    note: 'その間だけのことで、ふだんは3.44。`switch.md` に書いてある',
    match: (r) => r.component === 'Switch' && r.look === 'オン' && r.target === '丸' && r.theme === 'dark' && ['hovered', 'pressed'].includes(r.state) },
  { id: 'C10', plan: '文書に書いた', title: 'LightのSunkenの上の、Card（枠なし・枠線）の下の段',
    note: 'この面では枠なしと枠線を使わないと、`card.md` に書いてある（色の規則1）。影のカードは自分の面を持つので届く',
    match: (r) => r.component === 'Card' && r.target === '下の段' && r.theme === 'light' && r.surface === 'sunken' },
  { id: 'C11', plan: '承知', title: 'Tabsの、選んだ所の灰色の面と、まわりの面の差',
    note: '薄い灰色にすると本人が絵を見て決めた（2026-12-30、`tabs.md`）。選んだ見出しは、文字の濃さと読み上げでも分かり、中身がすぐ下に出る。強制カラーでは、システムの選択の色になる',
    match: (r) => r.component === 'Tabs' && r.target === '選んだ所の面' },
  { id: 'C12', plan: '承知', title: 'DateRangePickerの、期間の帯と候補の線',
    note: '薄い灰色にすると本人が絵を見て決めた（2026-12-31、`date-range-picker.md`）。期間は、3に届く両端の丸、下の文（「1月13日〜21日」）、読み上げでも分かる。強制カラーでは、帯の線がはっきり出る',
    match: (r) => r.component === 'DateRangePicker' && ['帯', '候補の線'].includes(r.target) },
];

export interface LayoutItem { component: string; text: string; zoom: string; problem: Problem | null; lost: string | null }

export const layoutProposals: Proposal<LayoutItem>[] = [
  { id: 'L2', plan: '仕様', title: '長い文字のButtonとTagは、狭い場所で「…」になる',
    note: '1行のまま、入りきらない文字は末尾を「…」にする（本人の決定、2026-12-28）。読み上げの名前は全文のまま。文字の長さの目安は `button.md` と `tag.md`',
    match: ({ component, problem }) => ['Button', 'Tag'].includes(component) && problem?.kind === '…で省く' },
  { id: 'L7', plan: '仕様', title: '1件ずつの形のTableの、並べ替えのボタンの長い列名は「…」になる',
    note: 'Buttonと同じ。読み上げの名前は全文で、押すと開くMenuには折り返して出る。列名は1〜2語にすると、`table.md` に書いてある',
    match: ({ component, problem }) => component === 'Table' && problem?.kind === '…で省く' },
  { id: 'L8', plan: '仕様', title: '400%で、横に動かす形のTableの右の列が、動かすまで見えない',
    note: '表は、WCAG 1.4.10が横に動かすことを認めている。題名の列が残り、キーボードでも動かせる。動かしたくない表は、1件ずつの形にする（`table.md`）',
    match: ({ component, zoom, lost }) => component === 'Table' && zoom === '400%' && !!lost },
  { id: 'L3', plan: '文書に書いた', title: '文字だけを200%にしたとき、Avatarの幅の広い頭文字（WW）の端が切れる',
    note: '一番幅の広い組で測った。日本語の1文字は切れない。大切な場面では名前も画面に書くと、`avatar.md` に書いてある',
    match: ({ component, text, zoom }) => ['Avatar', 'AvatarGroup'].includes(component) && text === 'long' && zoom === '文字だけ200%' },
  { id: 'L4', plan: '文書に書いた', title: '400%で、Selectの一覧とMenuのとても長い項目が、一度に全部は見えない',
    note: '項目が一覧の高さを超えると、キーボードでは続きを読めない（マウスや指では動かせる）。説明は1〜2行までと、`select.md` と `menu.md` に書いてある',
    match: ({ component, text, lost }) => ['Select', 'Menu'].includes(component) && text === 'long' && !!lost },
  { id: 'L5', plan: '仕様', title: '長い値は、欄の中で「…」になる',
    note: '1行の欄なので決めてある（`select.md`）。TextFieldは欄の中で動かして、Selectは一覧を開いて、全部を読める',
    match: ({ component, problem }) => ['TextField', 'Select'].includes(component) && problem?.kind === '…で省く' },
  { id: 'L6', plan: '文書に書いた', title: '400%で、画面の幅より長い名前の見出しが、一度に全部は見えない',
    note: '列は横に動かせるので、続きは読める。名前は1〜2語にすると、`tabs.md` に書いてある',
    match: ({ component, text, zoom, lost }) => component === 'Tabs' && text === 'long' && zoom === '400%' && !!lost },
];

export function proposalFor<T>(list: Proposal<T>[], item: T): Proposal<T> {
  const found = list.find(({ match }) => match(item));
  if (!found) throw new Error(`No proposal for ${JSON.stringify(item)}`);
  return found;
}
