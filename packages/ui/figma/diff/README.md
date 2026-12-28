# Figmaとコードの比べ

Figmaの全部のvariantと、ブラウザーで描いたReactの部品を比べる。見るのは、寸法・余白・角丸・線・色（明るい画面と暗い画面）・変数の名前・文字・プロパティの名前と値と既定。

Figmaは読むだけで、書き換えない。比べるときはFigmaにつながず、`values/` に保存した値を使う。

## 回す

リポジトリの一番上で実行する。全部で約20秒。

```
node packages/ui/figma/diff/index.js                 # 全部
node packages/ui/figma/diff/index.js Button Tag      # 選んだ部品だけ
node --test packages/ui/figma/diff/*.test.js         # 比べる処理の試験
```

判断の無いずれが1つでもあれば、一覧を出して終了コード1で終わる。先に `npm ci` と `npm run build -w @aristocraft/tokens` を済ませておく。ポートは6113を使う（ふさがっていれば次の番号）。

## Figmaを変えたとき: 値を読み直す

1. 読むためのコードを出す。変えたページの名前を書く（`pages.js` にある名前）

   ```
   node packages/ui/figma/diff/read-stage.js Button
   node packages/ui/figma/diff/read-stage.js --variables     # 変数とスタイルを変えたとき
   ```

2. 出たコードを、そのまま `use_figma` に渡す（読むだけのコード）。返る値は64,000バイトまでなので、入らないときはページを分ける
3. 返ったJSONをファイルに置き、保存する。`values/` の差分に、変わった層だけが出る

   ```
   node packages/ui/figma/diff/save.js <ファイル>
   ```

4. `index.js` を回す

Figmaが変わっていないことだけを見るときは `read-stage.js --fingerprint` を使う。2回の結果を比べ、値が同じなら変わっていない。全部のページを一度に読むと時間切れになることがあるので、5ページくらいずつに分ける。違いが出たら、そのページをもう一度読む（2026-12-28に、変わっていないIconsのページで1回だけ違う値が出た）。`unread` は読めなかった層の数で、0でないときは比べに使わない（`save.js` も保存しない）。

## 部品を足すとき

1. `pages.js` に、Figmaのページの名前とIDを1行足し、上の手順で値を保存する
2. `specs/` に、Figmaの部品1つにつき1項目を足す。近い部品を写すのが早い

   | 項目 | 書くこと |
   |---|---|
   | `root` | 部品の一番外の要素。CSS Modulesの名前は `.ファイル名-クラス名` になる（`.Button-button`） |
   | `render` | variantを描くReactの要素。`v` = variantの値、`on(名前)` = 切り替えの値、`text(層)` = Figmaの文字、`main(層)` = 中の部品のvariant |
   | `layers` | Figmaの層の名前 → 要素（`at`）。対応する要素が無い層は `skip`、比べられない値は `omit` に理由を書く。ほかの書き方は `measure.js` の先頭 |
   | `states` | `State` の値 → 状態をかける要素と擬似クラス |
   | `steps` | 本当に押して開くものの操作（Select） |
   | `configs` | booleanを変えた組み合わせ。`{}` はFigmaの既定のまま |
   | `code` | Figmaのプロパティ → コードのprop。コードに無いものは `null` |

3. `index.js <部品の名前>` を回す。書き忘れた層とプロパティ、どの `configs` でも描かれないvariantと層は、ずれとして出る

## ずれが出たとき: 判断を足す

先に、測り方の間違いではないかを見る。本当の違いなら `judgements.js` に1項目を足す。

- `kind`: `figma`（Figmaを直す）、`code`（コードを直す）、`known`（本人が決めたか、文書に書いてある）、`limit`（測り方の限界）
- `where`: 当たる範囲。理由の届く範囲だけにする。pxの違いには `within` で上限を書く。それより大きいずれは、新しいずれとして出る
- 直したら、その項目を消す。当たるずれの無い項目は、最後に一覧で出る

## 同じとみなす範囲

| もの | 決まり |
|---|---|
| 位置と大きさ | 0.05pxまで。Figmaは0.01px、ブラウザーは1/64pxに丸めるため |
| 文字の幅 | 比べない。書体の描き方で変わる。ブラウザーで測った幅をFigmaのAuto Layoutに入れて計算し直し、ほかの値を上の0.05pxで比べる |
| 角丸・線の太さ | 4つの角、4つの辺を全部比べる |
| 片方だけにある値 | ずれとする。影・不透明度・線・塗りと、変数につながっていない余白・間隔・角丸も含む |
| 暗い画面 | 色は両方の値を比べる。大きさなど、色でない値が明るい画面と違えば、ずれとする |
| 色 | 同じ値だけ。透け具合は0.01まで |
| 角丸 | コードの `superellipse` は、半径を1.6で割ってFigmaの角丸となめらかさ60%に読み替える（`docs/pf-08-primitive-tokens.md` §7） |
| 余白 | コードの「余白 + 枠線」を、Figmaの余白とみなす |

## しくみ

- 変数の名前は、全部の `--ac-*` を1つずつ違う値に置き換えて描き直し、出た値から逆に引く。値が同じで名前だけ違うものも見つかる
- hoverなどの状態は、Chromiumの機能で強制する。`:visited` は値を読めないので、同じCSSを目印の付いた要素に当てる
- 動きは `prefers-reduced-motion` で止める。Spinnerは、Figmaと同じ1コマになる
