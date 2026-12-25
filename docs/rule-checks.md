# 決まりの検査（DEV-1244）

型検査やテストでは分からない決まりの違反を見つけて、CIを失敗させる。

```bash
npm run check:rules   # 検査そのものの試験 → 検査。1秒ほどで終わる
```

CIでは `ci.yml` の `Rule checks` で動く。違反があると、ファイル名と理由を出して終了コード1で終わる。

## 見ているもの

| 検査 | 違反になるもの | スクリプト |
|---|---|---|
| パッケージの境目 | [AGENTS.md](../AGENTS.md) の4つの決まりに反するimport・パス・`package.json` の依存 | `scripts/check-rules/boundaries.js` |
| 生の値 | `packages/ui/src` のCSSにある、トークンを通さない色と寸法 | `scripts/check-rules/css-values.js` |
| 部品のそろい | `packages/ui/src/index.ts` から出している部品に、story・文書・A2UIの登録のどれかが無い | `scripts/check-rules/coverage.js` |

### パッケージの境目

- importだけでなく、コードの中の文字列も見る。`new URL('../a2ui/…')` やStorybookの `stories` のように、文字列でほかのパッケージを指すものも見つけるため
- `packages/ui` が使ってよいnpmのパッケージは、`exceptions.js` の `uiPackages` に並べたものだけ。知らない名前のライブラリでも止まる。storyとテストだけで使うものは `uiTestPackages` に入れる

### 生の値

- 色: `#fff`、`rgb()` など、`red` などの色の名前。`Highlight` などのシステムの色は、`@media (forced-colors: active)` の中でだけ使える
- 寸法: 数と単位の全部（時間・角度・倍率・`var()` の2つ目の値も含む）
- 違反にしないもの: `0`、`100%`、単位の無い `1` と `-1`、`fr`、`z-index` や `flex` のように数や比を表すもの、`transparent` と `currentColor`
- `@media` と `@container` の幅も違反になる。CSS変数が使えない場所なので、どのbreakpointの値かを理由に書いて例外にする

### 部品のそろい

- story: 部品と同じフォルダの `*.stories.tsx` が、その部品をimportしている
- 文書: `docs/components/` に、部品の名前（`IconButton` なら `icon-button.md`）かフォルダの名前の文書があり、その部品の名前が出てくる
- A2UIの登録: `packages/a2ui/src/catalog.tsx` の `new Catalog(…)` に `A2ui` + 部品の名前がある

## 例外を足す

`scripts/check-rules/exceptions.js` に、`reason`（理由）を付けて足す。先に、トークンや今ある部品で書けないかを確認する。

```js
// rawValues: where は、CSSに書いたとおりのセレクター
{
  file: 'packages/ui/src/components/Button/Button.module.css',
  where: '.button',
  values: { '--button-press-scale': ['0.98'] },
  reason: 'The size while pressed has no token by decision (…)',
},

// coverage.a2ui: A2UIに出さない部品
a2ui: { ThemeToggle: { reason: 'The site switches the theme, not an agent.' } },
```

- 使われなくなった例外も失敗になる。直したら一覧からも消す
- 見えない文字の `.visuallyHidden` は、どの部品でも使えるようにしてある

## 見つけられないもの

- TSXの `style` に書いた生の値
- 名前の綴りを間違えたCSS変数（`var(--ac-…)` の先が無い）
- 変数をつないで組み立てたimport先
