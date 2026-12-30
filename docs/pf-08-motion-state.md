# モーションと状態の規則（工程 13・14、2026-09-29 決定: トークンは持たない）

- 決定: 工程 13・14 は **semantic トークンを持たず、規則として本書に置く**。主要システム（Carbon / Fluent / M3）は duration と easing の primitive だけを持ち、役割ごとの transition は Atlassian が component 層（motion.button.hovered など）で持つのみ。state を一式でトークン化する例もない（フォーカスリングは color.border.focused + border.width.focused で定義済み）
- 下表の duration × easing の組は、部品を作る段階で component トークン（例: `button.transition`）として置く。生成済みの下書きは docs/reference/drafts/ に退避
- 参照: primitive の `motion.duration / easing`、semantic の `color.*`、`border.width.*`、`opacity.*`、`dimension.*`

## 工程 13 · transition の組（規則。component 層で参照する）

| 役割 | duration | easing | 用途 |
|---|---|---|---|
| feedback | vivace 100 | out.practical | ホバー・押下の色変化、リンク、アイコン |
| state | allegro 150 | out.practical | トグル、チェック、タブ選択 |
| enter | moderato 250 | out.bold | ポップオーバー、ドロップダウン、ツールチップ、トースト |
| exit | allegro 150 | in.practical | 上記の退場（enter の 60%） |
| enter.large | andante 400 | out.bold | モーダル、パネル、ページ遷移 |
| exit.large | moderato 250 | in.practical | モーダル・パネルの退場 |
| move | moderato 250 | inOut.bold | 位置・サイズの変化（アコーディオン、ドロワー、並び替え、テーマ切替） |
| reveal | adagio 600 | out.bold | スクロールで現れるセクション。移動量 8〜16px まで |
| spring | adagio 600 | spring | 遊びのある反応。1 画面 1 か所まで |

規則:
1. 動かすのは transform と opacity だけ。height は grid-template-rows の 0fr → 1fr で。
   - 例外: Linkの下線は、svgの線の形を書き換える（[link.md](components/link.md)）。まわりの配置は計算し直さない
2. 退場は入場より短い。同じ役割で 2 つの組を使わない。
3. `prefers-reduced-motion: reduce` では duration を `motion.duration.instant` にし、opacity のクロスフェード（100ms）だけ残す。進捗表示は止めない。押したときの縮み（scale 0.98）は付けない。durationを0にするだけでは、縮んだ形が一瞬で出るため（2026-12-25、DEV-1243）。
4. スクロール出現（reveal）は 1 回だけ。Intersection Observer で観測し、出現後は解除。初期状態は表示（opacity 0 で待たせない。artifact-design の「ページは静止状態で読める」と同じ）。
5. 連続出現の間隔は部品側で 30〜50ms、合計 500ms を超えない（stagger トークンは持たない）。

## 工程 14 · 状態の規則

| 状態 | 見た目 | 動き | 規則 |
|---|---|---|---|
| hover | background.*.hovered（1 段濃く）。カードは4つの見た目とも画像 scale 1.02 + 題名の下線、lift（translateY −2px + shadow.lifted）は elevated だけ（2026-10-24 決定、2026-12-30に [card.md](components/card.md) で実装） | transition.feedback | `@media (hover: hover)` のみ。タッチでは適用しない |
| pressed | background.*.pressed（2 段濃く）。ボタンとカードは scale 0.98 | transition.feedback | 「沈まないボタン」にしない（本人の言葉）。ButtonとIconButtonに実装した。押せる範囲は縮めない（2026-12-25、DEV-1243）。カードは面の色を変えず、縮むだけ（2026-12-30） |
| focus-visible | outline: border.width.focused（2px）color.border.focused、outline-offset 2px（空白 2px → リング 2px、リングの角丸は要素 + 2px）。枠なしのCardだけは8px空ける（文字が端から始まるため。2026-12-30、本人） | transition.feedback | マウス操作では出さない。決して消さない。box-shadow ではなく outline（角形状に追従）。Figma は `Focus Ring` 部品を絶対配置（docs/components/focus-ring.md、2026-10-05） |
| selected | background.selected + border.selected（2px）+ text.selected | transition.state | ナビの現在地、選択行。Tabsは青も線も使わず、background.neutral.selectedの灰色の面がtransition.moveで滑る（2026-12-30、本人。[tabs.md](components/tabs.md)）。ButtonとIconButtonのオン・オフだけはtransition.feedback。hover・pressedと同じ `background-color` を動かすので、押した手応えを優先して100msにそろえた（2026-12-25、DEV-1243） |
| disabled | text.disabled / background.disabled / border.disabled。画像・アイコンは opacity.40 | なし | hover / pressed を持たない。フォーカスは、ふつうの無効では受けず、フォーカスできる無効では受けて輪を出す（使い分けは [components/README.md](components/README.md) の「無効の使い分け」）。cursor: not-allowed。文字に opacity を重ねない |
| loading | 面の不透明度は変えず Spinner を置く（2026-10-06。それまでは opacity.64）、skeleton は background.neutral.subtlest | なし | 高さを確保して CLS を出さない |
| target | 最小 48 × 48（size.1200） | — | タッチ・クリック対象。文字リンクは padding か line-height で確保 |

トークンは持たない。フォーカスは `color.border.focused` + `border.width.focused` + offset 2px（space.050）、無効の不透明度は `opacity.40`、読み込み中は不透明度を変えない（2026-10-06 本人決定。それまでは `opacity.64`）、最小ターゲットは `size.1200`（48）を直接参照する。

## 未決

1. ~~hover の lift（−2px）を持つか~~ → 2026-10-24 決定（ユーザー、DEV-132）: lift は持つが Card の elevated だけ。plain / outlined は画像 scale 1.02 + タイトルの下線（docs/components/README.md §5 の 8）
2. pressed の scale 0.98 をタグにも使うか。カードには使う（2026-12-30に決定。リンクのあるカードだけ、[card.md](components/card.md)）。
