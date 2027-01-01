# IconButton（2026-12-25承認）

アイコンだけのボタン。メニューの開閉、テーマ切替、閉じる、再生、SNSへのリンクに使う。文字を入れられる場所では [Button](button.md) を使う。

Figma: `Icon Button` ページの `Icon Button` セット（346:1078、138 variant）。コード: `packages/ui/src/components/IconButton/`。

## 使い方

```tsx
import { IconButton } from '@aristocraft/ui';
import { Menu, Star, X } from 'lucide-react';

<IconButton icon={Menu} label="メニューを開く" onClick={open} />
<IconButton icon={X} label="閉じる" size="sm" onClick={close} />
<IconButton icon={Star} label="お気に入り" pressed={saved} onClick={toggle} />
<IconButton brand="github" label="GitHub" href="https://github.com/…" external externalLabel="（新しいタブで開く）" />
```

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `label` | 文字列 | 必須 | 名前。読み上げに使い、[Tooltip](tooltip.md) に自動で出る（下の「名前の表示」） |
| `tooltip` | `top`、`right`、`bottom`、`left`、`false` | `top` | 名前を出す場所。`false` は出さない |
| `icon`、`brand` | Lucideのアイコン、`BrandIcon` のロゴ名 | どちらか1つが必須 | 両方は渡せない |
| `variant` | `default`、`primary`、`secondary`、`tertiary`、`danger` | `tertiary` | 色は [Buttonの表](button.md) と同じ |
| `size` | `sm`、`md`、`lg` | `md` | 下の「寸法」 |
| `shape` | `rounded`、`circle` | `rounded` | |
| `pressed` | `true`、`false` | 無し | オンとオフを切り替えるボタンだけに渡す（下） |
| `loading`、`disabled` | `true`、`false` | `false` | `loading` はアイコンをSpinnerに替える。箱の大きさは変わらない |
| `href` | リンク先 | 無し | 渡すと `<a>` になる。`pressed`・`loading`・`disabled` とは一緒に使えない |
| `external`、`externalLabel` | [Link](link.md) と同じ | `false`、`(opens in a new tab)` | `href` があるときだけ |

使えない組み合わせは型エラーになる。Next.jsの `<Link>` で描くときは、`href` と一緒に `render={<NextLink href="…" />}` を渡す。

## 名前の表示（2026-12-28）

`label` は、マウスを乗せたときと、キーボードで選んだときに [Tooltip](tooltip.md) に出る。何も書かなくてよい。読み上げの名前は今までどおり `aria-label` で、Tooltipは読み上げから外してあるので、二重に読まない。

| 場面 | 出すか | 理由 |
|---|---|---|
| ふだん、`loading`、フォーカスできる無効（`disabled` と `focusableWhenDisabled`） | 出す | フォーカスを受けるので、何のボタンか分かるようにする |
| ふつうの無効（`disabled`） | 出さない | キーボードで選べず、ブラウザとReactもマウスの動きを渡さない。無効のボタンの名前も見せたいときは、フォーカスできる無効にする |
| 開いたメニューやDialogがある間（`aria-haspopup` があり、`aria-expanded` が `true`） | 出さない | 開いたものに重なるため。ページの一部を開くだけのボタン（`aria-haspopup` なし）では出す |
| `external` のリンク | 名前と `externalLabel` を出す | 新しいタブで開くことが、アイコンだけでは見て分からないため |
| `Tooltip` で囲んだとき | 囲んだ `Tooltip` だけを出す | 2つ重ねないため |

- `tooltip={false}` は、同じ名前がすぐ横の画面に出ているときだけ使う
- タッチでは出ない。アイコンだけで分からないボタンには、文字のある [Button](button.md) を使う
- サーバーで描いたHTMLでも、見た目と読み上げの名前は同じ。名前が出るのはJavaScriptが動いたあと。Astroでは、`client:load` などを付けた島の中でだけ出る

## 寸法

| size | 箱 | アイコンとSpinner | `rounded` の角丸 |
|---|---|---|---|
| `sm` | size.800 = 32 | 16 | radius.200 = 8 |
| `md` | size.1000 = 40 | 16 | radius.300 = 12 |
| `lg` | size.1200 = 48 | 20 | radius.300 = 12 |

`circle` はradius.full。

押せる範囲は、どの大きさでも48 × 48px。箱より外へ、`sm` は8px、`md` は4pxはみ出す。隣と重ならないように、**`sm` は16px以上、`md` は8px以上あけて並べる。**

押している間は、[Button](button.md) と同じように0.98に縮む。押せる48 × 48pxは縮まない。

## オンの状態（`pressed`）

お気に入りやミュートのように、押すたびにオンとオフが入れ替わるボタンに使う。`aria-pressed` が付き、オンの見た目はどの `variant` でも同じになる。

| 状態 | 面 | アイコン | コントラスト（Light / Dark） |
|---|---|---|---|
| ふだん、フォーカス中 | background.selected.hovered | text.selected | 4.61 / 4.75 |
| hover、押している間 | background.selected.pressed | text.brand.bold | 5.39 / 5.39 |
| 無効 | オフの無効と同じ | オフの無効と同じ | |

- **オンとオフで `label` を変えない。**「お気に入り」のままにする。「お気に入りから外す」に変えると、読み上げが「お気に入りから外す、オン」になって意味が逆になる
- 開くと×に替わるメニューのように、アイコンと名前が替わるボタンには使わない。`pressed` を渡さず、`label` と `icon` を替える
- オンとオフの違いは色だけ。塗った形に替えられるアイコン（星など）は使う側で替え、必要なら近くに文字で書く
- Lightのelevation.surface.sunkenとDarkのelevation.surface.overlayの上では、オンの面が地とほとんど同じ色になる（1.03と1.04）。アイコンの色では見分けられるが、できるだけほかの面に置く（2026-12-25に本人が了承）
- Forced Colors（Windowsのコントラストテーマ）では、オンをHighlightの色で塗る

## Figmaとコードの違い

Figmaの `Variant` はDefault・Primary・Tertiaryだけで、`Secondary` と `Danger` はコードだけにある。`Selected=True` はどの `Variant` でも同じ見た目なので、Tertiaryにだけ置いた。オンのLoadingは無い。

## Figmaの生成

1. `node packages/ui/figma/icon-button-stage.js` の出力を `use_figma` に渡す（セット）
2. `node packages/ui/figma/icon-button-doc-stage.js` の出力を `use_figma` に渡す（ページ）

流し直しと `--check` は [TextFieldと同じ](text-field.md#figmaの生成)。使っている側で変えたアイコンと角丸も残る。
