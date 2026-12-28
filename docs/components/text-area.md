# TextArea（2026-12-26承認）

複数行の入力欄。相談の内容や、チャットの入力に使う。3行から始まり、書いた分だけ伸びる。

Figma: `Text Area` ページの `Text Area` セット（384:2587、24 variant）。コード: `packages/ui/src/components/TextArea/`。

ラベル・説明・エラー・文字数・状態ごとの色・読み上げは、[TextField](text-field.md) と同じ。ここには違うところだけを書く。

## 使い方

```tsx
import { Button, IconButton, TextArea } from '@aristocraft/ui';
import { Plus } from 'lucide-react';

<TextArea label="ご相談の内容" name="message" required maxLength={1000} showCount description="1000文字まで" />

<TextArea label="質問" hideLabel shape="pill" minRows={1} value={question} onValueChange={setQuestion}
  top={files.map((file) => <Attachment key={file.id} file={file} />)}
  bottom={
    <>
      <IconButton icon={Plus} label="ファイルを添付" size="sm" shape="circle" />
      <Button size="sm" shape="pill" variant="primary">送信</Button>
    </>
  } />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `minRows` | 数 | `3` | 始まりの行数。チャットは1 |
| `shape` | `rounded`、`pill` | `rounded` | フォームは `rounded`、チャットは `pill` |
| `top` | 部品など | 無し | 文字の上。添付のカードなど。入りきらないと折り返す |
| `bottom` | 部品など | 無し | 文字の下。最初の物が左端、最後の物が右端に付く |

TextFieldの `size`・`type`・`before`・`after`・`clearable`・`clearLabel` は無い。大きさは1つだけ。ほかのpropsは同じで、`<textarea>` に付く。

## 寸法

| | rounded | pill |
|---|---|---|
| 角丸 | radius.300 = 12 | radius.600 = 24。行が増えても変わらない |
| 文字の左右の余白 | 12 | 16 |
| 文字の上下の余白 | 6 | 6 |
| 上下のスロットの余白 | 4 | 8 |
| 中に置くボタン | `size="sm"`（角丸8） | `size="sm"` の `pill`（角丸16） |

- 高さは、3行で96、1行で40。1行でボタンの段があると88
- 内側の角丸は、外側の角丸から余白を引いた値にする（12 − 4 = 8、24 − 8 = 16）。添付のカードも同じ

## 伸び方

`field-sizing: content` を使う。使えないブラウザでは始まりの行数のままで、欄の中がスクロールする。上限の行数は無い。

## チャットに使うとき

Enterで送るか改行にするか、送っている間の表示は、使う側で決める。Enterで送るなら、日本語の変換を確定するEnterでは送らないように `event.nativeEvent.isComposing` を見る。

## コントラスト

入力例の文字は、LightのSunkenの上で4.5に届かない（4.49）。この面にはできるだけ置かない。ほかの値は [TextFieldと同じ](text-field.md#コントラスト)。

## Figmaとコードの違い

- `minRows` は、Figmaでは切り替えの `Min 3 Rows` に当たる。オフで1行になる
- Figmaの `Filled` はコードには無い（[TextField](text-field.md) と同じ）

## Figmaの生成

`node packages/ui/figma/<名前>.js` の出力を、`text-area-stage.js`（セット）→ `text-area-doc-stage.js`（ページ）の順に `use_figma` へ渡す。先に [TextField](text-field.md) の `field-parts-stage.js` が要る。
