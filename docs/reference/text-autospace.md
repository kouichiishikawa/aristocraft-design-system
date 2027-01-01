# text-autospaceを入れるかを決める材料（DEV-1246）

和文と欧文・数字の間を空けるCSS `text-autospace` を、Cardで測った。部品とトークンは変えていない。入れるかどうかは未定（2027-01-02）。

## 分かったこと

- 今のCSSでは空かない。ChromiumでもWebKitでも、何も書かないときの値は `no-autospace`
- `text-autospace: normal` を書くと、境目1か所につき文字の大きさの1/8だけ広がる（14pxの文字で1.75px）。2つのブラウザで同じ
- 長い文では折り返しの位置が変わり、幅によっては1行増える
- Figmaの記録の幅は「なし」に近い。「あり」にすると、境目の数だけコードのほうが広くなる

## 測った値

ChromiumとWebKitは、どちらも動いた。「なし」は `no-autospace`、「あり」は `normal`。Cardの外側の要素に書いて、中に受け継がせた。差は、表の全部の行で2つのブラウザとも同じ（0.01px単位）。

### 短い文（1行）

| Cardの場所 | 文字の大きさ | 文 | 境目 | なし | あり | 差 |
| --- | --- | --- | --- | --- | --- | --- |
| 下の段 | 12px | 2026年 | 1 | 41.63px | 43.13px | +1.50px |
| 下の段 | 12px | Web制作 | 1 | 49.59px | 51.09px | +1.50px |
| 本文 | 14px | 3日間の出演者と時間割をWebで見る。 | 3 | 246.39px | 251.64px | +5.25px |
| 題名 | 18px | 音楽フェスのWebサイト | 2 | 199.19px | 203.69px | +4.50px |

幅の値はChromium。WebKitの「なし」「あり」との違いは0.01pxまで。

### 折り返す文（本文、14px）

> 2026年の夏に開かれた3日間のフェスのWebサイト。ReactとAstroで作り、出演者120組の名前、時間、会場のどれからでも探せる。iPhoneとAndroidのどちらでも、一度開いた時間割は電波が弱い場所で見られる。

折り返さずに並べると、境目は13か所で、差は+22.75px（Chromiumは1337.22→1359.97px、WebKitは1338.05→1360.80px）。

| Cardの幅 | 行の数 | 1行目の幅（Chromium） | 折り返しの位置 | Cardの高さ |
| --- | --- | --- | --- | --- |
| 320px | 5→5 | 278.86→285.86px（+7.00px） | 2か所で変わる | 変わらない |
| 358px | 5→5 | 306.86→315.61px（+8.75px） | 同じ | 変わらない |
| 376px | 4→5 | 334.58→343.33px（+8.75px） | 3か所で変わり、1行増える | +24px |
| 400px | 4→4 | 334.58→343.33px（+8.75px） | 同じ | 変わらない |

幅を240pxから479pxまで1pxずつ変えた240通りでは、次のとおり。この文は境目が多いので、ふつうの文ではこれより少ないはず（推測）。

| | Chromium | WebKit |
| --- | --- | --- |
| 折り返しの位置が1か所でも変わる | 202 | 199 |
| 行が増える | 8 | 8 |
| 行が減る | 0 | 0 |

### ほかの文字の大きさ

「2026年のWebサイト」（境目3か所）を、トークンの文字の設定で1行に並べた。

| 文字の大きさ | 使うトークンの例 | なし | あり | 差 |
| --- | --- | --- | --- | --- |
| 10px | label.xs | 96.41px | 100.16px | +3.75px |
| 12px | label.sm | 115.69px | 120.19px | +4.50px |
| 14px | body.sm | 130.48px | 135.73px | +5.25px |
| 16px | body.md | 149.11px | 155.11px | +6.00px |
| 18px | body.lg | 167.75px | 174.50px | +6.75px |
| 20px | body.xl | 186.39px | 193.89px | +7.50px |
| 24px | heading.lg | 227.56px | 236.56px | +9.00px |
| 32px | heading.xxl | 295.73px | 307.73px | +12.00px |
| 48px | display.sm | 447.52px | 465.52px | +18.00px |
| 128px | display.xxl | 1193.34px | 1241.34px | +48.00px |

等幅の文字（label.mono）だけは、WebKitの差が少し小さい（16pxで、Chromiumは+6.00px、WebKitは+5.69px）。Geist Monoを読み込まずに測ったので、代わりの書体の違いによると見られる（推測）。

### 空く所と空かない所

body.md（16px）で測った。1か所なら2px。

| 書き方 | Chromium | WebKit |
| --- | --- | --- |
| `年A年`、`年2年` | 空く | 空く |
| `年 A 年`（もう空白がある） | 足されない | 足されない |
| `（金）13:00`、`50%の人`、`年Ａ年`（全角） | 空かない | 空かない |
| `1〜2文` | 2と文の間だけ空く | 同じ |
| `年<span>A</span>年` | 2か所とも空く | **1か所分だけ** |
| `年<code>A</code>年`（`code` だけ `no-autospace`） | 空かない | **1か所分空く** |
| `input` に打った文字、`button` の文字 | 親の値を受け継いで空く | 同じ |
| 閉じた `select` の幅 | 変わらない | 広がる |

太字の2つは、WebKitとChromiumで違う。仕様では、境目の空きは、その境目を含む一番内側の要素の値で決まる。この読み方では、どちらの例も2か所とも空くはずで、Chromiumは `code` の例、WebKitは両方の例が合わない（ブラウザの不具合かは未確認）。

## 画像

折り返しの位置（Chromium）。

![ChromiumのCard。幅320pxと376pxで、なしとありを並べた](text-autospace/card-chromium.png)

折り返しの位置（WebKit）。

![WebKitのCard。幅320pxと376pxで、なしとありを並べた](text-autospace/card-webkit.png)

Figmaの記録の幅との比べ。

![Figmaの記録の幅の上に、なしとありの文字を重ねた](text-autospace/figma-width.png)

## Figmaとのずれ

**実物のFigmaは開いていない。** 比べた相手は、2026-12-28に読んだ記録（`packages/ui/figma/diff/values/`）。折り返しの位置は記録に無いので、**Figmaとの折り返しの比べは未確認**。Figmaに同じ設定があるかも未確認。

記録のうち、幅が文字に合わせて決まる文（1行、等幅を除く）だけを使った。記録は書体がInterのときの値で、1px単位の整数（[Figmaとコードの比べ](../audits/2026-12-28-figma-code-diff.md)）。ブラウザも書体をInterにして測った。下の値は「Figmaの記録 − ブラウザの幅」。

| 文 | 件数 | 中央の値 | 範囲 |
| --- | --- | --- | --- |
| 和文だけ | 75 | 0.00px | -0.25〜2.00px |
| 欧文・数字だけ | 61 | 0.73px | -0.33〜2.38px |
| 境目がある文、なし | 19 | 0.81px | 0.17〜2.38px |
| 境目がある文、あり | 19 | -1.20px | -4.83〜0.63px |

値はChromium。WebKitの違いは、和文だけの最小が-0.60px、ほかは0.01pxまで。

「なし」の残りは、境目の無い欧文・数字と同じくらい。だから、記録したときのFigmaは境目を空けていなかったと見てよい（推測）。「あり」にすると、たとえばカレンダーの見出し「2027年1月」は、Figmaの79pxに対して83.83pxになる。

今のコードの書体はInter Displayで、Interより狭い（「2026年」は、なしで41.63px、ありで43.13px、Figmaの記録は44px）。「あり」がFigmaに近く見えることがあるが、書体の違いと打ち消し合っているだけ。

## CSSの書き方

W3Cの仕様は [CSS Text Module Level 4の8.4](https://www.w3.org/TR/css-text-4/#text-autospace-property)（作業草案、2026-08-14）。

| 値 | 意味 |
| --- | --- |
| `normal` | `ideograph-alpha ideograph-numeric` と同じ |
| `no-autospace` | 空けない |
| `ideograph-alpha` | 和文の文字と、欧文の文字の間を空ける |
| `ideograph-numeric` | 和文の文字と、数字の間を空ける |
| `punctuation` | 約物のまわり。今はフランス語だけに効く |
| `insert` | もう空白がある所には足さない。`replace` を書かなければこちら |
| `replace` | 半角の空白を取り除いて、代わりに空ける |
| `auto` | ブラウザに任せる |

- **初期値**: 仕様では `normal`（空ける）。ただし、今のChrome、Firefox、Safariの初期値は `no-autospace`（[MDNの互換データ](https://github.com/mdn/browser-compat-data/blob/main/css/properties/text-autospace.json)、[仕様の議論](https://github.com/w3c/csswg-drafts/issues/12386)）。WebKitは、仕様が初期値を `normal` へ変えるよう求めていると書いている（[Safari 18.4の記事](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)）
- **空く量**: 1/8 ic（和文1文字の幅の1/8）。量を変える方法は、将来の版で足すかもしれないと書いてあるだけ
- **受け継ぎ**: 子の要素に受け継ぐ。`letter-spacing` とは足し算になる
- **文字そのもの**: 変わらない。コピーした文に空白は入らない
- 使い方の説明は [MDNのtext-autospace](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-autospace)

### 対応するブラウザ

[MDNの互換データ](https://github.com/mdn/browser-compat-data/blob/main/css/properties/text-autospace.json)（2027-01-02に取得）。

| 値 | Chrome・Edge | Safari（macOS・iOS） | Firefox |
| --- | --- | --- | --- |
| `normal`、`no-autospace` | 140 | 18.4 | 145 |
| `ideograph-alpha`、`ideograph-numeric`、`auto` | 未対応 | 18.4 | 145 |
| `insert` | 未対応 | 27 | 145 |
| `punctuation`、`replace` | 記載なし | 記載なし | 記載なし |

- 3つとも使えるのは `normal` と `no-autospace` だけ。数字だけ空けない、のような選び方はChromeではまだできない
- 手元のChromiumでも、この2つだけが有効だった。WebKitは `insert` も有効で、`punctuation` と `replace` は無効だった
- 対応していないブラウザでは、宣言が無視されて今と同じ見た目になる

## 案

どれにするかは本人が選ぶ。

### 案1: 入れない

何も書かないか、空かないことを固定するために `no-autospace` を書く。

- 良い点: Figmaの記録の幅と合ったまま。部品の幅も折り返しも変わらない
- 困る点: 和文と欧文が詰まって見えるのは今のまま。何も書かない場合、ブラウザが初期値を仕様どおりの `normal` に変えると、こちらが何もしなくても見た目が変わる。`no-autospace` を書けば防げるが、書く場所を決める必要がある

### 案2: ページ全体に入れる

使う側のサイトとStorybookの `html` に `text-autospace: normal` を書く。打つ文字の位置が動かないように、`input` と `textarea`、`code` と `pre` は `no-autospace` に戻す。

- 良い点: 1か所で済み、部品とサイトの文で見た目がそろう。`packages/ui` のCSSは変えなくてよい
- 困る点: ボタン、タブ、日付など、文字で幅が決まる部品も広がる（日付の見出し「2027年1月」で+6px）。Figmaとの幅の差が増える。使うサイトごとに書くので、書き忘れると見た目が分かれる。`code` を `no-autospace` に戻しても、WebKitでは前後に空きが残ることがある

### 案3: 読む文だけに入れる

Cardの題名と本文、Dialogの本文のような、文を読む所だけに書く。ボタン、タブ、日付、入力欄は今のまま。

- 良い点: 読みやすさが効く所だけが変わる。操作する部品の幅はFigmaと合ったまま
- 困る点: 書く場所が部品ごとに増え、新しい部品のたびに、読む文かどうかを決める必要がある。同じ画面の中に、空く文と空かない文が並ぶ。長い文の行が増えることがあり、Figmaの見本とは折り返しが変わりうる

### 案2か案3を選んだとき、先に見ること

- 実物のFigmaで、同じ文の折り返しを比べる
- リンクや強調を挟む文をSafariで見る（WebKitは `span` の前後の片方しか空かなかった）
- 全storyの画像の比べ（`npm run visual`）で、行が増える所を探す

## 測り方

- macOS 27.3.1、Playwright 1.63.0。Chromium 153.0.8010.12、WebKit 26.6（PlaywrightのWebKitで、Safariそのものではない）。Firefoxは測っていない
- `packages/ui` のCardを、`outlined`・縦向きで描いた。書体はInter Displayと、Noto Sans JP（手元のファイルを読み込んだ）
- 幅は、文字の範囲の `getBoundingClientRect()`。Figmaとの比べだけは、書体をInter（可変、`font-optical-sizing: none`）にした
- 測った文のうち、本文の長い文と短い文、題名は、この測定のために書いた
