# Switch（2026-12-30承認）

押すとすぐに効く設定の、オンとオフを切り替える。左に設定の名前、右の端に切り替えがある。

| 使う場面 | 部品 |
|---|---|
| 押したらすぐに効く設定（音、通知、動きを減らす） | Switch |
| フォームで送る答えや同意。送信か保存を押すまで効かない | [Checkbox](checkbox.md) |
| 見え方を、名前のある2つ以上から選ぶ（格子と一覧、ライトとダーク） | [SegmentedControl](segmented-control.md) |
| 道具の並びの中の、アイコンだけの切り替え | [IconButton](icon-button.md) の `pressed` |

迷ったら、「オフの反対」に別の名前があるかで決める。「格子」の反対は「一覧」なのでSegmentedControl、「音を出す」の反対は「出さない」だけなのでSwitch。

Figma: `Switch` ページ（524:11620）の `Switch`（524:19925、24 variant）と、溝と丸だけの `Switch Control`（524:11673、24）。コード: `packages/ui/src/components/Switch/`。土台はBase UIのSwitchとField。

## 使い方

```tsx
import { Divider, Switch } from '@aristocraft/ui';

<Switch label="音を出す" description="画面を開いたとき、曲を小さな音で流す。"
  checked={sound} onCheckedChange={setSound} />
<Divider />
<Switch label="動きを減らす" checked={calm} onCheckedChange={setCalm} />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字など | 必須 | 設定の名前。リンクを入れてもよい。リンクを押しても切り替わらない |
| `description` | 文字など | 無し | 名前の下の2行目 |
| `size` | `sm`、`md` | `md` | 下の「寸法」 |
| `checked`、`defaultChecked`、`onCheckedChange` | | `false` | `checked` を渡すと、使う側が値を持つ。設定は `onCheckedChange` で、すぐに効かせる |
| `readOnly` | `true`、`false` | `false` | 見せるだけで変えられない。フォーカスは入る |
| `disabled` | `true`、`false` | `false` | 使い分けは [README.md の2.2](README.md#無効の使い分け2026-12-25dev-1242) |
| `name`、`value` | 文字列 | 無し、`on` | フォームの中に置いたとき、オンなら送られる。`reset` で初めの値に戻る |

`className` と `style` は一番外の要素に、`ref` とほかのpropsは `role="switch"` の要素に付く。幅はいつも親の幅いっぱい。広い画面では、名前と切り替えが離れすぎないように、親の幅を決める。

### 文字の書き方

- 名前は設定の名前にして、オンとオフで変えない。変えると、今の状態なのか、押したあとの状態なのかが分からなくなる
- 「音を出す」と書く。「音をオンにする」とは書かない。オフのときに意味が逆に読める
- オンとオフの文字は出さない。丸の位置と色、読み上げで伝わる

### 続けて並べるとき

間に [Divider](divider.md) を置く。線と行の間は、上下にspace.300 = 12ずつ空ける。まとまりの見出しは画面の側で書く。

## 見た目

| 状態 | オフの溝 | オンの溝 | 丸 |
|---|---|---|---|
| ふだん | background.neutral.default.hovered | background.brand.bold | icon.static.white、elevation.shadow.rest |
| hover | background.neutral.default.pressed | background.brand.bold.hovered | 同じ |
| 押している間 | background.neutral.default.pressed | background.brand.bold.pressed | 同じ |
| フォーカス中 | 溝の2px外に [Focus Ring](focus-ring.md) | 同じ | 同じ |
| 読み取り専用 | background.neutral.subtlest、1px border.default | background.neutral.subtlest、線なし | オフはicon.subtlest、オンはicon.default。影なし |
| 無効 | background.disabled、1px border.disabled | 同じ | icon.disabled、影なし。名前はtext.disabled |

- オフの溝は、名前に `hovered` の付くトークンをふだんの色に使う。`background.neutral.default` では薄すぎて、画面の地に紛れるため
- 名前や説明に乗せたり押したりしたときも、溝の色が変わる。文字の中のリンクに乗せたときは変わらない
- どの状態でも、文字の位置と行の高さは動かない
- 長い名前は折り返す。溝は1行目の高さの真ん中に置く

### 寸法

| size | 溝 | 丸 | 名前 | 押せる高さ |
|---|---|---|---|---|
| `sm` | 40 × 24 | size.500 = 20 | font.body.sm（14 / 行24） | 36 |
| `md` | 48 × 28 | size.600 = 24 | font.body.md（16 / 行28） | 40 |

- 丸のまわりはspace.050 = 2。名前と溝の間はspace.400 = 16。説明はfont.body.sm
- 行のどこを押しても切り替わる。説明と、名前と溝の間も押せる。上下には6pxずつ広げてある（[Checkboxと同じ](checkbox.md#寸法)）

## 動き

- 丸は、duration.allegro = 150ms、easing.out.practicalで横に滑る。溝の色も同じ長さで変わる
- 動きを減らす設定では、すぐに切り替わる
- 右から左に書く言語では、並びと丸の向きが逆になる

## 操作と読み上げ

| 操作 | 動き |
|---|---|
| Tab | 切り替えに入る。もう一度押すと外に出る |
| Space、Enter | 切り替わる |

- 読み上げでは、名前・説明・オンかオフか・読み取り専用・無効が `switch` として伝わる（Chromiumのアクセシビリティツリーで確認した。スクリーンリーダーの実機では未確認）
- 強制カラー（Windowsのコントラストテーマ）では、溝に線が出る。オンは溝がHighlight、丸がHighlightTextになり、オフと色が入れ替わる。無効はGrayText

## コントラスト

`packages/ui/audit` で測った値（2026-12-30）。面は標準・Sunken・Raised・Overlayの順。

| | Light | Dark |
|---|---|---|
| オフの溝と画面 | 1.26、1.25、1.27、1.27 | 1.19、1.13、1.26、1.26 |
| オフの丸と溝 | 1.36、1.72、1.27、1.27 | 15.86、18.42、12.56、9.53 |
| オンの溝と画面 | 4.23、3.33、4.56、4.56 | 5.52、6.10、4.60、3.49 |
| オンの丸と溝（ふだん / hover / 押している間） | 4.56 / 6.13 / 8.84 | 3.44 / 2.64 / 2.06 |

**オフの溝は、WCAG 2.2の1.4.11が求める3に届かない。**入力欄の枠（1.65 / 1.55）よりも薄い。Lightでは丸も白いので、オフの切り替えがあることに気づきにくい人がいる。本人が、数字と絵を見たうえで、この明るさを選んだ（2026-12-30）。[色の規則5](../pf-08-semantic-color.md) の例外。

- オンとオフの違いは、溝の色だけでなく、丸の左右でも分かる
- 名前が必ず左にあり、行の全体が押せるので、溝が見えなくても使える
- 見落とすと困る設定では、今の状態を近くに文字でも書く
- Darkのオンは、乗せている間と押している間だけ、白い丸と溝の差が3より小さい。ふだんは3.44

## 作らないもの

| もの | 理由 |
|---|---|
| 丸を引く操作 | 押せば切り替わる。引く途中の値を持つと、すぐ効く設定に合わない |
| エラー、必須 | 設定は、オンでもオフでも正しい。答えが要るならCheckbox |
| 保存待ちの見た目 | 先に切り替え、保存に失敗したら `checked` を戻して、理由を文字で知らせる |
| 専用のまとまり | StackとDividerで並べられる |
| 丸の中の印 | 位置と色で分かる |

## A2UI

カタログの `Switch`。`checked` は双方向で、今の設定を必ずデータに入れる。`required`・`error`・`@checks` は無い（[A2UI](../a2ui.md)）。

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、この順に `use_figma` へ渡す。流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。

1. `focus-ring-stage.js` と `field-parts-stage.js`（先に無いと止まる）
2. `switch-stage.js control` → `switch`
3. `switch-doc-stage.js`（ページ。間の線に `divider-stage.js` の部品を使う）
