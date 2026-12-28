# Tooltip（2026-12-28承認）

マウスを乗せたときと、キーボードで選んだときに出る短い文字。[IconButton](icon-button.md) の名前は自動で出るので、自分で書くのは、文字のあるButtonやLinkに短い補足を付けるときだけ。

**タッチでは出ない。**読まないと困ること（押せない理由、入力の決まり、エラー）は書かず、画面にいつも見せる。

Figma: `Tooltip` ページの `Tooltip`（451:9692）。コード: `packages/ui/src/components/Tooltip/`。土台はBase UIのTooltip。

## 使い方

```tsx
import { Button, IconButton, Tooltip, TooltipProvider } from '@aristocraft/ui';

<Tooltip content="PDF、2.4MB"><Button>資料をダウンロード</Button></Tooltip>

<TooltipProvider>
  <IconButton icon={SkipBack} label="前の曲" />
  <IconButton icon={SkipForward} label="次の曲" />
</TooltipProvider>
```

| prop | 値 | 既定 |
|---|---|---|
| `content` | 短い文字。リンクやボタンは入れられない（型エラーになる）。空なら出さない | 必須 |
| `side` | `top`、`right`、`bottom`、`left`。入らなければ反対側に出る | `top` |
| `children` | フォーカスを受ける部品を1つ（Button、Link、IconButtonなど）。受け取ったpropsと `ref` をDOMに渡すもの | 必須 |

- `TooltipProvider` で囲むと、1つ出たあと、隣のボタンに移ったときにすぐ出る。ツールバーのように並ぶボタンに使う
- IconButtonを囲むと、名前の代わりに `content` が出る。`content` は名前の後ろに続けて読まれるので、名前と同じ文字は書かない

## 見た目

| 項目 | 値 |
|---|---|
| 地 / 文字の色 | background.neutral.boldest / text.inverse（ページと逆。Light 18.99、Dark 17.62） |
| 文字 | font.label.sm（12 / 16） |
| 余白 | 上下 space.100 = 4、左右 space.200 = 8 |
| 角 | radius.200 = 8の円弧。高さ24では、ほかの部品の角の形（半径の1.6倍）が入らない |
| 最大の幅 | size.6000 = 240。超えると折り返す |
| 相手との間 | space.200 = 8 |
| 影、矢印 | なし |

## 動き

| 場面 | 動き |
|---|---|
| マウスを乗せる | 0.6秒後に出る（Base UIのはじめの値） |
| キーボードで選ぶ | すぐ出る |
| 離れる、押す、Escキー | 消える。Escキーではフォーカスは動かない |
| 吹き出しの上にマウスを移す | 消えない（WCAG 2.2の1.4.13） |
| タッチ | 出ない |

- 出るときはduration.moderatoで4px動きながら現れ、消えるときはduration.allegro。`TooltipProvider` の中で隣へ移ったときは動かさない
- 動きを減らす設定では、位置を動かさず、duration.vivaceで濃さだけを変える
- 固定のヘッダーや、開いたSelectの一覧より手前に出る
- Forced Colors（Windowsのコントラストテーマ）では、輪郭の線を出す

## 読み上げ

- 吹き出しは読み上げから外してある。IconButtonでは名前（`aria-label`）が、`Tooltip` では隠した文がつながった説明（`aria-describedby`）が、同じことを伝える
- 説明は、吹き出しが出ていないときも読める。タッチで読み上げを使う人にも届く
- 相手にもとから `aria-describedby` があれば、その後ろに足す

## サーバーでの描画

サーバーで描いたHTMLでも、相手の部品は同じに見えて押せる。吹き出しが出るのはJavaScriptが動いたあと。Astroでは、`client:load` などを付けた島の中に置く。`TooltipProvider` と中のボタンは、同じ島に入れる。

## 作らないもの

- 見出し・リンク・ボタンの入る吹き出し。必要になったら、押して開く別の部品（Popover）にする
- 矢印、大きさの種類、押すと出る形

A2UIのカタログには載せていない（理由は [A2UI](../a2ui.md) の「まだできないこと」）。

## Figmaの生成

1. `node packages/ui/figma/tooltip-stage.js` の出力を `use_figma` に渡す（部品）
2. `node packages/ui/figma/tooltip-doc-stage.js` の出力を渡す（ページ）

1は、部品がすでにあればその場で直す。`--check` を付けると、差だけを返す。
