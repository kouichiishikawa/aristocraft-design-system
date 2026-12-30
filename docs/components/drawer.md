# Drawer（2026-12-29承認）

ページの下か右の端から出て、端から8離れて浮く面。指で払って閉じられる。開いている間、後ろのページは使えない。中身とボタンには何でも入れられる。

- スマホのメニュー、絞り込み、短い入力に使う
- 実行するかやめるかを聞くときは、[Dialog](dialog.md) の確認の窓を使う。払って閉じられるものは、答えを聞くのに向かない

Figma: `Drawer` ページの `Drawer`（489:1516）。コード: `packages/ui/src/components/Drawer/`。Dialogと同じ部分は `packages/ui/src/components/Dialog/`。土台はBase UIのDrawer。

## 使い方

```tsx
import { Button, DialogClose, Drawer, IconButton } from '@aristocraft/ui';

<Drawer
  title="絞り込み"
  closeLabel="閉じる"
  trigger={<Button>絞り込む</Button>}
  actions={<><DialogClose><Button>キャンセル</Button></DialogClose><DialogClose><Button variant="primary">適用する</Button></DialogClose></>}
>
  …
</Drawer>

<Drawer side="right" title="メニュー" closeLabel="閉じる" trigger={<IconButton icon={Menu} label="メニュー" />}>…</Drawer>
```

| prop | 値 | 既定 |
|---|---|---|
| `side` | `bottom`、`right` | `bottom` |
| `title`、`hideTitle`、`children`、`actions`、`trigger`、`open`、`defaultOpen`、`onOpenChange`、`initialFocus`、`closeLabel` | [Dialog](dialog.md#使い方) と同じ。`actions` は省ける | |

- 押すと閉じるボタンは、Dialogと同じ `DialogClose` で囲む
- **×は外せない。**払う操作ができない人のため（WCAG 2.2の2.5.7）
- 書きかけがあるときに閉じる前に聞くには、`open` を自分で持ち、`onOpenChange(false)` が来たら確認の窓を開く（Storybookの `AsksBeforeClosing`）

## 見た目

| 項目 | `bottom` | `right` |
|---|---|---|
| 画面の端との間 | space.200 = 8 | 同じ |
| 大きさ | 幅は、端の8を除いて画面いっぱい。高さは中身に合わせ、上にspace.1200 = 48を残すまで | 幅400。スマホでは左にspace.1200 = 48を残す。高さは、端の8を除いて画面いっぱい |
| 角 | 4つともradius.600 = 24 | 同じ |
| 上の印 | 40 × 4、border.default、上からspace.200 = 8 | 無し |
| 余白 | space.600 = 24（上下左右とも） | 同じ |
| × | 上と右からspace.300 = 12に置く。アイコンはどちらからも24 | 同じ |

面・影・幕・題名・中身・続きの線、ボタンの並びは [Dialog](dialog.md#見た目) と同じ。

- 上の印は、払えることを知らせる飾り。読み上げとキーボードには×がある。面との差は1.62〜1.66で、図形に要る3に届かないが、これが無くても使えるので対象にならない
- 浮かせると決めたのは本人（2026-12-29）。16離す案も見比べ、スマホのDialogと見分けがつき、中身の幅も残る8にした
- 残した48のところは後ろのページが見え、押すと閉じる
- ホームバーや切り欠きが8より大きい端末では、その分まで離す

## 操作

閉じ方とフォーカスはDialogのふつうの窓と同じ。違うのは次のところ。

| 操作 | 動き |
|---|---|
| 払う（`bottom` は下、`right` は右） | 閉じる。面の半分を超えて引くか、速く払ったとき。足りなければ戻る |
| 反対や横へ引く | 閉じない |
| スクロールする中身を、途中で指で動かす | 中身が動くだけで、閉じない。一番上まで戻してそのまま引き続けても、そこで止まる |
| マウスで題名のあたりを引く | 指と同じ。中身の上では、払わずに文字を選ぶ |
| 開いたときのフォーカス | Drawerそのもの。名前が読まれ、次のTabで×に入る |

## 長い中身と、低い画面

[Dialog](dialog.md#長い中身と低い画面) と同じ。

## 動き

- 開くときはenter.large（400ms、画面の外から滑る）、閉じるときはexit.large（250ms）。速く払って離すと、残りは短くなる
- 引いている間は指についてきて、幕も薄くなる
- 動きを減らす設定では滑らず、duration.vivace（100ms）で濃さだけを変える。払う操作は残る（指の動きそのものなので）
- Forced Colorsでは、輪郭の線と上の印を出す

## 決めたこと（2026-12-29、本人）

- 向きは下と右の2つだけ
- 途中の高さで止まる形（Base UIの `snapPoints`）は作らない
- 公開サイトのスマホのメニューを下と右のどちらから出すかは、サイトの側で選ぶ（Headerは、この部品集では作らない。2026-12-30）

## A2UIと、確かめていないこと

[Dialog](dialog.md#a2ui) と同じ。払う操作は、Chromiumの指とマウスの入力で確認した。

## Figmaの生成

1. `node packages/ui/figma/drawer-stage.js` の出力を `use_figma` に渡す（部品）
2. `node packages/ui/figma/drawer-doc-stage.js` の出力を渡す（ページ）

流し直しと、Figmaだけにある切り替えは [Dialog](dialog.md#figmaの生成) と同じ。
