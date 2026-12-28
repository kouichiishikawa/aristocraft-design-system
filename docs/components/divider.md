# Divider（2026-12-28承認）

内容を分ける線。上下を分ける横の線と、左右を分ける縦の線がある。**余白だけで分かれて見えるときは使わない。**

Figma: `Divider` ページの `Divider` セット（451:9690、2 variant）。コード: `packages/ui/src/components/Divider/`。

## 使い方

```tsx
import { Divider } from '@aristocraft/ui';

<Divider />
<Divider orientation="vertical" />
<Divider role="separator" />
```

| prop | 値 | 既定 |
|---|---|---|
| `orientation` | `horizontal`、`vertical` | `horizontal` |
| `role` | `separator`。読み上げでも区切りを伝える（下） | なし（飾り） |

- 太さはborder.width.default = 1、色はborder.subtle。どちらも1つだけ
- **余白は持たない。**flexかgridの中に置き、`gap` で空ける
- 横の線は置いた場所の幅いっぱいに、縦の線は並びの高さいっぱいに伸びる。縦の線は、横に並べるflexかgridの中に置く
- 並びの先頭と最後には置かない。間だけに置く
- 真ん中に文字の入る形は無い。文字が要るなら見出しを使う

## 読み上げ

ふだんは飾りとして読み上げから外す。一覧の線を1本ずつ「区切り」と読むと、じゃまになるため。`role="separator"` は、見出しが無い所で話題が変わるときだけ使う。

Base UIのSeparatorはいつも `role="separator"` を付け、飾りにする設定が無いので使っていない。JavaScriptはいらず、Next.jsのServer Componentでも、Astroでも島にせずに使える。

## 見え方

線は飾りなので、コントラストの基準（3:1）は当てはまらない。面の上での値は、Lightで1.26〜1.27、Darkで1.13（sunken）〜1.26。Forced Colors（Windowsのコントラストテーマ）でも線は残る。

## Figmaの生成

1. `node packages/ui/figma/divider-stage.js` の出力を `use_figma` に渡す（セット）
2. `node packages/ui/figma/divider-doc-stage.js` の出力を渡す（ページ）

1は、部品がすでにあればその場で直す。`--check` を付けると、差だけを返す。
