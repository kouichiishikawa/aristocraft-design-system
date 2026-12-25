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

## 記録

新しいものを上に足す。

| 日付 | 試験 | 受け取った値 | 原因 | 直し方 |
|---|---|---|---|---|
| 2026-12-25 | Linkの `Variants`（[1回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/51799323916)） | `link-default`（`rgb(28, 85, 224)`）のはずが、`link-hovered` ちょうど（`rgb(22, 62, 179)`） | 不明 | 未対応（`DEV-1297`） |
| 2026-12-25 | Tagの `Colors Dark`（[1回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/51613654588)、[2回目](https://github.com/kouichiishikawa/aristocraft-design-system/actions/runs/51705917744)）、IconButtonの `Pressed States Dark`（2回目） | Darkの色のはずが、Lightの色ちょうど | 部品を描いたあとに `data-theme` が付き、LightからDarkへのtransitionの始まりの値を読んだ | 試験のときは、描く前に `data-theme` を付ける（`DEV-1215`、[PR #35](https://github.com/kouichiishikawa/aristocraft-design-system/pull/35)） |
