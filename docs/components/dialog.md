# Dialog（2026-12-29承認）

ページの中央に出る窓。開いている間、後ろのページは使えない。中身とボタンには何でも入れられる。

- 実行するかやめるかを聞く**確認の窓**は、Dialogの種類の1つ（`variant="confirmation"`）
- メニューや、指で払って閉じたいものは [Drawer](drawer.md) を使う
- 画面を移らずに読める短い内容だけに使う。長い手順や、あとで戻ってきたい内容はページにする

Figma: `Dialog` ページの `Dialog`（489:1319）。コード: `packages/ui/src/components/Dialog/`。Drawerと同じ部分は `packages/ui/src/components/Dialog/`。土台はBase UIのDialogとAlertDialog。

## 使い方

```tsx
import { Button, Dialog, DialogClose } from '@aristocraft/ui';

<Dialog
  title="作品を追加"
  closeLabel="閉じる"
  trigger={<Button>作品を追加する</Button>}
  actions={<><DialogClose><Button>キャンセル</Button></DialogClose><Button variant="primary" onClick={save}>追加する</Button></>}
>
  <TextField label="題名" />
</Dialog>

<Dialog
  variant="confirmation"
  title="下書きを削除しますか"
  trigger={<Button variant="danger">下書きを削除する</Button>}
  actions={<><DialogClose><Button>キャンセル</Button></DialogClose><DialogClose><Button variant="danger" onClick={remove}>削除する</Button></DialogClose></>}
>
  削除した下書きは、元に戻せません。
</Dialog>
```

| prop | 値 | 既定 |
|---|---|---|
| `title` | 文字。窓の名前。画面に見せないときも要る（無いと型エラー） | 必須 |
| `hideTitle` | 題名を画面に見せない。読み上げには残る | `false` |
| `children` | 中身。文、入力欄、画像など何でも。長いときはここだけがスクロールする | 必須 |
| `actions` | 下に並べるボタン。主のボタンを最後に書く。無ければ、ボタンの場所ごと無くなる | 確認の窓だけ必須 |
| `variant` | `default`、`confirmation`（確認の窓） | `default` |
| `size` | `sm`（400）、`md`（560）、`lg`（720 = layout.container.prose）。確認の窓はいつも400で、書くと型エラー | `md` |
| `trigger` | 開くボタン。ほかのきっかけで開くときは省き、`open` を使う | 無し |
| `open`、`defaultOpen`、`onOpenChange` | 開いているかを自分で持つとき。`onOpenChange` は、閉じたいという合図でも呼ばれる。`open` を変えなければ開いたまま | 無し |
| `initialFocus` | 開いたときにフォーカスを受ける要素の `ref` | 下の「操作」 |
| `closeLabel` | ×の読み上げの名前。日本語の画面では「閉じる」。確認の窓には×が無いので、書くと型エラー | `Close` |

- **押すと閉じるボタンは `DialogClose` で囲む。**Drawerの中でも同じものを使う。`onClick` も一緒に動く。保存が終わってから閉じたいボタンは囲まず、`open` で閉じる
- 中身を入れ替えるための専用の部品は無い。`children` と `actions` に書いたものがそのまま出る
- 言葉は [画面の言葉の決まり](../ui-writing.md) に合わせる。確認の題名は動詞で聞き、実行のボタンは題名と同じ動詞、やめるボタンは「キャンセル」

## 見た目

| 項目 | 値 |
|---|---|
| 面 / 影 | elevation.surface.overlay / elevation.shadow.overlay |
| 後ろの幕 | color.background.blanket |
| 角 | radius.600 = 24（ほかの部品と同じ角の形） |
| 余白 | space.500 = 20（上下左右とも） |
| 画面の端との間 | space.400 = 16。スマホでも中央に出る |
| 題名 | font.heading.md（20 / 28）、text.default。文字だけ |
| 中身 | font.body.md（16 / 28）、text.subtle。入れたものどうしの間はspace.400 = 16 |
| 題名と中身の間 | 14。題名の行は×と同じ高さ40で、その下に4、中身の上に4（フォーカスの輪が切れないための空き） |
| ボタンどうしの間 | space.200 = 8 |
| × | [IconButton](icon-button.md) のtertiary、40。窓の上と右からspace.200 = 8に置く。アイコンは上と右のどちらからも20になり、余白とそろう。フォーカスの輪はボタンの標準の形のまま、窓の中に収まる |
| 続きの線 | border.subtle、1。隠れている側にだけ出る |

ボタンの並びは、画面の幅で決まる（画面が480以上か）。

| 画面 | 並び |
|---|---|
| 480以上 | 右に寄せる。主のボタンが右 |
| 480未満 | 横いっぱいに同じ幅で並べる。主のボタンが右 |
| 480未満で、文字が半分の幅に入らない | 縦に積む。主のボタンが上 |

- 見る幅は窓ではなく、窓を置く画面の幅。400の窓も、パソコンではボタンを右に寄せるため
- **中のボタンの角は12のまま。**`pf-08-radius-border-shadow.md` の規則1では24 − 20 = 4になるが、Buttonの角は大きさで決まり、置く場所で変えない。ボタンは窓の角から離れていて、角の曲線が並んで見えない

文字は、Lightで8.66以上、Darkで6.77以上（`packages/ui/audit` で測った）。

## 操作

| 操作 | ふつうの窓 | 確認の窓 |
|---|---|---|
| ×を押す | 閉じる | ×が無い |
| 外側を押す | 閉じる | **閉じない** |
| Escキー | 閉じる | 閉じる（キャンセルと同じ） |
| 開いたときのフォーカス | 最初に押せるもの（ふつうは×）。指で開いたときは窓そのもの | いつも最初のボタン。だから**「キャンセル」を先に書く** |
| Tab | 窓の中で回る | 同じ |
| 閉じたあとのフォーカス | 開いたボタンに戻る | 同じ |

- 入力欄だけの窓では、`initialFocus` に最初の欄を渡す
- ×には [Tooltip](tooltip.md) を出さない。開くたびに名前が出て、Escキーが窓より先にTooltipを閉じるため
- 窓の中から別の窓を開ける。開いている間、下の窓にも幕がかかる

## 長い中身と、低い画面

- 中身だけがスクロールし、題名とボタンは残る。隠れている側に線が出る
- スクロールする中身には、Tabでも入れる。矢印キーで動かせる
- 題名とボタンで画面がほぼ埋まり、中身が80も残らないときは、窓の全体がスクロールする（横にしたスマホ、文字を大きくしたとき）
- スマホのキーボードが出ている間は、その上に収まる
- 後ろのページは動かない。スクロールバーのあるパソコンでも、横にずれない

## 動き

- 開くときはenter.large（400ms、16下から濃くなりながら）、閉じるときはexit.large（250ms）
- 動きを減らす設定では動かさず、duration.vivace（100ms）で濃さだけを変える
- Forced Colors（Windowsのコントラストテーマ）では、輪郭の線を出す

## 読み上げ

- `role="dialog"`。確認の窓は `role="alertdialog"`。名前は `title`、確認の窓では中身が説明として続けて読まれる
- 開いている間、後ろのページは読み上げからも外れる

## A2UI

カタログには登録していない。理由は [A2UI](../a2ui.md) の「まだできないこと」。

## 確かめていないこと

- iPhoneの実機。Base UI 1.8.0のコードには「iOSでは、ブラウザのバーが縮んでいると後ろのページを止められない」とある。iOS 26では、画面に固定した幕がバーの下まで届かないことがあり、Base UIの見本は別の置き方をしている。どちらも、実機で見てから直すかを決める
- 読み上げソフトでの聞こえ方（名前・説明・役割は、ブラウザが作る情報で確認した）

## Figmaの生成

1. `node packages/ui/figma/dialog-stage.js` の出力を `use_figma` に渡す（部品）
2. `node packages/ui/figma/dialog-doc-stage.js` の出力を渡す（ページ）

1は、部品がすでにあればその場で直す。`--check` を付けると、差だけを返す。スロットに入れた中身は消えない。

Figmaだけにある切り替え: `Layout`（Wide / Narrow / Stacked。上の並びの表の順）、`Show Top Line` と `Show Bottom Line`（続きの線）。コードでは自動で決まる。Figmaの `Content` は `children`、`Show Title` は `hideTitle` の逆。
