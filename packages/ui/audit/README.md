# 部品の色と操作の点検

すべての部品を、置ける面・状態・Light・Darkの組で描いて測る。結果は [docs/audits/](../../../docs/audits/README.md) にある。部品のパッケージには入らない。

## 使い方

リポの直下で流す。先に `npm run build`（トークンのCSSが要る）と、Playwrightのchromiumが要る。

```sh
npm run audit                          # 測って、docs/audits/ を書き直す（下の2つを続けて流す）
node packages/ui/audit/run/all.ts      # 測る（約1分。ポート6112）
node packages/ui/audit/run/report.ts   # docs/audits/ を書き直す
node --test packages/ui/audit/audit.test.ts   # 測る仕組みの試験
```

- `run/` の `colors.ts`・`pixels.ts`・`keyboard.ts`・`layout.ts` は1つずつでも流せる。`pixels.ts` は `colors.ts` のあとに流す
- `layout.ts` か `all.ts` に `--pictures` を付けると、拡大したときの画像も残る
- 測った値は `node_modules/.cache/a11y-audit/` に残る。`AUDIT_OUT` で変えられる
- 予定と測った件数が違うとき、読めない色があるとき、画素と合わないときは終了コード1

## 部品を足す

`samples/` にファイルを1つ足す。ほかの登録は要らない。書き方は `define.ts` の `Entry` と、ほかの見本を見る。

- `samples`: 種類と状態ごとの見本と、測るもの。面とテーマは自動で掛かる。一覧や吹き出しのように自分の面を持つものは `own` を付ける
- `keyboard`: Tabで入ってから出るまでの操作。押せない部品は理由を書く。フォーカスの輪が、フォーカスのある要素でなく外側に出るもの（Cardのリンクなど）は、輪の付く要素を `ring` に書く
- `layout`: すべてのsizeを、ふつうの文と長い文で。一覧や吹き出しが開くものは `opens` に、開くボタンと種類を書く

`report.ts` は、公開した部品に見本が無いとき、`docs/components/README.md` の「部品 × 状態」の表の状態が見本に無いとき、sizeかshapeで色が変わるCSSがあるときに止まる。

## 届かないものが出たら

`proposals.ts` に、どうするか（直す、文書に書く、文書に書いた、本人に聞く、承知、仕様）と理由を書く。どれにも当たらない結果があると、`report.ts` は止まる。
