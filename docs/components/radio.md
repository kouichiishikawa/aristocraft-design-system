# Radio（2026-12-27承認）

いくつかの中から1つだけ選ぶ丸。`RadioGroup` に入れて使い、外で使うとエラーになる。いくつでも選べるときと、はい・いいえを選ぶときは [Checkbox](checkbox.md) を使う。

Figma: `Radio` ページ（414:4647）の `Radio`（414:4997、28 variant）、`Radio Group`（414:5314、8）、丸だけの `Radio Control`（414:4696、28）。コード: `packages/ui/src/components/Radio/`（Checkboxと共通の部分は `Checkbox/` の `Choice` で始まるファイル）。

この文書にはCheckboxと違うところだけを書く。状態の色、寸法、押せる広さ、フォームでの使い方、コントラストは [checkbox.md](checkbox.md) と同じ。

## 使い方

```tsx
import { Radio, RadioGroup } from '@aristocraft/ui';

<RadioGroup label="連絡の方法" name="reply" required error={errors.reply}>
  <Radio value="mail" label="メール" description="2日のうちに返します。" />
  <Radio value="phone" label="電話" />
  <Radio value="either" label="どちらでも" />
</RadioGroup>
```

| Radioのprop | 値 | 備考 |
|---|---|---|
| `label` | 文字など | 必須 |
| `value` | 文字列 | 必須。選んだときの `RadioGroup` の値 |
| `description`、`disabled` | 文字など、`true`・`false` | |

| RadioGroupのprop | 値 | 既定 | 備考 |
|---|---|---|---|
| `value`、`defaultValue`、`onValueChange` | 文字列か `null` | `null` | `null` は、まだ選んでいない |
| `label`、`hideLabel`、`description`、`error`、`required`、`disabled`、`readOnly`、`size`、`orientation`、`name` | | | [CheckboxGroup](checkbox.md#checkboxgroup) と同じ。`requiredLabel` は無い |

- **初めの値は選んでおかない。**選んであると、選び忘れに気づけない。必須なら `required` と `error` で伝える
- 一度選ぶと、何も選んでいない状態には戻せない。決めなくてよいときは「どちらでも」のような項目を足す

## 見た目

- 選んだ丸は、青い地に小さい点。点は `sm` が6px、`md` が8px。2026-12-27に6つの案を比べて、本人が選んだ
- 丸と点の角丸はradius.full。Focus Ringも丸い

## キーボードと読み上げ

- Tabでは、まとまりに1回だけ止まる。選んだ項目（まだ無ければ最初の項目）に入る
- 矢印で項目を移ると、移った先が選ばれる
- まとまりは `role="radiogroup"` で、必須とエラーを自分で伝える。だから `requiredLabel` は要らず、中の項目には `aria-invalid` を付けない

## 丸だけの部品

`RadioControl` は、見た目だけの丸。使いどころと、公開していない理由は [CheckboxControl](checkbox.md#四角だけの部品) と同じ。

## Figmaの生成

`checkbox-stage.js` を `radio-stage.js` に、`checkbox-doc-stage.js` を `radio-doc-stage.js` に読み替える（[checkbox.md](checkbox.md#figmaの生成)）。
