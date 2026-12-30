# Lessons

### [2026-09-23] [tooling] 生成スクリプトの import で成果物 JSON が上書きされた

**Mistake**: `hues12.py` をモジュールとして import したところ、モジュール先頭の生成処理が走り、hybrid を追記済みの `hue-wheel-12-variants.json` を 2 回上書きした。
**Root cause**: 関数定義と生成・保存の処理を同じファイルの先頭レベルに置いていた。
**Rule**: 再利用する関数は `if __name__ == "__main__":` の外、生成・保存は中に置く。既存 JSON に追記するときは import せず必要な関数を複製するか、先にガードを入れる。
**Verification**: import しただけで `ls -l *.json` の更新時刻が変わらないこと。
**Applies to**: all projects

### [2026-09-29] [tooling] node --test にディレクトリを渡すと .js を全部テストとして実行する

**Mistake**: `node --test build/` が build/index.js（ビルド本体）をテストとして実行し、本物の dist.test.js は走らなかった
**Root cause**: Node 24 の `--test` はディレクトリ引数を glob 扱いし、`*.test.js` に限定しない
**Rule**: テストは `node --test build/dist.test.js` のようにファイルか `*.test.js` パターンで明示する
**Verification**: 実行結果の `ℹ tests N` が期待するテスト数と一致すること
**Applies to**: all projects

### [2026-09-29] [tooling] Style Dictionary v5 の組み込み size/px は単位を px に書き換える

**Mistake**: `{value:-0.02, unit:"em"}` が `-0.02px`、`100%` が `100px` になった
**Root cause**: `size/px` は unit を無視して px を付ける（`size/rem` は unit を保持する）
**Rule**: DTCG の `{value, unit}` は自前の transform（`unit/css`）で `${value}${unit}` にする。組み込み transform は出力を必ず目視する
**Verification**: dist.test.js の letterSpacing `-0.02em` / container.full `100%` の検査
**Applies to**: all projects

### [2026-09-29] [tooling] Figma MCP use_figma の制約: fetch なし・code 50k 文字上限・TextStyle.setBoundVariable 不可

**Mistake**: GitHub raw から JSON を fetch する前提で投入スクリプトを書いた（ReferenceError: fetch is not defined）
**Root cause**: use_figma のプラグイン sandbox にはネットワーク API がない。code は 50,000 文字まで
**Rule**: データはスクリプトに埋め込み、50k を超えるコレクションは分割する（figma/stage.js）。テキストスタイルの変数束縛は手動
**Verification**: `node figma/stage.js <stage> [n/m]` の出力サイズを確認してから貼る
**Applies to**: all projects

### [2026-09-29] [code] 生成ファイルのヘッダーコメントに `**/*` を書くと CSS コメントが閉じる

**Mistake**: `/** … Edit tokens/**/*.json … */` の `*/` でコメントが終わり、Lightning CSS の minify が失敗した
**Root cause**: glob の `**/*` に `*/` が含まれる
**Rule**: CSS / JS のブロックコメントに glob を書かない。書くなら `tokens/ の JSON` のように言い換える
**Verification**: Storybook / Vite のビルドが通ること
**Applies to**: all projects

### [2026-09-29] [tooling] 2026-09 時点の相性: Storybook 10.6 は Vitest 4 まで、Base UI は @base-ui/react、npm 11 は postinstall を止める

**Mistake**: Vitest 5 を入れて ERESOLVE、`@base-ui-components/react`（旧名）を使いかけた、esbuild の postinstall が承認待ちで止まった
**Root cause**: 最新版同士でも peer 範囲が追いついていない。npm 11 の allow-scripts 既定
**Rule**: `npm view <pkg> peerDependencies` で範囲を見てから版を決める。`npm approve-scripts` の一覧を確認する。tsdown で CSS を扱うには `@tsdown/css`、`'use client'` は banner で付ける
**Verification**: `npm install` が警告なしで終わり、`npm test` が通ること
**Applies to**: all projects

### [2026-09-29] [workflow] 生成器が正本を上書きする構成は、正本を 1 つに戻す

**Mistake**: semantic color だけ Python 生成器が正本で、JSON を直接直すと CI の差分検査で落ちる構成になっていた
**Root cause**: PF-08 で設計と生成を同じスクリプトにまとめ、CI にそのまま載せた
**Rule**: 正本は tokens JSON の 1 系統。生成器は再設計用、CI は JSON を読む検査だけにする（semantic_color_check.py）
**Verification**: JSON を 1 行変えた PR が検査だけで通ること（PR #1）
**Applies to**: all projects

### [2026-10-05] [success] 生成規則を変える前に、変更前の生成器が正本を再現できるか確かめる

**Mistake**: なし（予防）。palette_build.py の L 規則を変える前に、HEAD の生成器を一時ディレクトリで走らせて committed の palette.json と hex 差分 0 を確認してから着手した
**Root cause**: 生成器と正本が乖離していると、規則変更の差分に「乖離の修正」が混ざって本人判断の範囲を超える
**Rule**: 生成器を触る変更は ①旧生成器で再現（差分 0）→ ②規則変更 → ③差分が意図した項目だけか一覧で確認、の順で進める。Figma への再投入は `stage.js --changed-since <ref>` で差分だけ送る（50k 上限にも収まる）
**Verification**: 変更前後の JSON をフラットにして added / removed / changed の一覧を出す（このセッションの semantic 差分確認スクリプト）
**Applies to**: all projects

### [2026-10-05] [tooling] Figma の frame / component はストローク幅を 4 辺の key で束縛する

**Mistake**: `node.setBoundVariable('strokeWeight', v)` が例外なく通るのに `boundVariables` に残らず、Focus Ring のストローク幅が未束縛のまま投入された
**Root cause**: frame 系ノードは辺ごとの太さ（strokeTopWeight …）を持ち、`strokeWeight` への束縛は無視される
**Rule**: frame / component のストローク幅は `strokeTopWeight / strokeRightWeight / strokeBottomWeight / strokeLeftWeight` の 4 つに束縛する。投入後は `boundVariables` のキーを読み取りで確かめる
**Verification**: 読み取りスクリプトで `Object.keys(node.boundVariables)` に 4 辺のキーがあること
**Applies to**: all projects

### [2026-10-06] [tooling] Figma: 同じ TEXT プロパティに繋いだ文字は、繋いだ後の Text Style / 下線の書き込みが全 variant に揃えられる

**Mistake**: Button の他 4 variant を既存セットに追加したら、Large（Label/LG）まで含む 180 件すべてが同じ Text Style になり、Link の下線も全件に付いたり消えたりした。スクリプト内の集計は正しく見えたが、コミット後に揃えられていた
**Root cause**: Figma の既知バグ（forum「Issue with Text property overriding text styles in component sets」）。同じ TEXT プロパティに `componentPropertyReferences.characters` で繋いだ文字は、繋いだ時点でプロパティ側の style を取り込み、以後 1 件への `setTextStyleIdAsync` / `setRangeTextDecoration` がコミット時に全件へ写る。文字列を一時的に変える小細工は先送りにしかならない
**Rule**: variant ごとに Text Style が違う部品は「全 variant の style を確定 → TEXT プロパティを（削除して）作り直す → 全件を一度に繋ぐ → 以後 Label に書かない」の順で作る（button-stage.js に実装）。既存セットに variant を足すときも同じ（プロパティを作り直すのでインスタンスの Label 上書きは消える）。**下線などの range 上書きは結線で消える**ので、下線は「… Underlined」の Text Style で表現する（Text Style の違いは結線後も保たれる）
**Verification**: 投入の**次の呼び出し**で `Size × textStyle × fontSize` と下線を集計する（同じスクリプト内の集計は信用しない）。期待: sm / md = MD 14、lg = LG 16、幅 69 / 77 / 91、下線は Link hovered / pressed の 12 件だけ
**Applies to**: all projects

### [2026-10-06] [workflow] デザイン変更は Figma 先行 → 本人承認 → コード追従

**Mistake**: Button の変更（枠色・tertiary 改名・inverse・loading）を Figma とコード（生成器 SPEC / CSS / docs / トークン）に同じターンで同時に入れた
**Root cause**: 「Figma を正にする」と「コードを同期する」を一度に済ませようとした。本人は Figma で見て判断してからコードに固定したい
**Rule**: ①Figma を変更して読み取り + スクリーンショットで報告 → ②承認 → ③生成器 / CSS / docs / トークンを追従してコミット。トークン変更が前提になる場合はその旨を先に伝える
**Verification**: Figma の変更を含むターンで `packages/` や `docs/` に差分を作っていない（`git status` が空）
**Applies to**: this project（memory にも feedback として保存）

### [2026-10-06] [tooling] Figma: Text Style への変数束縛は use_figma でできる（2026-09-29 の「不可」は誤り）。fontFamily はフォントが読めるときだけ

**Mistake**: 2026-09-29 の lesson に「TextStyle.setBoundVariable 不可」と書き、Text Style の変数束縛を手作業前提にしていた。本人が手で当てて「スクリプトでできないのか」と指摘
**Root cause**: 当時の 1 回の失敗（おそらく font 未ロード）を API の制約と断定した。lessons に「確認した事実」と「推測」を分けて書いていなかった
**Rule**: `fontSize` / `fontWeight` / `fontFamily` は `setBoundVariable` で束縛できる。`fontFamily` は変数の値のフォントを `loadFontAsync` できることが前提（ローカルフォント "Inter Variable" は MCP の sandbox に無い → 手で束縛し、スクリプトは既存の family 束縛を壊さない）。`lineHeight` / `letterSpacing` はスタイルの単位で読まれるので倍率 / em のトークンは束縛しない。「不可」と書く前に、エラー全文を読む
**Verification**: `text` ステージ後の読み取りで 24 スタイルの `boundVariables` に fontSize / fontWeight（Mono は fontFamily も）があること
**Applies to**: all projects

### [2026-10-06] [communication] Figma ページの Parts の定義

**Mistake**: Button ページの Parts に Spinner / Focus Ring（それぞれ独立したコンポーネント）を並べた
**Root cause**: Atlassian の見た目（Parts 列）だけを真似て、Parts の意味を確認しなかった
**Rule**: Parts = デザインシステムのコンポーネントとしては定義されていないが、そのコンポーネントを組み立てるために必要な Figma 部品（内部専用の部品）。Spinner や Focus Ring のように独立したページ・コンポーネントを持つものは Parts に入れない。内部部品がなければ Parts 節を省く
**Verification**: Parts に並べる前に、その部品が自分のページ / セットを持っているか確認する
**Applies to**: this project

### [2026-10-24] [tooling] 未コミットの変更があるファイルを git checkout で戻さない

**Mistake**: Button.stories.tsx の検査をわざと壊して失敗を確かめたあと、`git checkout -- <file>` で戻した。同じファイルにあった未コミットの stories 追加もすべて消え、適用し直した（DEV-111、PR #4）
**Root cause**: `git checkout -- <file>` は「わざと壊した行」ではなく「最後のコミット以降の変更すべて」を捨てる
**Rule**: 検査をわざと壊して試すときは、先にコミットする（WIP でよい）か、ファイルのコピーを退避してからそのコピーで戻す。未コミットの変更があるファイルに `git checkout --` / `git restore` を使わない
**Verification**: 戻す前に `git diff --stat <file>` を見て、わざと壊した行以外の差分が無いことを確かめる
**Applies to**: all projects

### [2026-12-24] [code] 小さい箱のCSS squircleは、同じ数値のFigmaの角より小さく見える

**Mistake**: Badge（高さ20〜24px）に、ほかの部品と同じ `corner-shape: squircle` を付けた。値は8pxで正しく、テストも通ったが、承認されたFigmaの8pxではなく、選ばれなかった4pxに近い見た目になった
**Root cause**: 角丸の数値だけを照らし合わせ、形を見ていなかった。CSSの `squircle` は、Figmaの角の滑らかさ60%より角が張り出す
**Rule**: 角丸を実装したら、数値だけでなく、Figmaの部品とコードの画面を同じ倍率で並べて見る。小さい部品ほど差が出る
**Verification**: Figmaの `screenshot({ scale: 6 })` とStorybookの拡大画像を並べ、角の形が同じこと
**Applies to**: this project

### [2026-12-24] [tooling] Figma: 文字列は正しいのに、和文だけが描かれないことがある

**Mistake**: TagページのSummaryで、和文が描かれず「Badge」だけが見えた。文字列の読み戻しは正しかったので、画像を見るまで気づかなかった
**Root cause**: 確かめた事実は、`characters` は正しく、`absoluteRenderBounds` の幅が46（正しくは638）だったことと、文字を入れ直すと直ったこと。和文のフォントの読み込みより先に配置されたためというのは推測
**Rule**: 和文を入れたら、文字列だけでなく `absoluteRenderBounds` の幅も読み戻す。欠けていたら、別の文字を入れてから元に戻す
**Verification**: 和文を含むTEXTの全部で、描画の幅が文字数に見合うこと
**Applies to**: all projects

### [2026-12-25] [testing] 折り返しのテストは、幅を細かく変えて全部確かめる

**Mistake**: 「矢印だけが次の行に落ちない」のテストを、8つの幅だけで書いた。それを防ぐCSSを消しても、テストは通った
**Root cause**: 選んだ幅のどれも、行の終わりが文字と矢印の間に来なかった
**Rule**: 折り返しの確かめは、守りたい部品の幅より細かい刻みで、幅を連続して変える。書いたら、守っているCSSを消して失敗することを見る
**Verification**: `Link.stories.tsx` の `InText`。`content: '\2060'` を消すと、240pxなどで失敗する
**Applies to**: all projects

### [2026-12-25] [testing] `:visited` の見た目は、CDPの `CSS.forcePseudoState` で撮る

**Mistake**: 自分自身へのリンクを使い、Playwrightで訪問済みの色を撮ろうとした。履歴を残す設定でも、色は変わらなかった
**Root cause**: 確かめた事実は、どちらの設定でも訪問済みにならなかったこと。headlessのChromiumが訪問履歴を持たないためというのは推測。`getComputedStyle` は、訪問済みでも元の色を返す
**Rule**: CDPで `CSS.forcePseudoState`（`['visited']`、`['visited','hover']`）を当てて撮る
**Verification**: 撮った画像で、`default` だけがlink.visitedの色になっている
**Applies to**: all projects

### [2026-12-25] [tooling] Figma: `description` は `<` をエスケープして返すので、読んで書き戻すと二重になる

**Mistake**: セットの `description` を読み、一部を置き換えて書き戻した。`<Button>` が `&lt;Button&gt;` という文字のまま残った
**Root cause**: 読むと `&lt;` で返り、書くときは生の文字として扱われる
**Rule**: `description` は、読んだ値を元にせず全文を書く。読んだ値を使うときは、`&lt;` `&gt;` `&quot;` を戻してから書く
**Verification**: 読み直した値に `&amp;lt;` が無いこと
**Applies to**: all projects

### [2026-12-25] [code] Forced Colorsで `Highlight` の面を使うなら、`forced-color-adjust: none` も要る

**Mistake**: Buttonのオンの面を `Highlight`、文字を `HighlightText` にしたが、Forced Colorsでラベルが読めなかった
**Root cause**: 確かめた事実は、`forced-color-adjust: none` を足すと読めるようになったこと。ブラウザが文字の後ろに敷く下地が面に重なるためというのは推測
**Rule**: Forced Colorsで面の色を自分で決める要素には `forced-color-adjust: none` を付け、面・文字・枠・リングの4つを全部システムの色で書く
**Verification**: `emulateMedia({ forcedColors: 'active' })` で撮った画像で、オンのラベルが読めること。色の値の検査だけでは気づけない
**Applies to**: all projects

### [2026-12-25] [success] 生成スクリプトは、模擬のFigmaで動かして実物と指紋を比べる

**What worked**: 手で直したFigmaのセットに生成スクリプトを合わせるとき、Figmaに書かずに確かめた。手元の模擬の `figma` でスクリプトを動かし、全variantの名前・位置・色の変数を1行ずつにして、実物から読んだ同じ形の一覧とハッシュを比べた
**Why**: 実物に流すと、名前が1つ違うだけで180件が作り直される。文字の見比べでは、位置や色の違いを見落とす
**Rule**: 冪等な生成スクリプトの名前の付け方や並びを変えたら、実物に流す前に、できあがりの一覧を実物と比べる
**Verification**: ハッシュと件数が一致すること（ButtonとIcon Buttonで210件と138件）
**Applies to**: this project

### [2026-12-25] [test] 押せる範囲を広げた部品のstoryは、画面の角（0,0）から離して置く

**Mistake**: IconButtonの `Pressed` が、手元では通りCI（Linux）でだけ失敗した。オンのふだんの色を見るはずが、乗せたときの色になった
**Root cause**: 確かめた事実は、storyのボタンが（0,0）に置かれ、枠より4px広い押せる範囲が角も覆うことと、ポインターを（0,0）に置くと手元でも同じ値で失敗すること。CIでポインターが（0,0）にあるというのは推測（Storybookのaddon-vitestのソースに、LinuxのChromiumは動かしていなくても `:hover` を付けることがあると書いてある）
**Rule**: 疑似要素で押せる範囲を広げた部品のstoryには、周りに余白を付ける。CIだけで失敗したら、流し直して済ませず、受け取った値がどの状態の色かを先に調べる
**Verification**: CDPの `Input.dispatchMouseEvent` でポインターを（0,0）に動かしても、storyのテストが通ること
**Applies to**: this project

### [2026-12-25] [testing] 色を比べるstoryの前に、テーマを付け終えておく

**Mistake**: 文書だけの変更で、CIの `Colors Dark` と `Pressed States Dark` がときどき落ちた。受け取った値は、Lightの色ちょうどだった
**Root cause**: 確かめた事実は次のとおり。`withThemeByDataAttribute` は、描画のあとに `data-theme` を付ける。間に画面の更新が挟まると、LightからDarkへの `transition` が始まり、`play` が始まりの値を読む。手元でもCPUを6倍か20倍に絞ると毎回落ち、絞らないと落ちない
**Rule**: 描画の前に決めておくこと（テーマなど）は、decoratorでなく `beforeEach` で付ける。CIだけで落ちるテストは、CDPの `Emulation.setCPUThrottlingRate` で絞って再現してから直す。テストのときだけ働かせる判定は `import.meta.env.MODE === 'test'` を使う（`import.meta.env.VITEST` はブラウザの中では `undefined` で、条件が常に偽になった）
**Verification**: CPUを絞った同じ条件で、直す前は落ち、直したあとは落ちないこと。`data-theme` が変わったときに始まった `transition`（`document.getAnimations()`）が0件であること
**Applies to**: all projects

### [2026-12-28] [communication] 見本の絵に、ほかで使われていない工夫を黙って入れない

**Mistake**: Avatarを重ねた絵で、隠れる分だけ文字を横に寄せた。本人に「気持ち悪い。一般的なの？」と聞かれ、調べると、読んだ6つのうち文字を重ねる4つ（MUI、Ant Design、shadcn/ui、Mantine）はどれも寄せていなかった。同じページで、印の中心の位置も種類ごとに違い（48pxで19.8〜29.7px）、「位置がおかしい」と言われた
**Root cause**: 文字が欠けるのを避けるために自分で足した処理を、先行例と比べず、仕様の一部として見せた。印は1つずつ見た目で置き、決まりを1つにしていなかった
**Copied from**: none
**Rule**: 見本に自分の工夫を入れたら、先行例のソースで確認してから見せ、入れたことを言葉でも書く。同じ種類のものの位置は、1つの式で決める
**Check that would have caught it**: 印の中心とAvatarの中心の距離を、絵から測って並べる（今回の `zoom2.mjs` で、直したあと8つとも24.0pxになった）。文字を寄せたことは機械では気づけない
**Verification**: 比較ページを見せる前に、位置を測った値が1つにそろっていること
**Applies to**: this project

### [2026-12-28] [design] 角丸の部品の相談では、Pillも要るかを先に聞く

**Mistake**: SegmentedControlの相談で「丸い形（Pill）は、必要になったら足す」と表に書いただけで、質問にしなかった。Figmaの承認のときに、本人が「ラウンドも足して」と足し、部品を作り直した
**Root cause**: ButtonとIconButtonには、角丸とPillの両方がある。同じ並びに置く部品なのに、形をそろえるかどうかを、こちらで決めていた
**Copied from**: none
**Rule**: Buttonと並べて使う部品の仕様の相談では、形（角丸だけか、Pillも作るか）を質問に入れる
**Verification**: 比較ページに、形の質問か、形を選ばない理由が書いてあること
**Applies to**: this project

### [2026-12-28] [design] 長い文字の扱いは、その長さが実際に起こるかを先に聞く

**Mistake**: 長い文字のButtonとTagを、2行に折り返す案と、そのときの角の形の案まで作って見せた。本人は「そんな長いラベルはふつう起こらない」と判断し、1行のまま「…」で省略する形に変えた
**Root cause**: 点検で見つかった「はみ出す」という事実だけから案を作り、その長さの文字を画面で使うかを確認していなかった
**Copied from**: none
**Rule**: めったに起こらない入力への対応は、案を作り込む前に「実際に起こるか」を聞く。起こらないなら、いちばん単純な形にする
**Verification**: 質問に、その入力が起こる画面の例が書いてあること。例を書けないなら、単純な形をおすすめにする
**Applies to**: this project

### [2026-12-29] [design] 中に物を入れる部品は、スロットの作りをはじめから見せる

**Mistake**: DialogとDrawerの1回目の比較ページで、中身を入れ替える作りを書かなかった。本人に「中身はスロットで入れ替えできるように設計して」と言われた。余白も1つの値だけで描き、「周囲の余白が広いの気になる」と言われた
**Root cause**: 使う場面の絵だけを並べ、部品が受け持つ所と、置く側が入れる所の境目を絵にしていなかった。余白は選ぶものとして出していなかった
**Copied from**: none
**Rule**: 中に物を入れる部品（窓、面、カード）の比較ページには、スロットの境目の絵と、余白の値を2つ以上並べた絵を入れる。余白は部品ごとに違ってよいものとして聞く
**Verification**: Cardの比較ページに、この2つの絵があること
**Applies to**: this project

### [2026-12-29] [design] 見た目を直すときは、トークンにある値の組み合わせを先に探す

**Mistake**: Dialogの×の位置を直すとき、枠からはみ出させて合わせた。上が26px、右が20pxになり、本人に「26pxはトークンにないじゃん。もう少しレイアウトちゃんと考えて。例外はなるべく少なくして」と言われた
**Root cause**: 今の配置を残したまま、はみ出しと引き算で位置だけを合わせた
**Copied from**: none
**Rule**: 位置や余白を直すときは、トークンにある値の組み合わせで置ける形を先に探す。例外は、それが無いと分かってから案にする
**Verification**: 直したあとの余白と位置が、すべてトークンの値で説明できること
**Applies to**: this project

### [2026-12-29] [design] 見た目の値をすすめる前に、日本語の文字で描いて見る

**Mistake**: 下線の相談で、英語のページにあった値（文字から0.11em）を、描く前におすすめにした。日本語で描くと、線と文字のすき間が約1.8pxから0.5〜0.8pxに減り、おすすめを取り下げた
**Root cause**: 日本語の文字は英語より下まで描かれることを、値だけを見て考えに入れていなかった
**Copied from**: none
**Rule**: 文字のまわりの値（下線、行の高さ、余白）は、日本語・英語・両方が混ざった文で描いて測ってから、おすすめにする
**Verification**: 比較ページに、この3種類の文があること
**Applies to**: this project

### [2026-12-29] [test] Storybookの試験で本物のマウスを使ってリンクを押すときは、`preventDefault` で移動を止める

**Mistake**: 試験の中で本物のマウスを使ってリンクを押すと、親のページごと移動し、Vitestの接続が切れた
**Root cause**: Storybookは `<base target="_parent">` を持つので、リンクの移動先が親のページになる
**Copied from**: none
**Rule**: リンクを押すstoryでは、クリックの `preventDefault` で移動を止めてから押す
**Check that would have caught it**: none（この間違いを見分ける検査はまだ無い）
**Verification**: リンクを押すstoryを流しても、Vitestの接続が切れずに最後まで進む
**Applies to**: all projects

### [2026-12-30] [design] 画像の上の文字は、自然に見える濃さから始めて、足りない分だけ補う

**Mistake**: 背景が画像のカードで、真っ白な画像でも基準（4.5対1）を満たす濃さの幕を先に決めた。1回目は「グラデーションがおかしい」、2回目は「黒が濃すぎる。もう少し添付くらい自然な感じで」と言われた
**Root cause**: いちばん厳しい画像に合わせた数字だけで濃さを決め、ふつうの画像でどう見えるかを後回しにした。64pxで急に濃くなる形も、数字の確認だけでは気づけなかった
**Copied from**: none
**Rule**: 幕は薄いものから描く。傾きが急に変わらない曲線にし、文字のまわりの影で補う。基準に届かない画像があれば、数字を添えて、画像の側で直すかどうかを本人に聞く
**Verification**: 比較ページに、ふつうの画像と白に近い画像の両方と、それぞれの明るさの比があること
**Applies to**: this project

### [2026-12-30] [css] 角の曲線（`corner-shape`）で切り抜いた中では、背景ぼかしの `mask` が効かない

**Mistake**: 段々強くなるぼかしを `backdrop-filter` と `mask` で描いた。Chromiumで、上の端から急に強くぼけた
**Root cause**: 確認した事実: `corner-shape: superellipse` と `overflow: hidden` を持つ親の中だけで起き、普通の丸い角や切り抜きなしでは起きない（2026-12-30、PlaywrightのChromium）。推測: ブラウザの不具合
**Copied from**: none
**Rule**: 角の曲線を持つ部品の中で、`backdrop-filter` と `mask` を組み合わせない。画像のコピーに `filter: blur()` と `mask` をかけるか、親で切り抜かない形にする
**Check that would have caught it**: none（撮った画像を見て気づいた）
**Verification**: ChromiumとWebKitで撮った画像で、ぼかしが段々強くなっていること
**Applies to**: this project

### [2026-12-30] [scope] 部品の仕様を相談する前に、どのプロダクトでも使うものかを確認する

**Mistake**: 公開サイトのHeaderを、一覧にあるからという理由で調べ、比較ページまで作った。本人に「サイトのパーツはサイトで作る感じ。私が作るプロダクトに共通で使えるコンポーネントをデザインシステムで管理する想定だった」と言われた
**Root cause**: 部品の一覧が公開サイトの画面から選んだものだった。順番を決めたときも、置く範囲を確認しなかった
**Copied from**: `docs/components/README.md` §1（同じ日に直した）
**Rule**: 新しい部品の相談は、1つのサイトだけで使うものかどうかを先に見る。そうなら作らず、サイトの側に回す
**Check that would have caught it**: none
**Verification**: 仕様のページに、公開サイトのほかで使う場面が書いてあること
**Applies to**: this project
