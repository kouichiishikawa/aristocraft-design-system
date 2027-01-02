# 一度出た不具合のチェック項目

一度出た見た目か動きの不具合のうち、試験で防げていないものを1行ずつ残す。「きっかけ」のファイルを変えたら、PRを出す前に「確かめ方」のとおりに確認する。試験で防げるようにしたら、その行は消す。

Storybookは `npm run storybook -w packages/ui` で開く（ http://localhost:6006 ）。

| きっかけ | 確かめ方 | 元の不具合 |
| --- | --- | --- |
| `packages/ui/src/components/Button/Button.module.css`、`packages/ui/src/components/Button/Button.tsx` | Chromeの幅1400pxで、StorybookのComponents/Button/Pressed Statesを開く。DevToolsのRenderingで `forced-colors: active` を選び、`prefers-color-scheme` を `light` と `dark` に切り替える。どちらでも、オンのボタン6つ（default〜loading）の文字が読める。文字の所が無地の四角になっていたら不具合。Interactionsの赤い印は、ふだんの色と比べる試験がこの設定で失敗するためなので、見なくてよい | #34 |
| `packages/ui/figma/*-doc-stage.js`、`packages/ui/src/**/*.stories.tsx` | リポの直下で `npm run build-storybook -w packages/ui` のあとに `node -e 'const f=require("fs"),d="packages/ui/figma/",e=JSON.parse(f.readFileSync("packages/ui/storybook-static/index.json")).entries;for(const n of f.readdirSync(d))if(n.endsWith("-doc-stage.js"))for(const [i] of f.readFileSync(d+n,"utf8").matchAll(/components-[a-z0-9-]+--[a-z0-9-]+/g))console.log(i in e?"ok":"NG",i,n)'` を流す。1行以上出て、全部 `ok` で始まる。`NG` は、Figmaの文書ページのStorybookリンクが無いページを指している | #27 |
| `packages/ui/src/components/Switch/Switch.module.css` | WebKit（Safari、またはPlaywrightのWebKit）でStorybookのComponents/Switch/Settingsを開く。溝の右端と、間の線の右端がそろっている。溝が右へはみ出していたら不具合。試験はChromiumだけなので、このずれでは落ちない | #67 |
| `packages/*/src/**/*.stories.tsx`、`packages/*/src/**/*.testing.ts` | リポの直下で `grep -rnE -e 'waitFor\(.*[^A-Za-z]color\(' -e 'waitFor\(.*tokenColor\(' packages/*/src` を流す。1行も出ない。出た行は、色を `waitFor` の前で変数に読む。`tokenColor` は要素を足して消すので、`waitFor` がその変化に反応してくり返し、公開用のStorybookでページが固まる。`npm test` と `npm run visual` では落ちない。`waitFor` の中が複数行のときと、要素を足して消すほかの関数は、このコマンドでは見つからないので、変えた所を読む | #89 |
