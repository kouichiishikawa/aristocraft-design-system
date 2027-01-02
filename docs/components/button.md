# Button（設計、2026-09-30）

Figma: `Button` ページの `Button` セット。部品ごとにページを分ける。名前は Figma 側が Title Case（Variant / Size / Shape / Selected / State、Label、Icon Before / Icon After、値は Default / Small / Rounded …）、コード側が camelCase（`variant` `size` `shape` `label` `iconBefore` `iconAfter`）。生成は `node packages/ui/figma/button-stage.js [--variants default]` → `use_figma`（冪等: 既存セットは残し、無い variant だけ追加する。手直しとインスタンスのリンクは保たれる）。経緯: Default だけ生成 → 本人が手直し（間隔・文字・Spinner・Focus Ring） → 2026-10-06 に他 4 variant を同じ規則で追加して 180 件が揃った。2026-12-25にオンの状態（`Selected=True`）を30件足し、今は**210件**。Figma の格子は縦 = 種類（default / primary / secondary / tertiary / danger / Selected、その中で size × shape）、横 = state。実装は PF-13。

## props

| prop | 値 | 既定 | 備考 |
|---|---|---|---|
| `variant` | `default` / `primary` / `secondary` / `tertiary` / `danger` | default | primary は画面に 1 つ。secondary は枠つき、tertiary は面なし（2026-10-06 に link から改名）。danger は破壊的操作 |
| `size` | `sm` / `md` / `lg` | md | 高さ 32 / 40 / 48。TextField / Select と同じ段 |
| `shape` | `rounded` / `pill` | rounded | rounded = sm 8px（radius.200）、md・lg 12px（radius.300）。角の形はFigmaのCorner Smoothing 60%に合わせる（`corner-shape` に対応するブラウザでは、半径を1.6倍にして `superellipse(1.8)`）。pill = radius.full |
| `iconBefore` / `iconAfter` | Lucide のアイコン（Figma は boolean「Icon Before / Icon After」+ glyph 差し替え） | なし | 片側のみ推奨 |
| `loading` | boolean | false | `iconBefore` があるときは幅を保ち（無いときは Spinner の分だけ広がる）、iconBefore の位置に `Spinner`（docs/components/spinner.md、アイコンと同じ径）、`aria-busy`、クリック不可。面の不透明度は変えない（2026-10-06、opacity.64 を廃止） |
| `disabled` | boolean | false | 全 variant 共通の見た目 |
| `focusableWhenDisabled` | boolean | false | `disabled` と一緒に渡すと、無効のままフォーカスできる（下の「無効の動き」）。Base UIのprop |
| `fullWidth` | boolean | false | Figma ではインスタンスの幅を fill |
| `pressed` | boolean | なし | オンとオフを切り替えるボタンだけに渡す。`aria-pressed` が付く（下の「オンの状態」） |
| `label` | text | 必須 | icon-only は [IconButton](icon-button.md) |

## 寸法

2026-10-05: 本人が Figma 上で調整した値を正とした（間隔 4 / 6 / 8、sm の文字は md と同じ label.md）。`button-stage.js` の SPEC と `Button.module.css` も同じ値。

| size | 高さ | 左右余白 | `pill` の文字の側の余白 | 間隔 | 文字 | アイコン / Spinner |
|---|---|---|---|---|---|---|
| sm | size.800 = 32 | space.300 = 12 | space.400 = 16 | space.100 = 4 | label.md | 16（sm） |
| md | size.1000 = 40 | space.400 = 16 | space.500 = 20 | space.150 = 6 | label.md | 16（sm） |
| lg | size.1200 = 48 | space.500 = 20 | space.600 = 24 | space.200 = 8 | label.lg | 20（md） |

lgのアイコンとSpinnerは、2026-12-25に24から20へ変えた（本人決定。24は箱に対して大きく見えたため）。高さ・余白・間隔・文字はそのままで、幅はアイコン1つにつき4px狭い。

### 丸い形の余白（2027-01-02、DEV-1402）

丸い端では、文字が端に近く見える。そこで `shape="pill"` は、文字が端に来る側だけ、余白を1段広げる。

- アイコンかSpinnerが端に来る側は、四角い形と同じ余白（12 / 16 / 20）
- 処理中の左の余白は、アイコンがあるときと同じにする（本人決定）。`iconBefore` があれば、処理中になっても幅は変わらない
- 作り方は、コードもFigmaも同じ。部品の余白は文字の側の値にして、アイコンとSpinnerを4px外へ出す。コードは負のmargin、Figmaはアイコンより4px狭い枠（`Icon Before Slot` など）を使う
- 円の `IconButton` は、余白を持たないので関係ない

比べた案は [pill-padding.md](../reference/pill-padding.md)。

### 長い文字（2026-12-28）

文字は折り返さず、いつも1行。入りきらないときは、末尾を「…」で省略する。読み上げの名前は全文のまま。

**省略された続きは画面では読めないので、短い文字にする。**幅320pxの画面（左右の余白16px）では、日本語で `sm` と `md` が18文字、`lg` が15文字まで入る。`pill` は `md` だけ1文字減って17文字（アイコンなし。2027-01-02に測った）。

## 色（variant × state）

| variant | default | hovered | pressed | 文字 / アイコン | 枠 |
|---|---|---|---|---|---|
| primary | background.brand.bold（light 600 / dark 500） | .hovered（light 濃く / dark 明るく） | .pressed | text.inverse / icon.inverse（Icon Before・After・Spinner。2026-10-06、Atlassian 式） | — |
| default | background.neutral.default（= neutral.100a、Atlassian 式 2026-10-05） | .hovered（200a） | .pressed（300a） | text.default | — |
| secondary | background.neutral.subtle（透明） | .hovered（100a） | .pressed（200a） | text.default | color.border.default 1px |
| tertiary | background.neutral.subtle（透明） | .hovered（100a） | .pressed（200a） | text.default | — |
| danger | background.status.error.bold（light 600 / dark 500） | .hovered | .pressed | text.inverse / icon.inverse | — |

アイコンの色は他の variant では icon.default（`Icon` 部品の既定）。disabled は全 variant で文字 text.disabled。アイコンも disabled は全 variant で icon.disabled（primary / danger は 2026-10-06 承認、default / secondary / tertiary は 2026-10-23 決定・2026-10-28 に Figma で承認、DEV-110）。disabled と loading が重なったときの Spinner も icon.disabled（2026-10-28）。

共通: focused = 要素から 2px 空けて 2px のリング、角丸は要素 + 2px（docs/components/focus-ring.md。CSS は outline + outline-offset、Figma は `Focus Ring` 部品を絶対配置。2026-10-05 に影 2 段から置き換え）。disabled = 背景 background.disabled + 文字 text.disabled、枠と下線なし、cursor not-allowed。hover は `@media (hover: hover)` のみ。

## 動き（2026-12-25、DEV-1243）

- hover・pressed・オンとオフの色は、100msで変わる（[pf-08-motion-state.md](../pf-08-motion-state.md) のtransition.feedback）
- 押している間は、全体が0.98に縮む。リンクとして使うときも同じ。Figmaに表現は無く、コードだけにある
- 縮まないとき: `disabled`、フォーカスできる無効、`loading`、動きを減らす設定（`prefers-reduced-motion: reduce`）
- 周りの配置は動かない。押せる範囲も元の大きさのままなので、端を押してもクリックが効く

## オンの状態（`pressed`、2026-12-25）

見た目はどの `variant` でも同じ。枠は無い。処理中は面を変えず、アイコンの位置をSpinnerにする。

| 状態 | 面 | 文字とアイコン | コントラスト（Light / Dark） |
|---|---|---|---|
| default、focused | background.selected.hovered | text.selected | 4.61 / 4.75 |
| hovered、pressed（押している間） | background.selected.pressed | text.brand.bold | 5.39 / 5.39 |
| disabled | オフのdisabledと同じ | オフのdisabledと同じ | |

オンとオフの違いは色だけ。塗った形に替えられるアイコン（星など）は使う側で替え、必要なら近くに文字で書く。

オンとオフでラベルを変えない。面が地に紛れる場所と、使わない場面は [icon-button.md](icon-button.md) の「オンの状態」と同じ。

## 無効の動き（2026-12-25、DEV-1242）

いつ無効にするかは [README.md](README.md) の「無効の使い分け」。下の表はChromiumで測った値。

| 渡すprop | 見た目 | フォーカス | 付く属性 | クリック・Enter・Space |
|---|---|---|---|---|
| `disabled` | 無効 | 受けない | `disabled` | 効かない |
| `disabled` と `focusableWhenDisabled` | 無効 | 受ける。Focus Ringも出る | `aria-disabled="true"` | 効かない |
| `loading` | 面は変えず、Spinner | 受ける。Focus Ringも出る | `aria-disabled="true"`、`aria-busy="true"` | 効かない |
| `disabled` と `loading` | 無効とSpinner | 受けない（`focusableWhenDisabled` も渡せば受ける） | `disabled`、`aria-busy="true"` | 効かない |

- `type="submit"` でも、上の4つはどれも送信しない。入力欄でEnterを押したときも同じ
- `focusableWhenDisabled` だけを渡しても、無効にはならない

今のButtonでできないこと:

- 無効の理由を渡すpropは無い。理由の文は使う側が置き、`aria-describedby` でつなぐ
- フォーカスできる無効を、見た目でふつうの無効と区別すること。違いはフォーカスしたときの輪だけ

```tsx
<Button disabled focusableWhenDisabled aria-describedby="apply-reason">申し込む</Button>
<p id="apply-reason">受付は4月1日から</p>
```

## 未決

- 既定の shape は rounded（2026-09-30 本人了承）

## Figma の構造

- 各 variant は auto-layout（横）。高さ・左右余白・間隔・角丸・線幅・不透明度は変数に束縛、塗りと文字色は `color/*`、文字は Text Style `font/label/*`
- `Shape=Pill` のアイコンとSpinnerは、`Icon Before Slot`・`Spinner Slot`・`Icon After Slot` の枠の中にある。表示の切り替えは枠に付く。アイコンの差し替えは、四角い形と同じ。この形にそろえ直すときは `node packages/ui/figma/button-stage.js --pill-insets`（2回流しても変わらない）
- `Selected` は `False` / `True`。Trueは見た目が全variantで同じなのでDefaultにだけ置き、オンのLoadingは持たない（3 × 2 × 5 = 30件）
- プロパティ: `Label`（text）、`Icon Before` / `Icon After`（boolean、中身は `Icon` セットの露出インスタンスで glyph を差し替え）
- Figma の既知バグ対策: 同じ `Label` プロパティに繋いだ文字は、繋いだ後に Text Style や下線を書くと全 variant に揃えられる。生成器は「全 variant の文字を確定 → `Label` プロパティを作り直して一度に繋ぐ」の順で作る。**Figma 上で Label の文字スタイルを手で変えるときも全 variant に写るので注意**
- 変数・スタイル・部品名は Title Case（`docs/pf-10-figma.md` の規則）
- loading の variant は Icon Before の位置に `Spinner` セットのインスタンス（Size は Icon と同じ Small 16 / Medium 20。2026-10-05 に `icon/loader-circle` から置き換え。既存セットに対しては `node packages/ui/figma/button-stage.js --swap-spinner` で差し替えだけを行い、手直しは保つ）

## コードへの反映状況（2026-10-23 確認、DEV-22。2026-10-24 に DEV-109・DEV-111・DEV-118、2026-10-28 に DEV-110、2026-10-31 に DEV-167、2026-11-03 に DEV-226 を反映）

Figma のセットと本書は一致している。`packages/ui/src/components/Button` は variant を DEV-109、shape・loading・アイコン・fullWidth を DEV-111、disabled を DEV-110 で Figma にそろえ、残る差はない。

| 項目 | Figma・本書 | 現在のコード |
|---|---|---|
| variant | default / primary / secondary / tertiary / danger、既定 default | 一致（DEV-109。ghost は tertiary に改名、別名なし） |
| default | neutral.default（半透明 100a）、枠なし | 一致（DEV-118 で Figma を読み取って確認。下の注記。透明な枠 1px（forced-colors 用、DEV-226）） |
| primary | brand.bold、文字 text.inverse・アイコン icon.inverse、枠なし | 一致（DEV-109。透明な枠 1px（forced-colors 用、DEV-226）） |
| secondary | neutral.subtle（透明）+ 枠 border.default（内側ストローク、寸法に含まない） | 一致（DEV-109。全 variant が 1px の透明な border を持ち、左右の余白から枠の幅を引く（DEV-167 → DEV-226 で全 variant に広げた）。secondary は枠の色 border.default だけを持ち、disabled は枠を透明にして幅を保つ。forced-colors では全 variant の枠をブラウザが描く） |
| tertiary | neutral.subtle、文字 text.default | 一致（DEV-109。透明な枠 1px（forced-colors 用、DEV-226）） |
| danger | status.error.bold、文字 text.inverse | 一致（DEV-109。透明な枠 1px（forced-colors 用、DEV-226）） |
| shape | rounded（sm 8 / md・lg 12）/ pill（radius.full） | 一致（DEV-111、角の形はDEV-1258、pillの余白はDEV-1402。pill は superellipse では半円にならないので corner-shape: round） |
| disabled | 地 background.disabled + 文字 text.disabled + アイコン icon.disabled（全 variant）、枠なし | 一致（DEV-110。opacity は使わない。hover / pressed は disabled・loading では効かない。loading だけのときは面を変えない） |
| loading | Spinner を iconBefore の位置に、aria-busy、面は変えない | 一致（DEV-111。Base UI の disabled + focusableWhenDisabled でクリック不可・フォーカス可、hover / pressed も止める。Spinner は aria-hidden で、名前はラベルのまま） |
| iconBefore / iconAfter | Lucide アイコン。primary / danger は icon.inverse | 一致（DEV-111。`LucideIcon` を渡し、径 16 / 16 / 20 と色は Button が決める） |
| fullWidth | あり | 一致（DEV-111） |
| pressed | `Selected=True`（Defaultだけ） | 一致（DEV-1206。CSSは `aria-pressed='true'` で当てる。`data-pressed` は、Base UIがポップアップを開いたTriggerにも付けるので使わない） |

寸法（高さ・padding・gap・文字）、hover・pressed の段、focus の 2px + 2px は一致している。

注記（2026-10-24、DEV-118）: Figma の default に「細い灰色の枠と明るい面」が見えたのは見え方の問題で、枠はない。Default（`39:186`）・Focused（`39:216`）・Loading（`39:236`）を get_design_context と get_variable_defs で読むと、塗りは `background.neutral.default`（light `#12100D0E`）だけで、ストロークも border の変数もない（Focused の青い輪は子の `Focus Ring` `77:61`）。枠があるのは secondary（`78:590`、`border.default` 1px）だけ。get_screenshot で 1 つの variant を撮ると、PNG は不透明で、角丸の外にページの地 `#F8F6F4` が焼き込まれる（中は地に 100a を重ねた `#EBE9E8`）。これを白や暗い背景で見ると、地の四角が「明るい面」、その縁が「枠」に見える。Figma とコードを見比べるときは、セット全体（`39:426`）を撮るか、同じ地の上に置いて比べる。
