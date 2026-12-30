# Tabs（2026-12-30承認）

同じ場所に出す中身を、見出しで切り替える。作品の「概要」「ファイル」「メンバー」「設定」のように、**種類の違う中身のうち、一度に1つだけ見れば足りるとき**に使う。

- 同じ中身の見せ方を変えるとき（一覧と格子、ライトとダーク）は [SegmentedControl](segmented-control.md)
- 別のページへ移るときは [Link](link.md)
- 見比べる中身や、順に読む中身は、隠さずに見出しを付けて縦に並べる
- エラーや、必ず入れる欄を、開いていない中身に隠さない

Figma: `Tabs` ページ（545:404）の `Tabs`（545:976、6 variant）。中の部品の `Tab`（545:609、18）は同じページのPartsにある。コード: `packages/ui/src/components/Tabs/`（土台はBase UIのTabs）。

## 使い方

```tsx
import { Tabs } from '@aristocraft/ui';

<Tabs
  label="作品A"
  items={[
    { value: 'overview', label: '概要', content: <Overview /> },
    { value: 'files', label: 'ファイル', count: 12, countLabel: '12件', content: <Files /> },
    { value: 'settings', label: '設定', disabled: true, content: <Settings /> },
  ]}
/>
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 何の見出しか（例: 上にある題名） | 必須 | 画面には出ず、読み上げで伝わる |
| `items` | 見出しと中身の配列 | 必須 | 下の「項目」。6個くらいまで |
| `value`、`defaultValue`、`onValueChange` | 選んでいる項目の `value` | 選べる項目の先頭 | 同じ見出しをもう一度押しても、`onValueChange` は呼ばれない |
| `size` | `sm`、`md`、`lg` | `md` | Buttonと同じ高さ |
| `fullWidth` | | `false` | 親の幅いっぱいに広げ、見出しを同じ幅にする。短い名前が2〜3個のとき |
| `activation` | `auto`、`manual` | `auto` | `manual` では、矢印で移ったあと、EnterかSpaceで切り替わる。中身の読み込みに時間がかかるとき |
| `keepMounted` | | `false` | 選んでいない中身も、隠して残す。書きかけの文字を消したくないとき |

`value` は、必ず `items` の中のどれかを渡す。渡していないときに、選んだ項目が `items` から消えたら、選べる項目の先頭に移る。

### 項目

| | 備考 |
|---|---|
| `value` | 見分けるための値。画面には出ない |
| `label` | 名前。1〜2語の名詞 |
| `content` | 選んでいる間、下に出す中身 |
| `icon` | 名前の前のアイコン（`lucide-react`）。全部に付けるか、どれにも付けない |
| `count`、`countLabel` | 名前の後ろの数と、その読み方（`12件`）。必ず両方を渡す。片方だけだと型の検査で止まる |
| `disabled` | 選べないが、見える。使うことのない見出しは、`disabled` にせず `items` から外す |

## 見た目

| | sm | md | lg |
|---|---|---|---|
| 高さ | 32 | 40 | 48 |
| 左右の余白 | space.300 = 12 | space.400 = 16 | space.500 = 20 |
| 文字 | font.label.md | font.label.md | font.label.lg |
| アイコン / 文字との間 | 16 / 4 | 16 / 6 | 20 / 8 |

- 選んだ見出しの面は、両端が丸い薄い灰色（background.neutral.selected、radius.full）。青も、下の線も使わない
- 面と面の間は4、見出しと中身の間は12。列の下に線は無い
- **面の左端が、中身の左端とそろう。**文字の左端ではない
- 件数は [Badge](badge.md) のneutral・subtle・sm

| 状態 | 面 | 文字 / アイコン |
|---|---|---|
| 選んだ見出し | background.neutral.selected | text.default / icon.default |
| ほかの見出し | なし | text.subtle / icon.subtle |
| ほかの見出しに乗せる、押している間 | なし | text.default / icon.default |
| 使えない | 選んだ見出しの面は残す | text.disabled / icon.disabled。件数も薄くする |
| フォーカス | 面の2px外に [Focus Ring](focus-ring.md) | 変わらない |

文字の太さは、選んでも変えない。変えると、隣の見出しがずれる。

### 入りきらないとき

- 列だけを横に動かせる。ページは横に動かない。スクロールバーは出さない
- **続きがある側の端だけ**、32pxかけて薄くなる
- 選んだ見出しと、キーボードで移った見出しは、薄くなる所を避けて見える所まで動く。人が列を動かしたら、引き戻さない
- `fullWidth` では横に動かさず、長い名前は見出しの中で折り返す

画面の幅より長い名前は、一度に全部は見えない（400%に拡大したときなど）。名前は1〜2語にする。

## 動き

- 切り替えると、灰色の面が前の見出しから横に滑る（transition.move = 250ms）。途中でまた切り替えると、今ある場所から続く。入りきらない列も、同じ時間で動く
- 中身は動かさず、すぐ入れ替わる
- 動きを減らす設定では、面も列もすぐに移る
- 開いたときは滑らない。サーバーで描いたHTMLでも、選んだ見出しと中身が初めから見える
- Forced Colors（Windowsのコントラストテーマ）では、選んだ見出しをHighlightとHighlightText、使えない見出しをGrayTextで区別する

## キーボード

[W3C APGのTabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) のとおり。

| キー | 動き |
|---|---|
| Tab | 選んでいる見出しに入る。もう一度押すと中身へ |
| 左、右 | 隣の見出しへ移り、すぐ中身が変わる。端では反対の端に回る |
| Home、End | 最初・最後の見出しへ |
| Enter、Space | `manual` のとき、移った見出しの中身に切り替える |

- 使えない見出しにも移れるが、中身は変わらない。読み上げで、あることが伝わるようにするため
- 右から左に書く言語では、並びと矢印の向きがそろう。まわりの `dir` を読む

## 読み上げ

- `role="tablist"` の名前が `label`。見出しは `tab`、中身は `tabpanel` で、中身の名前は見出しの名前
- 件数のある見出しは「ファイル, 12件」と読まれる。数だけでは何の数か分からないので、`countLabel` を必ず渡す
- 閉じた中身は画面から外れる。`keepMounted` で残した中身も、読み上げとTabキーでは届かない
- ChromiumとWebKitで確認した。スクリーンリーダーの実機では未確認

## コントラスト

2026-12-30に、描いた色から計算した値（[docs/audits/colors.csv](../audits/colors.csv)）。4つの面のうち、一番低い値。

| | Light | Dark |
|---|---|---|
| 選んだ見出しの文字 | 12.45 | 8.84 |
| ほかの見出しの文字 | 6.32 | 6.77 |
| 件数 | 9.90 | 7.09 |
| フォーカスの輪 | 13.86 | 11.15 |
| 選んだ所の面と、まわりの面 | 1.11 | 1.13 |

**選んだ所の面とまわりの差は、WCAG 2.2の1.4.11の3に届かない。**薄い灰色にすると本人が絵を見て決めた（2026-12-30）。選んだ見出しは、文字の濃さと読み上げでも分かり、中身がすぐ下に出る。

## 作らないもの

| もの | 理由 |
|---|---|
| リンクの並び（見出しごとにURLが変わる形） | ページの移動は [Link](link.md) の役目。読み上げの種類も違う |
| 縦の並び | 使う画面がまだ無い |
| 下の線や青で示す形 | 灰色の面に決めた（2026-12-30、本人） |
| 入りきらない見出しをまとめる「もっと見る」 | 横に動かせば届く。多いなら画面を分ける |

## 使う側で気を付けること

- [SegmentedControl](segmented-control.md) とすぐ隣に並べない。形が似ていて、どちらが何を変えるか分かりにくい
- Tabsの中にTabsを入れない
- フォーカスの輪は、見出しの外へ4px出る。`overflow: hidden` の箱の端に置くときは、4pxの余白を取る

## A2UI

カタログの `Tabs`。`content` は部品のidで、2つ以上並べるときは `Stack` を使う。`activation` と `keepMounted` は書けない（[A2UI](../a2ui.md)）。

## Figmaとコードの違い

- Figmaでは、見出しは6個までで、`Show Tab 3`〜`Show Tab 6` で増やす。コードでは `items` の数だけ並ぶ
- `Width` のHugとFillは、コードでは `fullWidth`
- 中身と、横に動く列は、Figmaの部品には無い。例はページにある

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、この順に `use_figma` へ渡す。流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。

1. `tabs-stage.js`（`tab` → `tabs` の順）
2. `tabs-doc-stage.js`（ページ）
