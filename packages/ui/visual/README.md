# storyの画像の比べ

全部のstoryを、LightとDark、幅390・768・1440で撮り、前に撮った画像と比べて、違うものを一覧にする。画像は手元のMacの中だけに置き、リポには入れない。CIでは流さない。崩れを調べた結果は [docs/audits/visual.md](../../../docs/audits/visual.md) にある。

## 使い方

リポの直下で流す。先に `npm ci` と `npm run build`（トークンのCSSが要る）、Playwrightのchromium（`npx playwright install chromium`）が要る。

```sh
npm run visual                                    # 撮る → 前の画像と比べる → 違うものを一覧にする
npm run visual -- --only components-button--      # idにこの文字を含むstoryだけ
npm run visual -- --against <回の名前>             # 比べる相手を選ぶ
npm run visual -- --resume <回の名前>              # 途中で止まった回の続きを撮る
node packages/ui/visual/sheets.ts <回の名前>        # 目で見るために、画像を並べたシートを作る
node --test packages/ui/visual/visual.test.ts     # 比べる仕組みの試験
```

- 全部で約10分かかる。開く画面は4つまで。`npm test` や `npm run audit` とは同時に流さない
- 相手を選ばないと、全部のstoryを1枚も欠けずに撮れた回のうち、いちばん新しいものと比べる
- 違いは1画素から数える。「変わった」ものは、前・後・違う画素を並べたページ（`compare-<前の回>/index.html`）で見る
- 違いがあるとき、撮れないものがあるときは、終了コード1。違いは失敗とは限らない。見て、思ったとおりの変化かを決める

## 画像の置き場所

`~/.cache/aristocraft-visual/<コミット>-<番号>/`（`VISUAL_OUT` で変えられる。リポの中を指すと止まる）

| もの | 中身 |
| --- | --- |
| `run.json` | 撮ったコミット、日時、Chromiumのバージョン、予定と撮れた枚数、撮れなかったものと理由 |
| `<幅>-<テーマ>/<storyのid>.png` | 画像 |
| `shots.jsonl` | 1枚ごとの、`play` の失敗と崩れの手がかり |
| `storybook/` | 撮ったStorybook。続きを撮るときも同じものを使う |

`packages/` に、コミットしていない変更があるときは、名前に `-changed` が付く。前の回に上書きすることはない。自動では消さないので、要らなくなった回はフォルダごとゴミ箱へ移す。

前のコミットの画像が無くなったら、`git worktree add <場所> <コミット>` で取り出し、`npm ci` と `npm run build` のあとに、そこで `npm run visual` を流す（この道具があるコミットに限る）。

## 撮り方

- `play` が終わった状態を撮る。続けて撮った2枚が同じになるまで待つので、途中の画面は写らない
- storyは `npm test` と同じ条件で動かす。動きはその場で終わり（`src/motion.testing.ts`）、Reactは開発用を使う（`main.ts`・`preview.ts`・`lib/storybook.ts`）。公開のStorybookのままだと、`play` が動きの途中の値を読んで止まり、途中の画面が写る
- それでも `play` が失敗したものは、止まった所の画像のまま「playが失敗」に挙げる。多くは、広い画面を前提にした確認を幅390で流したもの。Storybookは `play` が失敗しても `storyFinished` を `success` で知らせるので、例外の知らせを見て決める
- 変わった所だけの塗り直し（partial raster）は切る。切らないと、丸い角の縁の数画素が撮るたびに変わる
- 1枚が30秒で終わらないときは、あきらめて「撮れない」に挙げ、次へ進む。ページの中の処理が終わらないと閉じることもできないので、ブラウザごと取り替える
- 動きは終わった所、終わらない動き（Spinner）は初めの所で止まる。時計はいつも2027年1月15日の正午（日本時間）から始まる
- システムの設定は、いつもLight。Darkはサイトと同じ `data-theme` で付ける
- ページが窓より長いときは、下まで全部を撮る
- macOSかChromiumのバージョンが変わると、文字の描き方が変わって全部に違いが出ることがある。そのときは、変える前のコミットを撮り直して比べる

## 崩れの手がかり

撮るときに、はみ出し（`wide`・`outside`）、切れた文字（`cut`）、文字の重なり（`overlap`）、何も無い画面（`empty`）を探し、`shots.jsonl` に残す。手がかりなので、崩れとは限らない。1色だけの画像は `sheets.ts` が挙げる。
