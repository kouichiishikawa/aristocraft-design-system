# ときどき落ちる試験の記録（DEV-1249）

同じコミットで落ちたり通ったりした試験を、ここに1件ずつ残す。流し直して通っただけの失敗も、同じ原因がくり返していないかを後から見られるようにするため。

## 落ちたとき

1. 流し直す前に、CIの記録で試験の名前と受け取った値を見る。色なら、どのテーマのどの状態の色かを調べる
2. 下の表に1行足す。原因がまだ分からなければ「不明」と書き、受け取った値を残す
3. 手元で再現する。CPUを絞ると出やすい（CDPの `Emulation.setCPUThrottlingRate`。例は `tasks/lessons.md`）
4. 原因を直し、同じ条件で前は落ち、あとは落ちないことを見てから、「直し方」を書く

自動でやり直す設定（`retry` など）は使わない。不具合が隠れ、この表にも残らないため。

## 試験のあいだの動き

transitionと、終わりのあるanimationは、試験のあいだだけその場で終わる（`packages/ui/src/motion.testing.ts` の `endMotion`。`packages/ui/.storybook/preview.ts` が全部のstoryの前に呼ぶ）。`play` の中で状態を変えたあと、待たずに値を読んでよい。storyには何も書かなくてよい。公開のStorybookと、手元で開いたStorybookの動きは変わらない。

- 手元や公開のStorybookで開いたときにも `play` は動く。そこでは本物の動きなので、色を読む前の `waitFor` は残す
- `getComputedStyle` の `transitionDuration` は、部品の値のまま読める。`transitionDelay` と `animationDelay` は `-9999s` になる
- 動きそのものを確かめる `play` は、先に `realMotion()` を呼ぶ。次のstoryからは元に戻る（例: `Button.stories.tsx` の `PressMotion`）
- 終わらないanimation（Spinner）は止まらない。`element.animate()` などJavaScriptで付けた動きには効かない

## 試験のあいだのポインタ

本物のポインタは、試験のあいだだけ画面の外に置く（`packages/ui/src/pointer.testing.ts`。`packages/ui/vitest.config.ts` が読み込む）。`play` で本物のマウスを動かしても（`press.testing.ts`）、次のstoryの前に外へ戻る。storyには何も書かなくてよい。

- Macでは起きないので、`:hover` を疑う失敗はLinuxで再現する。Playwrightの公式イメージ（`mcr.microsoft.com/playwright`、`playwright` と同じバージョン）で動かし、`play` の初めに100ミリ秒待つと、必ず落ちる
- Storybook 11は同じ処理を自分で持つ。11に上げたら `pointer.testing.ts` と `movePointerOut` は消してよい

## 記録

新しいものを上に足す。

| 日付 | 試験 | 受け取った値 | 原因 | 直し方 |
|---|---|---|---|---|
| 2027-01-01 | DateTimePickerの `behavior` のファイル（手元のMac、`vitest` で1回。CIでは起きていない） | 試験が始まる前に、ファイルの読み込みで失敗（`SyntaxError: Unexpected token ':'`） | 不明。同じコミットで流し直すと13件とも通った | 直していない。もう一度出たら、ブラウザが受け取ったファイルの中身を残す |
| 2027-01-01 | A2UIの `Menus`（手元のMac、`npm test`。CIでは通っている） | `play` のあとのaxeが、`aria-hidden-focus` の違反を2つ見つけた。Base UIが面の前後に置く、フォーカスの番人（`data-base-ui-focus-guard`）2つ | 不明。この番人は、メニューが開いている間だけある。`play` は、最後の「複製する」のあとだけ、メニューが消えるのを待たずに終わる。残っている間にaxeが見た可能性がある（推測。続けて6回流しても再現していない） | 直していない。もう一度出たら、`play` の終わりに `await closed()` を足す |
| 2026-12-31 | DateRangePickerの `Phone`（手元のMac、タイムゾーンをロサンゼルスにした1回と、わざと壊した確認の2回。CIでは流していない） | 日にフォーカスがあるはずが、カレンダーのボタンに残ったまま（`false`） | **部品の不具合**。ボタンを押したとき、Safariのためにフォーカスをボタンへ戻す処理を `setTimeout` で予約する。スマホの面が先に開くと、あとから動いた予約が、日のフォーカスを奪う。DatePickerにも同じコードがある。CPUを6分の1と20分の1に絞ると、開くたびにほぼ毎回起き、絞らなくても12回のうち1回起きた | 開く前に、予約した処理を済ませる（`PickerSurface.tsx` の `endPress`。同じ条件で60回のうち0回）。CPUの速さに頼らない `LatePress` を足した |
| 2026-12-31 | `npm run audit` のキーボードの点検、`DialogClose` の「囲んだボタンで閉じる」（Dark。手元のMac、Tableを足した枝。CIでは流していない） | 下の2行と同じ | 窓にフォーカスが移る前に、次のTabが届く。窓はそのあとで自分の最初のボタンへフォーカスを移すので、Tabが無かったことになる。CPUを20分の1に絞り、EnterとTabを続けて送ると、16回のうち16回同じ失敗が出た | 開いた窓の中にフォーカスがあるのを確認してから、次のTabを押す（`Dialog.tsx` の `INSIDE`。同じ条件で16回のうち0回）。同じ手順だったDialogの点検も直した。部品は変えていない |
| 2026-12-30 | `npm run audit` のキーボードの点検、`DialogClose` の「囲んだボタンで閉じる」（Light。手元のMac、Toastを足した枝。CIでは流していない） | 下の行と同じ。手順1で、フォーカスが窓の中のボタンのはずが、別の `<button>`。手順2で、呼ばれた値が `click` のはずが、空 | 不明。88件中この1件だけ。今度はLightなので、テーマには関係しない | 直していない。2回目なので、下の行の「直し方」を試す時期 |
| 2026-12-30 | `npm run audit` のキーボードの点検、`DialogClose` の「囲んだボタンで閉じる」（Dark。手元のMac。CIでは流していない） | 手順1で、フォーカスが窓の中のボタンのはずが、別の `<button>`。手順2で、呼ばれた値が `click` のはずが、空 | 不明。84件中この1件だけで、同じ点検はそのあと4回とも通った。窓が開き終わる前に次のTabを押した可能性がある（推測。再現していない） | 直していない。もう一度出たら、開いた窓にフォーカスが移るのを待ってから次のキーを押す形を試す |
| 2026-12-30 | uiの12ファイル127件（手元のMac、mainを取り込んだ直後の1回目） | `Vite unexpectedly reloaded a test`、`Failed to fetch dynamically imported module` | 取り込んだSwitchが使う `@base-ui/react/switch` が、手元のViteのキャッシュ（`packages/ui/node_modules/.vite`）に無かった。試験の途中でキャッシュが作り直され、ページが読み込み直された | もう一度流す（キャッシュはできている）。新しい部品を取り込んだ直後だけ起きる |
| 2026-12-30 | uiの全体（手元のMac、`npm test`。CIの記録は無い）。試験の名前が出る前に、vitestごと終わった | `SyntaxError: Unexpected end of JSON input`（`playwright-core` の `pipeTransport.ts`） | 不明。Playwrightがブラウザから、空の知らせを1つ受け取った。どのstoryの途中かは記録に出ない | 直していない。もう一度出たら、`DEBUG=pw:browser` を付けて流し、ブラウザの側の記録を見る |
| 2026-12-29 | Drawerの `LongContent`（[1回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/52478061858)。CIの行番号は別のstoryを指す） | `data-open` があるはずが、無い（`null`） | 前に払った勢いのスクロールが、`scrollTop = 60` と置いたあとも続く。CIでは0まで戻ってから次の指を置き、一番上から払う正しい操作になって閉じたと見られる。手元では9〜22残って通る。前の待ちを300ミリ秒から200ミリ秒以下にすると、6回のうち6回同じ失敗が出た | 勢いが止まってから次の位置を置く（`still`。同じ6回のうち0回）。部品は変えていない |
| 2026-12-29 | Dialogの `Form`（[1回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/52477383827)。CIの行番号は別の所を指す） | Selectの一覧の下の端が、窓の下の端554より下のはずが、510 | 試験の間違い。選択肢が2つの一覧は、窓の中に収まるのが正しい。手元では、一覧が最後の位置に着く前（506〜594）を測って通っていた | 選択肢を6つに増やし、一覧が欄の4px下に着いてから測る。部品は変えていない |
| 2026-12-28 | Selectの `Leaving`（[1回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/52161783758)。CIの行番号は別のstoryを指す） | `data-ending-style` があるはずが、無い（`null`） | 一覧を開いた直後の、不透明度がまだ0のときにEscapeを押した。閉じる動きが始まらず、一瞬で閉じ終わった。CPUを4〜8倍に絞ると、45回のうち22回起きた | 一覧の不透明度が1になってからEscapeを押す（同じ条件で45回のうち0回）。部品は変えていない |
| 2026-12-25 | Linkの `Variants`（[1回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/51799323916)） | `link-default`（`rgb(28, 85, 224)`）のはずが、`link-hovered` ちょうど（`rgb(22, 62, 179)`） | LinuxのChromiumでは、マウスを動かしていなくてもポインタが `(0, 0)` にあるとみなされ、少し遅れてそこの要素に `:hover` が付く。`Variants` の先頭のリンクは左上の角にあり、色を読む前に `:hover` が付くと落ちる。Macでは起きない | 試験のときは、ポインタを画面の外へ動かしてからstoryを描く（`packages/ui/src/pointer.testing.ts`、`DEV-1297`） |
| 2026-12-25 | Tagの `Colors Dark`（[1回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/51613654588)、[2回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/51705917744)）、IconButtonの `Pressed States Dark`（2回目） | Darkの色のはずが、Lightの色ちょうど | 部品を描いたあとに `data-theme` が付き、LightからDarkへのtransitionの始まりの値を読んだ | 試験のときは、描く前に `data-theme` を付ける（`DEV-1215`、[PR #35](https://github.com/kouichiishikawa/aristocraft-design-system/pull/35)） |
