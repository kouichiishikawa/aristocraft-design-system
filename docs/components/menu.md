# Menu（2026-12-30承認）

ボタンから開く、操作の一覧。1つの物にできることが3つ以上あり、いつも使うわけではないときに使う。

よく使う1つか2つの操作は、一覧に入れずに [Button](button.md) で見せる。値を選ぶなら [Select](select.md)、すぐ効く設定なら [Switch](switch.md)。サイトの主なページへの行き先は、隠さずに [Link](link.md) で並べる。

Figma: `Menu` ページ（537:12390）の `Menu`（537:13378、3 variant）。中の部品の `Menu Item`（537:13231、60）、`Menu Group Label`（537:13238、3）、`Menu Divider`（537:13245、3）は同じページのPartsにある。コード: `packages/ui/src/components/Menu/`（土台はBase UIのMenu）。

## 使い方

```tsx
import { Button, IconButton, Menu } from '@aristocraft/ui';
import { ChevronDown, Copy, Ellipsis } from 'lucide-react';

<Menu
  trigger={<Button iconAfter={ChevronDown}>操作</Button>}
  items={[
    { label: '複製する', icon: Copy, shortcut: '⌘D', onSelect: copy },
    { label: '作品を見る', icon: Eye, href: '/works/a' },
    'divider',
    { label: '削除する', icon: CircleX, danger: true, onSelect: askBeforeDeleting },
  ]}
/>

<Menu align="end" trigger={<IconButton icon={Ellipsis} label="作品Aの操作" />} items={items} />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `trigger` | `Button` か `IconButton` | 必須 | 文字のあるButtonには下向きの矢印（`iconAfter`）、IconButtonには横の「…」を付ける |
| `items` | 項目の配列 | 必須 | 下の「項目」 |
| `size` | `sm`、`md`、`lg` | `md` | ボタンの `size` と同じにする |
| `align` | `start`、`end` | `start` | ボタンのどちらの端にそろえるか。画面の右端のボタンでは `end` |
| `open`、`defaultOpen`、`onOpenChange` | | | 開いているかを、使う側が持つとき |

### 項目

種類を書くpropは無い。何を渡したかで決まり、2つの種類を混ぜると型の検査で止まる。

| 種類 | 渡すもの | 押すと |
|---|---|---|
| 操作 | `onSelect`。消すなど、戻せない操作は `danger` も | 呼んで閉じる |
| リンク | `href`。ルーターのリンクは `render` | 移って閉じる |
| オンとオフ | `checked`、`onCheckedChange` | 切り替わり、**開いたまま** |
| 1つだけ選ぶ組 | `{ heading, options, value, onValueChange }` | 選んだ所が移り、**開いたまま** |
| 2段目 | `items` | 横に開く。3段目は作れない |
| 見出しの付いた組 | `{ heading, items }` | |
| 線 | `'divider'` | |

どの項目も、次のものを持てる。

| | 備考 |
|---|---|
| `label` | 名前。「〜する」で書く。頭の文字を打つと、その項目へ移る |
| `description` | 2行目。1〜2行までにする。長いと、400%に拡大したときに、キーボードでは続きを読めない |
| `icon` | 名前の前のアイコン（`lucide-react`）。全部の項目に付けるか、どれにも付けない |
| `disabled` | 移れて読めるが、押せない。リンクには付けられない。行けないリンクは出さない |
| `shortcut` | 同じことをするキー。`⌘D` など。2段目を開く項目には付けられない |

**`shortcut` は見せるだけ。**キーを受け取る処理は、使う側が書く。書いていないキーは出さない。

**戻せない操作は、押してもすぐには消さない。**`onSelect` で [Dialog](dialog.md) を開いて確かめる。「削除する」は一番下に置き、上に線を引く。

### 配列で渡す理由

Selectの `options` と同じ形にした。子の部品を並べる形にしなかったのは、次の3つのため。

- 2段目より深い一覧や、押せないのに `onSelect` の無い項目を、型で止められる
- A2UIのメッセージも項目の配列なので、同じ形でつなげる
- 部品の名前が `Menu` の1つで済む

## 見た目

| | 値 |
|---|---|
| 場所 | ボタンの4px下。下に場所が無いときだけ上。画面の端からは出ない |
| 面 | elevation.surface.overlay、1px border.subtle、elevation.shadow.floating、角丸radius.400 = 16、内側の余白4 |
| 幅 | 一番長い項目に合わせて160〜288。超える名前は折り返す |
| 高さ | 画面に入るだけ。入らなければ中で動く |
| 項目の高さ | 32・40・48。説明が付くか、名前が折り返すと伸びる |
| 項目の左右の余白 | 8・12・16。角丸radius.300 = 12（面の16から余白の4を引いた値） |
| 文字 | 名前はfont.body.md（16）。説明・見出し・キーは14でtext.subtle |
| 動き | 開くときはenter（250ms）、閉じるときはexit（150ms）。ボタンの側へ4px動く。動きを減らす設定では、100msのフェードだけ |

`md` では、項目の左端がボタンの文字の左端とそろう。

| 項目の状態 | 見た目 |
|---|---|
| 指している（マウス） | 地background.neutral.subtle.hovered |
| 指している（キーボード） | 同じ地と、内側に2pxの輪（border.focused） |
| 戻せない操作 | 名前とアイコンがtext.status.error。指すとtext.status.error.bold |
| オン、選んだ | 右に青いチェック（text.selected）。地と文字の色は変えない |
| 使えない | 文字・アイコン・チェックがtext.disabled |
| 2段目を開いている | 地だけが残る。輪は2段目へ移る |

- **開いている間、ボタンは指したときの色のまま。**どのボタンの一覧かが分かる（2026-12-30、本人が決定）
- 2段目は8px離れて右に出る。右に無ければ左、どちらにも無ければ項目の下に重ねる。スマホではたいてい下になる
- スマホでも、下から出る形にせず、ボタンのそばに同じ形で出す
- 輪を出すかどうかの決まりは [Selectと同じ](select.md#一覧)。見た目も `packages/ui/src/styles/list.module.css` で共通にしている
- マウスで開いたときは、どの項目も指していない状態から始まる
- Forced Colors（Windowsのコントラストテーマ）では、指している項目はHighlightの線、使えない項目はGrayTextで区別する

## キーボード

[W3C APGのMenu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) のとおり。

| キー | ボタンで | 一覧で |
|---|---|---|
| Enter、Space | 開いて最初の項目へ | 押す |
| 下 | 開いて最初の項目へ | 次の項目。最後の次は最初 |
| 上 | 開いて最後の項目へ | 前の項目 |
| 右、左 | | 2段目を開く、閉じて戻る |
| 文字 | | その文字で始まる項目へ移る |
| Home、End | | 最初・最後の項目 |
| Esc | | 閉じる。1段目を閉じるとボタンに戻る |
| Tab | 次へ | 閉じて次へ |

使えない項目にも移れる。読み上げで、あることが伝わるようにするため。

## 読み上げ

- ボタンは `aria-haspopup="menu"` と `aria-expanded` を持つ。一覧は `role="menu"` で、名前はボタンの名前
- 項目は `menuitem`、オンとオフは `menuitemcheckbox`、1つだけ選ぶ組は `menuitemradio`。組は見出しの名前を持つ
- 説明とキーは、名前のあとに `aria-describedby` で読まれる。名前には混ざらない
- `aria-keyshortcuts` は付けない。部品はキーを受け取らず、`⌘D` のような書き方から正しい値を作れないため
- Chromiumで確認した。スクリーンリーダーの実機では未確認

## コントラスト

2026-12-30に、描いた色から計算した値（[docs/audits/colors.csv](../audits/colors.csv)）。左がふだん、右が指しているとき。

| | Light | Dark |
|---|---|---|
| 名前 | 18.99 / 16.96 | 11.15 / 10.18 |
| 「削除する」の赤 | 6.39 / 8.13 | 5.57 / 6.46 |
| 説明、キー | 8.66 / 7.73 | 6.77 / 6.18 |
| 青いチェック | 6.13 / 5.47 | 4.55 / 4.15 |
| 指している地と、一覧の面 | 1.11 | 1.09 |

指している地と面の差は小さい。キーボードでは輪（3以上）で見分ける。マウスでは、ポインターのある所が指している項目。

## 作らないもの

| もの | 理由 |
|---|---|
| 右クリックで開く形 | 気づかれにくく、スマホでは使えない。要るときに別に決める |
| 3段目 | たどりにくい。多いなら画面を分ける |
| スマホで下から出す形 | ボタンのそばで足りる。大きな一覧は [Drawer](drawer.md) を使う |
| 外のサイトへの印 | 要るときは、名前に書く |

## 使う側で気を付けること

一覧は `<body>` の最後に描かれる。`z-index` は持たないので、アプリの一番外の要素に `isolation: isolate` を付ける（[Selectと同じ](select.md#使う側で気を付けること)）。

## A2UI

カタログの `Menu`。ボタンも中に含み、`label` と `iconOnly` で決める。項目は `action` か `href` のどちらか1つ。オンとオフ、1つだけ選ぶ組、2段目、`shortcut` は書けない（[A2UI](../a2ui.md)）。

## Figmaとコードの違い

- `Menu Item` の `Highlighted` はマウスで、`Focused` はキーボードで指した状態。コードにはどちらのpropも無い
- 2段目は、Figmaでは `Menu` をもう1つ横に置く
- 上・左に開いた形は、Figmaには無い

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、この順に `use_figma` へ渡す。流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。

1. `menu-stage.js all`（`item` → `label` → `divider` → `menu` の順に、1つずつでもよい）
2. `menu-doc-stage.js`（ページ）
