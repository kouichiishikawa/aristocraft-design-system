# @aristocraft/fonts

欧文サンセリフ **Inter Display**（Inter 4.1 の光学サイズ Display、SIL OFL 1.1）を `@font-face` で配信する。トークンの `typography.family.sans` の先頭 `"Inter Display"` に対応する。

- `inter-display.css` — weight 400 / 500 / 600 / 700（`typography.weight`）、イタリックなし、`font-display: swap`。`scripts/split.py`が書き出すので、手で直さない
- `files/InterDisplay-*-core.woff2` — 最初に読み込む文字。欧文（アクセント付きも）・数字・約物・通貨・矢印・よく使う記号
- `files/InterDisplay-*-ext.woff2` — それ以外（ギリシャ文字・キリル文字・発音記号など）。ページにその文字があるときだけ、ブラウザが`unicode-range`を見て読み込む
- `files/InterDisplay-{Regular,Medium,SemiBold,Bold}.woff2` — 分ける前の元のファイル。rsms/inter v4.1の`web/`から。CSSからは読み込まない
- `LICENSE-Inter.txt` — SIL OFL 1.1

## 更新のしかた

元の4ファイルを差し替えるか、`scripts/split.py`の`CORE`（coreに入れる文字の範囲）を変えたら、[uv](https://docs.astral.sh/uv/)で作り直す。必要な道具（fonttoolsとbrotli、バージョンは固定）はuvがその場で用意するので、インストールも`package.json`への追加もいらない。

```sh
uv run packages/fonts/scripts/split.py          # 作り直す
uv run packages/fonts/scripts/split.py --check  # コミット済みのファイルと同じになるか確認する（書き込まない）
```

どちらも、元のファイルの文字が全部どちらかに入っていること、行の高さの値、著作権とライセンスの記載が変わっていないことを確認し、違えば失敗する。

カーニングと合字は、別々のファイルに分かれた文字どうしには効かない。英文の中で隣り合う文字は、必ず同じcoreに置く。キリル文字やギリシャ文字と、その隣のカンマや空白のあいだのカーニングは効かない。

## 使い方

アプリの入口で、トークン CSS より前に 1回読み込む:

```ts
import '@aristocraft/fonts/inter-display.css';
import '@aristocraft/tokens/css';
```

決定の経緯: docs/pf-08-primitive-tokens.md（2026-10-06 改訂）。
