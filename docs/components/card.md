# Card（2026-12-30承認）

作品や音楽を一覧に並べるカード。画像・題名・説明・下の段を1つにまとめ、`href` を渡すとカード全体が1つのリンクになる。

- 画像の無いもの、文字だけの一覧には使わない。[Link](link.md) と [Divider](divider.md) で並べる
- 一覧の列の数と間隔は、置く側のgridで決める。カードは親の幅いっぱいに広がる

Figma: `Card` ページ（516:18753）の `Card` セット（518:11320、16 variant）。コード: `packages/ui/src/components/Card/`。

## 使い方

```tsx
import { Card, IconButton, Tag } from '@aristocraft/ui';
import { Heart } from 'lucide-react';

<Card
  href="/works/festival"
  title="音楽フェスのサイト"
  media={<img src="/works/festival.jpg" alt="" />}
  footer={<><span>2026年</span><Tag size="sm">Web</Tag></>}
>
  3日間の出演者と時間割を、スマホで見やすくまとめた。
</Card>

<Card
  variant="cover"
  href="/works/city"
  title="街の明かりの地図"
  media={<img src="/works/city.jpg" alt="" />}
  top={<IconButton icon={Heart} label="お気に入りに入れる" shape="circle" />}
/>
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `title` | 文字列 | 必須 | `href` があるときは、この文字だけがリンクになる |
| `media` | 要素 | 必須 | 画像。場所いっぱいに広げ、はみ出す分を切り取る |
| `children` | 要素 | 無し | 説明。1〜2文 |
| `footer` | 要素 | 無し | 下の段。年、Tag、ボタン |
| `top` | 要素 | 無し | 画像の上端に重ねる段。`cover` だけ（ほかでは型エラー） |
| `href` | 文字列 | 無し | 渡すとカード全体を押せる。渡さないと、指しても押しても変わらない |
| `variant` | `plain`、`outlined`、`elevated`、`cover` | `plain` | 下の「見た目」 |
| `orientation` | `auto`、`vertical`、`horizontal` | `auto` | `auto` は、カードの幅が480px以上で横に並べる |
| `ratio` | `4/3`、`16/9`、`1/1` | `4/3` | 画像の比率。`cover` では使えない（型エラー） |
| `headingLevel` | 2〜6 | 3 | 題名の見出しの段。見た目は変わらない |

ほかの属性と `className` と `ref` は、一番外の `<div>` に付く。`href` は普通の `<a>` になる。Next.jsの `<Link>` には差し替えられない（[Tag](tag.md) と同じ）。

`media` の `alt` は、題名と同じことしか伝えないなら空にする。読み上げが二重になるため。

## 見た目

| variant | 使う所 | 画像の場所 |
|---|---|---|
| `plain`（枠なし） | はじめはこれ。作品の一覧 | 上（横並びでは左）。角はradius.400 = 16 |
| `outlined`（枠線） | 1枚ずつの範囲をはっきりさせたいとき | カードの8px内側 |
| `elevated`（影） | ほかより目立たせたいとき。指すと2px浮く | カードの8px内側 |
| `cover`（背景が画像） | 画像が主役のとき | カード全体。文字を画像の上に置く |

**LightのSunkenの上では、`plain` と `outlined` を使わない。**下の段の文字（text.subtlest）が4.496で、4.5に届かない（[色の規則1](../pf-08-semantic-color.md)）。`elevated` は自分の白い面を持つので使える。ほかの面では、下の段が5.12以上、説明が6.77以上、題名が11.15以上（`packages/ui/audit` で測った）。

### 寸法

| 項目 | 値 |
|---|---|
| カードの角 | radius.600 = 24。画像の角は radius.400 = 16（24 − 8） |
| 文字のまわり（`outlined`、`elevated`、`cover`） | 16。`outlined` と `elevated` は、カードの8と文字の8を足した数 |
| 画像と文字の間 | 縦は12。横は `plain` が20、`outlined` と `elevated` が16 |
| 題名と説明の間 / 下の段の前 | space.100 = 4 / space.300 = 12 |
| 横並びの画像の幅 | 中身の幅の40%。文字が長いと、画像も一緒に高くなる |
| `cover` の比率 | 3:4。横（480px以上）では16:9。文字が入らないときは下へ伸びる |

文字は、題名がheading.sm、説明がbody.sm（text.subtle）、下の段がlabel.sm（text.subtlest）。`cover` では全部を白（Darkのtext.default）にする。ページがLightでもDarkでも同じ。

画像が届くまでは、画像の場所をbackground.neutral.subtlestで塗って空けておく。`cover` だけは暗い灰色（Darkのelevation.surface.overlay）にする。画像の前に白い文字が出るため。

### 幅で形を変える

カードは**自分の幅**を見る（container query）。画面の幅は見ない。3列に並べた広い画面では縦、1列に広げたタブレットでは横になる。いつも同じ形にしたいときは `orientation` を渡す。

## 背景に使う画像

**`cover` には、白に近い画像を使わない。**使うなら、先に暗めに直す。

幕は薄いので、明るい画像では文字を読めない。真っ白な画像の上では、題名の比が1.55〜1.92しかない（4.5が必要）。

- **目安**: 文字のうしろになる所（下の3分の1）が、灰色の `#909090` より暗いこと。題名と説明を合わせて4行まで、幕だけで4.5以上になる（計算。文字の影とぼかしは数えていない）
- 説明は1〜2文にする。長いと文字が上へ伸び、幕の薄い所にかかる
- 部品は画像の明るさを調べない。画像を選ぶ人が見て決める

## `cover` の文字を読みやすくするしくみ

下から順に、画像、段々強くなるぼかし、幕、文字の影、文字。

| もの | 値 |
|---|---|
| 下の幕 | `color.background.scrim.bold`（黒50%）。文字のかたまりの88px上で0%。変わり方はsmoothstep（始まりの線が見えない曲線） |
| 上の幕 | `color.background.scrim.default`（黒40%）。`top` を渡したときだけ。上の段の48px下で0% |
| ぼかし | 1・2・4・6px。文字の96px上から始まり、32pxごとに次の強さが重なる |
| 文字の影 | `elevation.shadow.text` |
| 灰色のTagの地 | `color.background.scrim.subtle`（黒24%） |

### ぼかしは、画像のコピーを4枚重ねて作る

コピーごとに `filter: blur()` の強さを変え、`mask` で上の端を消す。CSSには、うしろをぼかす `backdrop-filter` もあるが使わない。2026-12-30に両方を作って比べた（Chromium 153、WebKit 26.6）。

- `backdrop-filter` は、WebKitではこの組み方でまったくぼけなかった（`-webkit-` を付けても同じ）。Chromiumでは、角と端にページの白がにじんだ
- コピーは、両方のブラウザで段々強くなった
- 重さ: `cover` を24枚並べて動かしたとき、Chromiumの1コマは、ぼかしありとなしのどちらも16.7ms（中央の値）。WebKitも17.0msで同じだが、ありのときだけ88msのコマが1回出た。画像の取得は増えない

そのため、**`cover` の `media` は5回描かれる**。渡すものに次の注意が要る。

- 動画や、動く部品は渡さない。5つが別々に動く。静止画だけにする
- 中に `id` を付けない。同じ `id` が5つになる
- `ref` は、最後に描く本物の画像を指す。コピーは読み上げと操作から外してある

## 状態と動き

| 状態 | 変わるもの |
|---|---|
| 指す | 画像が1.02倍になり、題名に下線が出る。`elevated` は2px浮き、影がshadow.liftedになる |
| 押す | カード全体が0.98に縮む。押せる範囲は縮まない |
| フォーカス | カードの2px外に [Focus Ring](focus-ring.md)。`plain` だけは8px外 |

- 動きはmotion.duration.vivace（100ms）。動きを減らす設定では、画像も、浮きも、縮みも動かさない。下線と影は変わる
- タッチでは、指したときの変化を出さない
- `href` の無いカードは、どれも変わらない。カードの中のボタンを指したり押したりしている間も、カードは変わらない
- `plain` の輪が遠いのは、文字がカードの端から始まるため。2pxでは輪が文字に触れる

### 題名の下線

CSSの下線（太さ0.08em、文字から0.2em）を使う。[Link](link.md) の「書き直す線」は使わない。Linkの線はJavaScriptが場所を計算して描くので、縮むカードの中では線がずれることがあるため。CardはブラウザでJavaScriptを動かさない。

## 操作と読み上げ

題名の `<a>` を、見えない `::after` でカード全体に広げている。読み上げでは題名だけがリンクになり、説明や下の段は普通の文として読まれる。

- `footer`・`top`・`children` の中のボタンとリンクは、カードの上に出してあり、別に押せる。Tabでは題名、中のボタンの順に進む（`top` の中は題名より先）
- **`href` のあるカードの文字は、マウスでなぞって選べない。**見えないリンクが上にあるため。写して使う文字（連絡先など）は、カードに入れない
- 強制カラーでは影と面の色が消えるので、枠線を出す。`cover` は幕とぼかしをやめて、文字のうしろをシステムの地の色にする

## Figmaとの違い

- **向き**: Figmaの部品は自分の幅で形を変えられない。`Orientation` で `Vertical` か `Horizontal` を選ぶ。`Horizontal` は `Default` だけを置いた（指したときの変わり方は縦と同じ）
- **ぼかし**: Figmaは背景のぼかし1枚を、上から下へ強くする。見た目は近いが、同じ絵にはならない
- **比率**: Figmaの画像は4:3だけ。`ratio` はコードだけにある
- **下線**: `Hovered` の題名は、Figmaだけの Text Style `Font/Heading/SM Underlined` を使う
- **画像が届く前の `cover`**: Figmaは薄い灰色、コードは暗い灰色
- 押したときの縮みと、画像の1.02倍は、Figmaには無い

## Figmaの生成

1. `node packages/ui/figma/card-stage.js` の出力を `use_figma` に渡す（セット）
2. `node packages/ui/figma/card-doc-stage.js` の出力を `use_figma` に渡す（ページ）

値は `card-spec.js`、例の中身を入れる処理は `lib/card-example.js`。画像・中身・下の段・上の段はスロットなので、部品を外さずに入れ替えられる。
