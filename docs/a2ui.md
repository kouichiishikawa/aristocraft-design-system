# A2UIのメッセージをAristocraftの部品で描画する

`packages/a2ui`（`@aristocraft/a2ui`）の使い方。A2UIは、画面をJSONで伝え、受け取る側が自分の部品で描くプロトコル。このパッケージは、使ってよい部品の一覧（カタログ）と、メッセージを検査して描画につなぐ関数を出す。

- 動く例: Storybookの [A2UI/Examples](https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/a2ui-examples--contact)。描画に使ったJSONも同じ画面で読める（ファイルは `packages/a2ui/src/examples/`）
- 方針と、そう決めた理由: [ADR 0005](adr/0005-a2ui-catalog.md)

## 1. 読み込むもの

CSSは4つ。アプリの入口（Next.jsなら `app/layout.tsx`）で、この順に1回だけ読み込む。

```ts
import '@aristocraft/fonts/inter-display.css'; // 書体（@font-face）
import '@aristocraft/tokens/css'; // トークン（--ac-*、LightとDark）
import '@aristocraft/ui/styles.css'; // Button・Iconなど
import '@aristocraft/a2ui/styles.css'; // TextとStack
```

使う側の `package.json` には、`@aristocraft/*` のほかに `@a2ui/react` と `@a2ui/web_core` を、`packages/a2ui/package.json` と同じ版（今はどちらも0.17.0）で足す。

## 2. 最小のコード

```tsx
// a2ui-section.tsx
'use client';

import { A2uiSurface } from '@a2ui/react';
import type { ProcessableMessage } from '@a2ui/web_core';
import { CATALOG_ID, createAristocraftProcessor } from '@aristocraft/a2ui';
import { useState } from 'react';

const messages = [
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'main',
      catalogId: CATALOG_ID,
      components: [
        { id: 'root', component: 'Stack', gap: '600', children: ['title', 'contact'] },
        { id: 'title', component: 'Text', text: { '@path': '/title' }, variant: 'heading-xl', headingLevel: 'h2' },
        {
          id: 'contact', component: 'Button', label: '相談する', variant: 'primary',
          action: { event: { name: 'contact' } },
        },
      ],
      dataModel: { title: 'ご相談' },
    },
  },
] as unknown as ProcessableMessage[]; // 中身は、型ではなくprocessorが検査する

export function A2uiSection() {
  const [surface] = useState(() => {
    const processor = createAristocraftProcessor({
      onAction: (action) => console.log(action.name, action.context),
      onError: ({ error }) => console.error(error.code, error.message),
    });
    processor.processMessages(messages);
    return processor.getSurface('main');
  });
  return surface ? <A2uiSurface surface={surface} /> : null;
}
```

- `root` というidの部品から描き始める。部品は入れ子にせず、`children` にidを並べてつなぐ
- `{ "@path": "/title" }` は、`dataModel` の値に置き換わる
- ボタンを押すと `onAction` が1回呼ばれる。`action.context` には、メッセージの `context` に書いた値が入る
- 後から中身を変えるときは、同じprocessorの `processMessages` に `updateDataModel` や `updateComponents` を渡す。書き方は `packages/a2ui/src/catalog.stories.tsx` の `DataUpdate` と `LateChildren` にある

### `onError` が必須な理由

メッセージに誤りが1つでもあると、processorはそのメッセージを丸ごと捨てる。`createSurface` なら何も表示されず、`updateComponents` なら前の表示のまま残る。画面を見ても誤りに気づけず、知らせる先は `onError` だけなので、省けないようにしている。

| `error.code` | 起きること |
|---|---|
| `VALIDATION_FAILED` | カタログに無い部品・プロパティ・値がある |
| `CATALOG_NOT_FOUND` | `catalogId` が `CATALOG_ID` と違う |

## 3. Next.jsで使う

`A2uiSurface` はサーバーで描けず、そのまま置くとビルドが止まる。クライアント部品の中で `ssr: false` を付けて読み込む。

```tsx
// a2ui-section-client.tsx
'use client';

import dynamic from 'next/dynamic';

export const A2uiSectionClient = dynamic(() => import('./a2ui-section').then((module) => module.A2uiSection), {
  ssr: false,
});
```

ページには `<A2uiSectionClient />` を置く。最初のHTMLには中身が入らないので、検索や最初の表示に必要な内容は、A2UIではなく普通の部品で書く。

## 4. 使える部品とプロパティ

### どの部品を使うか

| 部品 | カタログの要約 | 日本語で言うと |
|---|---|---|
| `Button` | A button with a text label that starts an action, such as submit or save. | 送信や保存などの操作を始める、文字の入ったボタン。 |
| `Icon` | A display-only icon. It cannot be pressed. | 表示だけのアイコン。押せない。 |
| `BrandIcon` | A display-only logo of a service. It cannot be pressed. | 表示だけの、サービスのロゴ。押せない。 |
| `Spinner` | A spinning mark that shows loading or processing. | 読み込み中や処理中を示す、回る印。 |
| `Tag` | A tag that shows a classification, such as the field of a work or the category of an article. | 作品の分野や記事のカテゴリなど、分類を示す札。 |
| `Badge` | A mark that shows a status, such as published or failed, in words. It cannot be pressed. | 公開中や失敗などの状態を、文字で示す印。押せない。 |
| `BadgeCount` | A small number that shows a count, such as unread items. It cannot be pressed. | 未読数などの件数を示す、小さな数字。押せない。 |
| `Avatar` | A small image that stands for a person, a company, a project or a work. It cannot be pressed. | 人や会社、プロジェクト、作品を表す小さな画像。押せない。 |
| `AvatarGroup` | Several people as overlapping small images, with the rest as a number. It cannot be pressed. | 複数の人を重ねて見せ、残りを数でまとめる。押せない。 |
| `Link` | A text link that goes to another page or an external site. | 別のページや外のサイトへ移る、文字のリンク。 |
| `IconButton` | A button with only an icon. With href it becomes a link. | アイコンだけのボタン。hrefを書くとリンクになる。 |
| `Menu` | A button that opens a list of actions and links. | 操作やリンクの一覧を開くボタン。 |
| `TextField` | A field for one line of text, such as a name, an email address or a search. | 名前・メールアドレス・検索など、1行の文字を入れる欄。 |
| `TextArea` | A field for text of more than one line, such as an inquiry or a message in a chat. | 相談の内容やチャットなど、複数行の文字を入れる欄。 |
| `Checkbox` | One box that is on or off, such as a consent. | 同意のように、オンとオフを選ぶ1つの四角。 |
| `CheckboxGroup` | A question with a list of boxes, where any number can be chosen. | いくつでも選べる項目のまとまり。 |
| `RadioGroup` | A question with a list of circles, where only one can be chosen. | 1つだけ選ぶ項目のまとまり。 |
| `Select` | A field that opens a list, where only one can be chosen. | 一覧を開いて、1つだけ選ぶ欄。 |
| `MultiSelect` | A field that opens a list with boxes, where any number can be chosen. | 一覧を開いて、いくつでも選べる欄。 |
| `DateTimeInput` | A field for one day, typed or chosen in a calendar, and with enableTime for a time too. | 日付を1日、打つかカレンダーから選ぶ欄。enableTimeを書くと、時刻も選べる。 |
| `KnownDateInput` | A field for a day that the user knows by heart, such as a birthday, typed as year, month and day in three boxes. | 誕生日のような、覚えている日付の欄。年・月・日を3つの欄に打つ。 |
| `DateRangeInput` | A field for a period: its first and last day, typed or chosen in one calendar. | 期間の欄。始まりと終わりの日を、打つか1つのカレンダーから選ぶ。 |
| `AppointmentInput` | A field for an appointment: a day in a calendar, then one of its free times. | 予約の欄。カレンダーの日を選び、その日の空いている時間から選ぶ。 |
| `SegmentedControl` | Two to four options side by side in one control, where one is always chosen. | 2〜4個を横に並べた切り替えボタン。いつも1つが選ばれている。 |
| `Switch` | A setting with its name at the left and an on/off switch at the right, which takes effect at once. | 左に名前、右にオンとオフの切り替えがある、すぐに効く設定。 |
| `Tabs` | A row of names, where the content of the chosen one is shown below. | 名前の並び。選んだ名前の中身が下に出る。 |
| `Accordion` | A list of titles in a box, where pressing a title opens and closes the content below it. | 題名の並び。押すと、下の中身が開いたり閉じたりする。 |
| `Banner` | A box with a notice that stays until the user closes it or the matter is settled. | 消すか、直るまで残るお知らせの箱。 |
| `Card` | A picture with a title and a short text, for a work or a piece of music in a list. With href the whole card is a link. | 一覧に並べる作品や音楽を、画像・題名・短い文で見せるカード。hrefを書くと全体がリンクになる。 |
| `Table` | Rows and columns, for reading many things of the same kind by the same items. | 行と列の一覧。同じ種類の多くのものを、同じ項目で見比べる。 |
| `Text` | Text, such as headings and body text. | 見出しや本文などの文字。 |
| `Divider` | A thin line that separates things in a Stack. | Stackの中のものを分ける、細い線。 |
| `Stack` | A container that lays out components in a column or a row with an even gap. | 部品を縦か横に、決まった間隔で並べる入れ物。 |

この要約と、部品ごとの「いつ使う（When to use）」「いつ使わない（When not to use）」、プロパティごとの説明は、カタログのJSON（`aristocraftCatalog.toJson()`）に英語で入っている。部品を選ぶAIには、このJSONを渡す。「日本語で言うと」の列は人が読むためのもので、JSONには入らない。

- 部品の説明: `components.<部品>.description`（書く場所は `packages/a2ui/src/usage.ts`）
- プロパティの説明: `components.<部品>.properties.<プロパティ>.description`（書く場所は `packages/a2ui/src/schemas.ts` と、`card-schemas.ts` のような部品ごとのファイル）
- 1行の一覧と、部品をまたぐ決まり: `instructions`（書く場所は `packages/a2ui/src/usage.ts`）

### フォームの送信

**フォームの送信の `Button` と `IconButton` には `@checks` を付けず、入力欄の側に付ける。** 送信のボタンが押せないままだと、何が足りないかを伝えるきっかけが無くなるため。送信は無効にせず、押したあとに足りない所を文字で伝える（[無効の使い分け](components/README.md#無効の使い分け2026-12-25dev-1242)）。

ボタンの `@checks` は、押せない理由がまわりを見れば分かるときだけに使う。例は、最初のページにいるときの「前へ」（`packages/a2ui/src/catalog.stories.tsx` の `Checks`）。`message` に書いた文は、ボタンでは画面に出ない。

### 入力欄の値とエラー

```json
{
  "id": "email", "component": "TextField", "label": "メールアドレス", "type": "email", "required": true,
  "value": { "@path": "/email" }, "error": { "@path": "/emailError" },
  "@checks": [
    { "condition": { "@call": "required", "args": { "value": { "@path": "/email" } } }, "message": "メールアドレスを入力してください。" }
  ]
}
```

- **`value` は `@path` で書く。**打った文字は、その場所に書き込まれる。文字を直接書くと、打った文字の行き先が無いのでエラーになる
- 書き込みは手元のデータだけで起きる。アプリに届くのは、`action` の `context` に同じ `@path` を書いたボタンを押したとき
- `@checks` のエラーは、その欄からフォーカスが外れたあとに出る。空の必須の欄が、触る前から赤くならないようにするため。欄に触らずに送信されたときは出ないので、**`onAction` を受けたアプリが値を調べ、`updateDataModel` で `error` の場所に文を書く**
- `error` と `@checks` の両方があるときは、`error` を出す。アプリの側で、直ったら空に戻す
- `@checks` に使える関数は `required`・`email`・`length`・`numeric`・`regex`。`message` を省くと英語の文が出るので、必ず書く。書き方は[画面の言葉の決まり](ui-writing.md)の「エラー」に合わせる
- `required: true` は、印を付けて読み上げに伝えるだけ。調べるには `@checks` の `required` も書く

### 選ぶ項目の値とエラー

```json
{
  "id": "reply", "component": "RadioGroup", "label": "連絡の方法", "required": true,
  "value": { "@path": "/reply" }, "error": { "@path": "/replyError" },
  "options": [{ "value": "mail", "label": "メール" }, { "value": "phone", "label": "電話" }],
  "@checks": [
    { "condition": { "@call": "required", "args": { "value": { "@path": "/reply" } } }, "message": "1つ選んでください。" }
  ]
}
```

- `RadioGroup`・`CheckboxGroup` と、`Select`・`MultiSelect` は、選ぶ数で使い分ける。項目が7つくらいより多いときや場所が狭いときは `Select`・`MultiSelect` にする
- 値の行き先・`error`・`@checks` の決まりは、上の入力欄と同じ。データに入るのは、`RadioGroup` と `Select` は選んだ `value` の文字、`CheckboxGroup` と `MultiSelect` は選んだ順の文字の配列、`Checkbox` は `true` か `false`
- `@checks` のエラーは、まとまりの全体からフォーカスが外れたあとに出る。項目から項目へ移っただけでは出ない。`Select` と `MultiSelect` では、一覧を開いただけでは出ない
- **同意の `Checkbox` には、関数の `required` を使わない。**`false` も「値がある」とみなすので、オフのままでもエラーにならない。`"condition": { "@path": "/consent" }` のように、`checked` と同じ場所をそのまま条件にする
- `RadioGroup` の初めの値は、データに入れない。選び忘れに気づけなくなる
- **`SegmentedControl` は逆に、初めの値を必ずデータに入れる。**選ぶとすぐ画面が変わるもので、フォームの答えではない。データに値が無いと、どれも選ばれていない見た目になる。いつも選べる項目の中の1つなので、`error` と `@checks` は無い
- **`Switch` も、今の設定を必ずデータに入れる。**値が無いとオフに見える。押すとデータはすぐに変わるが、アプリに届くのは、`action` の `context` に同じ場所を書いたときだけ。オンでもオフでも正しい値なので、`required`・`error`・`@checks` は無い。送信するフォームの答えや同意には `Checkbox` を使う

### 画面の見本

| 見本 | 見どころ | JSON | 表示 |
|---|---|---|---|
| 作品の詳細 | 分類・状態・移動・操作・オンとオフの、部品の使い分け | `packages/a2ui/src/examples/work-detail.json` | [Work Detail](https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/a2ui-examples--work-detail) |
| 事例の一覧 | データの項目の数だけ、同じ部品を繰り返す。「事例Aを見る」は、アプリに知らせて開くのでButton。URLで別のページへ移るならLinkにする | `packages/a2ui/src/examples/works.json` | [Works](https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/a2ui-examples--works) |
| 作品のカード | 画像つきの一覧。題名だけがリンクとして読まれ、カードのどこを押しても移る。画像の場所はデータで渡す | `packages/a2ui/src/examples/work-cards.json` | [Work Cards](https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/a2ui-examples--work-cards) |
| ご相談 | 見出し・本文・主要な操作。ロゴは表示だけなので、押せるようにするなら `IconButton` に替える | `packages/a2ui/src/examples/contact.json` | [Contact](https://kouichiishikawa.github.io/aristocraft-design-system/?path=/story/a2ui-examples--contact) |

### プロパティと値

太字は必須。「データ可」のプロパティは、値の代わりに `{ "@path": "…" }` も書ける。表に無いプロパティや値はエラーになる。定義の正本は `packages/a2ui/src/schemas.ts`（入力欄は `field-schemas.ts`、選ぶ項目は `choice-schemas.ts`、一覧から選ぶ欄は `select-schemas.ts`、切り替えボタンは `segmented-schemas.ts`、操作の一覧は `menu-schemas.ts`、中身の切り替えは `tabs-schemas.ts`、お知らせは `banner-schemas.ts`）。

| 部品 | プロパティ | 値 | 既定 |
|---|---|---|---|
| `Text` | **`text`** | 文字（データ可） | |
| | `variant` | Text Styleの名前（下） | `body-md` |
| | `headingLevel` | `h1`〜`h6`。見た目は変わらない | 無し（段落になる） |
| `Stack` | **`children`** | idの配列、または繰り返し（下） | |
| | `direction` | `column`、`row`（入りきらないと折り返す） | `column` |
| | `gap` | `space` トークンの段（下） | `400`（16px） |
| `Divider` | `orientation` | `horizontal`、`vertical`（`direction` が `row` のStackの中） | `horizontal` |
| | `role` | `separator`。見出しの無い所で話題が変わるときだけ。読み上げで伝わる | 無し（飾りになる） |
| `Button` | **`label`** | 文字（データ可） | |
| | **`action`** | `{ "event": { "name": "…", "context": { … } } }` | |
| | `variant` | `default`、`primary`、`secondary`、`tertiary`、`danger` | `default` |
| | `size` | `sm`、`md`、`lg` | `md` |
| | `shape` | `rounded`、`pill` | `rounded` |
| | `iconBefore`、`iconAfter` | アイコン名 | 無し |
| | `fullWidth` | `true`、`false` | `false` |
| | `loading`、`disabled` | `true`、`false`（データ可） | `false` |
| | `@checks` | 条件の配列。満たさない間は押せない。フォームの送信には付けない（上の「フォームの送信」） | 無し |
| `Icon` | **`icon`** | アイコン名 | |
| | `size` | `xs`、`sm`、`md`、`lg`、`xl`、`xxl`（12、16、20、24、32、48px） | `lg` |
| | `label` | 読み上げる名前（データ可） | 無し（飾りになる） |
| `BrandIcon` | **`brand`** | `github`、`x`、`instagram`、`youtube`、`linkedin`、`spotify`、`soundcloud`、`applemusic`、`bandcamp`、`note` | |
| | `size`、`label` | `Icon` と同じ | `lg`、ブランド名 |
| `Spinner` | `size`、`label` | `Icon` と同じ | `lg`、`Loading` |
| `Tag` | **`label`** | 文字（データ可） | |
| | `color` | `neutral`、`blue`、`sky`、`cyan`、`teal`、`green`、`lime`、`amber`、`orange`、`red`、`pink`、`purple`、`violet` | `neutral` |
| | `size` | `sm`、`md` | `md` |
| | `iconBefore` | アイコン名 | 無し |
| | `href` | リンク先（データ可。下） | 無し（リンクにならない） |
| | `removeAction` | `Button` の `action` と同じ形。あると×が出る | 無し |
| | `removeLabel` | ×の読み上げの名前（データ可） | `Remove` と `label` |
| `Badge` | **`label`** | 状態を表す文字（データ可） | |
| | `status` | `neutral`、`success`、`warning`、`error`、`info` | `neutral` |
| | `emphasis` | `subtle`、`bold` | `subtle` |
| | `size` | `sm`、`md` | `md` |
| | `iconBefore` | アイコン名 | 無し |
| `BadgeCount` | **`count`** | 数（データ可）。99を超えると「99+」 | |
| | **`label`** | 何の件数か（データ可）。読み上げだけに使う | |
| `Avatar` | **`name`** | 名前（データ可）。頭文字と読み上げに使う | |
| | `src` | 画像の場所（データ可）。`https://`・`http://` と、サイト内の `/` で始まる場所だけ | 無し（頭文字になる） |
| | `size` | `xs`、`sm`、`md`、`lg`、`xl`、`xxl`（24、32、40、48、64、96px） | `md` |
| | `shape` | `circle`（人）、`rounded`（会社・プロジェクト・作品） | `circle` |
| | `color` | `Tag` と同じ | `neutral` |
| | `initials`、`icon` | 頭文字の代わりの文字（データ可）、アイコン名 | 無し |
| | `skipName` | `true`、`false`。横に同じ名前の文字があるとき | `false` |
| | `status`、`statusLabel` | `online`、`away`、`busy`、`offline` と、その読み上げ（データ可） | 無し、英語 |
| | `badgeIcon`、`badgeLabel` | アイコン名と、その読み上げ（データ可） | 無し |
| | `count`、`countLabel` | 件数（データ可）と、その読み上げ（データ可。`{count}` が数に替わる） | 無し |
| `AvatarGroup` | **`label`** | 何の人たちか（データ可）。読み上げだけに使う | |
| | **`people`** | `{ "name": "…" }` の配列。`src`・`color`・`initials`・`icon` も書ける。`name`・`src`・`initials` はデータ可 | |
| | `max` | 何人まで見せるか（1以上の整数） | `4` |
| | `size` | `xs`、`sm`、`md`、`lg` | `md` |
| | `moreLabel` | 残りの人数の読み上げ（データ可。`{count}` が数に替わる） | `{count} more` |
| `Link` | **`label`** | 文字（データ可） | |
| | **`href`** | リンク先（データ可。下） | |
| | `variant` | `default`（下線つき）、`subtle`（フッターなど。下線なし）、`standalone`（「制作の過程を読む」。矢印が付く） | `default` |
| | `external` | `true`、`false`。外のサイトを新しいタブで開く | `false` |
| | `externalLabel` | `external` のときに後ろで読み上げる文字（データ可） | `(opens in a new tab)` |
| `IconButton` | **`label`** | 名前（データ可）。読み上げに使い、マウスを乗せたときとキーボードで選んだときに横に出る。タッチでは出ない | |
| | **`icon` か `brand`** | アイコン名か、`BrandIcon` のロゴ名。どちらか1つだけ | |
| | **`action` か `href`** | `Button` の `action` と同じ形か、リンク先（データ可。下）。どちらか1つだけ | |
| | `variant` | `Button` と同じ | `tertiary` |
| | `size` | `sm`、`md`、`lg` | `md` |
| | `shape` | `rounded`、`circle` | `rounded` |
| | `pressed` | `true`、`false`（データ可）。オンとオフを切り替えるボタンだけに書く | 無し |
| | `loading`、`disabled`、`@checks` | `Button` と同じ | `Button` と同じ |
| | `external`、`externalLabel` | `Link` と同じ。`href` のときだけ | `Link` と同じ |
| `Menu` | **`label`** | 開くボタンの文字（データ可）。`iconOnly` では、読み上げと、乗せたときに出る名前 | |
| | **`items`** | 項目の配列。1つに書けるものは、下の「`Menu` の項目」 | |
| | `iconOnly` | `true`、`false`。`true` では「…」だけのボタンになる | `false` |
| | `variant` | `default`、`primary`、`secondary`、`tertiary` | `default`。`iconOnly` では `tertiary` |
| | `size` | `sm`、`md`、`lg`。ボタンと項目の高さ | `md` |
| | `align` | `start`、`end`。ボタンのどちらの端にそろえるか | `start` |
| | `disabled` | `true`、`false`（データ可） | `false` |
| `TextField` と `TextArea` | **`label`** | 欄の名前（データ可） | |
| | **`value`** | `{ "@path": "…" }`（上の「入力欄の値とエラー」） | |
| | `hideLabel`、`required`、`showCount` | `true`、`false` | `false` |
| | `description`、`placeholder`、`error` | 文字（データ可） | 無し |
| | `disabled`、`readOnly` | `true`、`false`（データ可） | `false` |
| | `maxLength` | 文字数の上限 | 無し |
| | `shape` | `rounded`、`pill` | `rounded` |
| | `@checks` | 条件の配列。上の「入力欄の値とエラー」 | 無し |
| `TextField` だけ | `type` | `text`、`email`、`tel`、`url`、`search`、`password` | `text` |
| | `size` | `sm`、`md`、`lg` | `md` |
| | `before`、`after` | 欄の中に置く部品のidの配列 | 無し |
| | `clearable`、`clearLabel` | `true`・`false`、×の読み上げの名前（データ可） | `false`、`Clear` |
| `TextArea` だけ | `minRows` | 始まりの行数。チャットは1 | `3` |
| | `top`、`bottom` | 欄の中の上と下に置く部品のidの配列、または繰り返し | 無し |
| `Checkbox`・`CheckboxGroup`・`RadioGroup` | **`label`** | 項目の文、まとまりの名前（データ可） | |
| | `description`、`error` | 文字（データ可） | 無し |
| | `disabled`、`readOnly` | `true`、`false`（データ可） | `false` |
| | `required` | `true`、`false` | `false` |
| | `size` | `sm`、`md` | `md` |
| | `@checks` | 条件の配列。上の「選ぶ項目の値とエラー」 | 無し |
| `Checkbox` だけ | **`checked`** | `{ "@path": "…" }`。データは `true` か `false` | |
| `CheckboxGroup` と `RadioGroup` | **`value`** | `{ "@path": "…" }`。データは文字の配列か、文字 | |
| | **`options`** | `{ "value": "…", "label": "…" }` の配列。`description`（データ可）と `disabled`（データ可）も書ける。`label` もデータ可 | |
| | `orientation` | `vertical`、`horizontal` | `vertical` |
| | `hideLabel` | `true`、`false` | `false` |
| `CheckboxGroup` だけ | `requiredLabel` | `required` のときに名前の後ろで読み上げる文字（データ可） | `Required` |
| `Select` と `MultiSelect` | **`label`** | 欄の名前（データ可） | |
| | **`value`** | `{ "@path": "…" }`。データは、`Select` は文字、`MultiSelect` は文字の配列 | |
| | **`options`** | `{ "value": "…", "label": "…" }` の配列。`description`・`group`（見出し）・`disabled` も書ける。`value` のほかはデータ可。同じ `value` は2つ書けない | |
| | `placeholder`、`description`、`error` | 文字（データ可） | 無し |
| | `disabled`、`readOnly` | `true`、`false`（データ可） | `false` |
| | `hideLabel`、`required` | `true`、`false` | `false` |
| | `size`、`shape` | `TextField` と同じ | `md`、`rounded` |
| | `@checks` | 条件の配列。上の「選ぶ項目の値とエラー」 | 無し |
| `Select` だけ | `options` の `icon` | アイコン名。全部の項目に付けるか、どれにも付けない | 無し |
| | `options` の `value` を `""` | 「指定なし」の項目だけに使う | |
| `MultiSelect` だけ | `separator` | 欄に並べる名前の間の文字。英語の画面では `, ` | `、` |
| `DateTimeInput` | **`label`** | 欄の名前（データ可） | |
| | **`value`** | `{ "@path": "…" }`。データは `YYYY-MM-DD` の文字。`enableTime` のときは `YYYY-MM-DDTHH:mm`（秒と時差は書かない）。選ぶ前は `""` | |
| | `min`、`max` | `YYYY-MM-DD`（データ可）。この日も選べる。`enableTime` のときは、時刻まで書ける | 無し |
| | `unavailableDates` | `YYYY-MM-DD` の配列（データ可）。範囲の中で選べない日 | 無し |
| | `enableDate` | `true` だけ。書かなくてよい | `true` |
| | `enableTime` | `true`、`false`。`true` で時刻の一覧が隣に出る | `false` |
| | `timeStep` | `1`〜`720`。時刻の間隔（分）。`enableTime: true` のときだけ | `30` |
| | `locale` | `ja-JP`、`en-US`、`en-GB` | `ja-JP` |
| | `firstDayOfWeek` | `0`（日曜）〜`6` | `0` |
| | `description`、`error` | 文字（データ可） | 無し |
| | `disabled`、`readOnly` | `true`、`false`（データ可） | `false` |
| | `hideLabel`、`required` | `true`、`false` | `false` |
| | `size` | `TextField` と同じ | `md` |
| | `@checks` | 条件の配列。使うのは `required` だけ | 無し |
| `KnownDateInput` | **`label`** | 日付の名前（データ可）。「生年月日」など | |
| | **`value`** | `{ "@path": "…" }`。データは `YYYY-MM-DD` の文字。そろう前と、無い日付は `""` | |
| | `min`、`max` | 入れられる最初と最後の日。`YYYY-MM-DD`（データ可）。誕生日なら `max` に今日 | 無し |
| | `locale` | `ja-JP`、`en-US`、`en-GB`。欄の並びと、部品が出す言葉 | `ja-JP` |
| | `ownBirthday` | `true`、`false`。使う人本人の誕生日のときだけ `true`。ブラウザの自動入力が使える | `false` |
| | `description`、`error`、`disabled`、`readOnly`、`hideLabel`、`required`、`size` | `DateTimeInput` と同じ | 同じ |
| | `@checks` | 条件の配列。使うのは `required` だけ | 無し |
| `DateRangeInput` | **`label`** | 期間の名前（データ可）。「宿泊する日」など | |
| | **`start`**、**`end`** | それぞれ `{ "@path": "…" }`。データは `YYYY-MM-DD` の文字。選ぶ前は2つとも `""` | |
| | `allowUnavailableInside` | `true`、`false`。選べない日をまたぐ期間を許す | `false` |
| | `presets` | `{ "label": "…", "start": "…", "end": "…" }` の配列（どれもデータ可）。1回で選べる期間 | 無し |
| | `countLabel` | 長さの書き方。`{nights}` か `{days}` を入れる。`{nights}泊` など | 無し |
| | `min`、`max`、`unavailableDates`、`locale`、`firstDayOfWeek`、`description`、`error`、`disabled`、`readOnly`、`hideLabel`、`required`、`size` | `DateTimeInput` と同じ | 同じ |
| | `@checks` | 条件の配列。使うのは、`start` の場所の `required` だけ | 無し |
| `AppointmentInput` | **`label`** | 予約の名前（データ可）。「来店の日時」など | |
| | **`value`** | `{ "@path": "…" }`。データは `YYYY-MM-DDTHH:mm` の文字。選ぶ前は `""` | |
| | **`freeTimes`** | `YYYY-MM-DDTHH:mm` の配列（データ可）。選べる時間の全部 | |
| | `takenTimes` | 同じ形の配列（データ可）。取り消し線を付けて見せる、選べない時間 | 無し |
| | `inline` | `true`、`false`。欄から開かず、ページにそのまま置く | `false` |
| | `min`、`max`、`locale`、`firstDayOfWeek`、`description`、`error`、`disabled`、`readOnly`、`hideLabel`、`required`、`size` | `DateTimeInput` の日付だけのときと同じ | 同じ |
| | `@checks` | 条件の配列。使うのは `required` だけ | 無し |
| `SegmentedControl` | **`label`** | 何を選ぶか（データ可）。画面には出ず、読み上げで伝わる | |
| | **`value`** | `{ "@path": "…" }`。データは文字。初めから入れておく | |
| | **`options`** | `{ "value": "…", "label": "…" }` を2〜4個。`icon`（全部に付けるか、どれにも付けない）と `disabled`（データ可）も書ける。`label` もデータ可。同じ `value` は2つ書けない | |
| | `iconOnly` | `true`、`false`。`true` のときは全部の項目に `icon` が要る | `false` |
| | `size`、`shape` | `TextField` と同じ | `md`、`rounded` |
| | `fullWidth` | `true`、`false` | `false` |
| | `disabled` | `true`、`false`（データ可） | `false` |
| `Switch` | **`label`** | 設定の名前（データ可）。オンとオフで変えない | |
| | **`checked`** | `{ "@path": "…" }`。データは `true` か `false`。初めから入れておく | |
| | `description` | 文字（データ可） | 無し |
| | `size` | `sm`、`md` | `md` |
| | `disabled`、`readOnly` | `true`、`false`（データ可） | `false` |
| `Tabs` | **`label`** | 何の見出しか（データ可）。画面には出ず、読み上げで伝わる | |
| | **`items`** | 見出しと中身の配列。2〜6個くらい。1つに書けるものは、下の「`Tabs` の項目」 | |
| | `value` | `{ "@path": "…" }`。データは、選んだ項目の `value` | 先頭の、選べる項目 |
| | `size` | `sm`、`md`、`lg` | `md` |
| | `fullWidth` | `true`、`false` | `false` |
| `Accordion` | **`items`** | 項目の配列。1つでもよい。1つに書けるものは、下の「`Accordion` の項目」 | |
| | `value` | `{ "@path": "…" }`。データは、開いている項目の `value` の配列 | 全部閉じている |
| | `multiple` | `true`、`false`。`false` は、1つ開くとほかが閉じる | `true` |
| | `headingLevel` | `h2`〜`h6` | `h3` |
| `Table` | **`label`** | 何の一覧か（データ可）。画面には出ない | |
| | **`columns`** | 列の配列。2つ以上。先頭が行の題名。下の「`Table` の列」 | |
| | **`rows`** | 行の配列。空でもよい。下の「`Table` の行」 | |
| | `total` | 合計の行。`cells` と同じ書き方 | 無し |
| | `sortKey`・`sortDirection` | `{ "@path": "…" }`。並べている列の `key` と、`ascending` か `descending` | 無し |
| | `sortAction` | 並べ方が変わったときの動作。`sortable` の列があるときは、この3つが全部要る | 無し |
| | `selected` | `{ "@path": "…" }`。データは、選んだ行の `value` の配列。書くと行を選べる | 無し |
| | `selectionActions` | 選んだときに見出しの場所に出す部品のidの配列。`sm` の `Button` を1〜2個 | 無し |
| | `selectionMenu` | 選んだ行への、ほかの操作。`Menu` の項目と同じ | 無し |
| | `narrow` | `scroll`（横に動かす）、`stack`（1件ずつ並べる）。部品の幅が480pxより狭いとき | `scroll` |
| | `maxHeight` | 高さの上限（px）。見出しは上に残る | 無し |
| | `empty` | 行が無いときの `title` と `description`（データ可） | 無し |
| | `emptyAction` | `empty` の下に出す部品のid。`sm` の `Button` を1つ | 無し |
| | `loading` | `true`、`false`（データ可） | `false` |
| | `labels` | 表が出す言葉。下の「`Table` の言葉」 | 英語 |
| `Banner` | `status` | `info`、`success`、`warning`、`error`、`neutral` | `info` |
| | **`statusLabel`** | 種類の名前（データ可）。「お知らせ」「エラー」など。画面には出ず、文の前に読み上げる | |
| | `title` | 題名（データ可） | 無し |
| | `headingLevel` | `h2`〜`h6`。`title` が要る | 無し（見出しにしない） |
| | **`text`** | 文（データ可）。データに値が無い間は、箱ごと出ない | |
| | `actions` | `{ "label": "…", "action": … }` の配列。1〜2個。`label` はデータ可 | 無し |
| | `closeAction` | 閉じ終わってからアプリに知らせる操作。書くと×が出る | 無し |
| | `closeLabel` | ×の名前（データ可）。`closeAction` と必ず両方 | |
| | `announce` | `true`、`false`。あとから出す知らせで `true` | `false` |
| `Card` | **`title`** | 題名（データ可） | |
| | **`media`** | `{ "src": "…", "alt": "…" }`。どちらもデータ可。`src` に書ける場所は `Avatar` と同じ。飾りの画像は `alt` を `""` にする | |
| | `href` | リンク先（データ可） | 無し（押しても何も起きない） |
| | `headingLevel` | `h2`〜`h6` | `h3` |
| | `variant` | `plain`、`outlined`、`elevated`、`cover` | `plain` |
| | `children`、`footer` | idの配列。題名の下の中身と、下の段 | 無し |
| | `top` | idの配列。画像の上の段。`cover` だけ | 無し |
| | `orientation` | `auto`、`vertical`、`horizontal` | `auto` |
| | `ratio` | `4/3`、`16/9`、`1/1`。`cover` には書けない | `4/3` |

- **Text Style**: `display-`（`sm` `md` `lg` `xl` `xxl`）、`heading-`（`xs` `sm` `md` `lg` `xl` `xxl` `xxxl`）、`body-`（`sm` `md` `lg` `xl`）、`label-` と `label-mono-`（`xs` `sm` `md` `lg`）
- **`gap` の段**: `0` `050` `100` `150` `200` `300` `400` `500` `600` `800` `1000` `1200` `1600` `2000` `2400` `3200` `4000` `4800` `6400`（`100` が4px）。数字ではなく文字列で書く
- **アイコン名**: `packages/ui/icons.json` の `lucide` にある名前
- **`href` に書けるもの**: `https://`・`http://`・`mailto:` と、サイト内の `/` `#` `?` で始まる場所。ほかの値はエラーにならず、リンクの無いTagや文字、アイコンとして描く
- **`IconButton` の組み合わせ**: `href` と一緒に `pressed`・`loading`・`disabled`・`@checks` は書けない。`pressed` は押しても自動では変わらない。`action` を受けた側が `updateDataModel` で値を変える
- **`Menu` の項目**: `label`（データ可）と、`action` か `href` のどちらか1つが要る。ほかに `description`（2行目、データ可）、`icon`（全部に付けるか、どれにも付けない）、`group`（見出し、データ可。同じ見出しが続く項目は1つにまとまる）、`divider`（`true` で上に線。最初の項目には書けない）、`danger`（`true` で赤い文字）、`disabled`（データ可）を書ける。`danger` と `disabled` は `action` のときだけ。`href` に書けない値はエラーにならず、押せない項目になる
- **`DateTimeInput` の名前**: コードの部品は、日付だけなら `DatePicker`、`enableTime: true` なら `DateTimePicker`。A2UIでは、基本のカタログにある名前と、同じ意味のプロパティの名前（`value`・`enableDate`・`enableTime`・`min`・`max`・`label`）に合わせた。AIがはじめから知っている書き方で動くようにするため
- **`DateTimeInput` の選べない日**: 基本のカタログには無いので、`unavailableDates` を足した。日付を1つずつ並べる。「毎週月曜」のような決まりは書けないので、アプリが `min` から `max` までの日付に直して渡す。なぜ選べないかは `description` に書く
- **`DateTimeInput` のエラー**: 無い日付、範囲の外、選べない日、時刻の入れ忘れは、部品が自分で伝える。`error` と `@checks` より先に出る
- **`DateTimeInput`・`DateRangeInput`・`AppointmentInput` の、はじめから選べないデータ**: 範囲の外、選べない日、空いていない時間のデータには、欄を離れたあとに、部品がエラーを出す。データは消さない。`Button` の `action` は止まらず、そのまま送られるので、アプリも受け取った日時を確認する
- **`DateTimeInput` の時刻**: 日付と時刻がそろうまで、データは `""` のまま。片方だけが入ることは無い。値は時差を持たないので、どこの時刻かを `description` に書く（「日本時間で公開します。」）
- **`KnownDateInput` の名前と使い分け**: 基本のカタログに当たる部品は無いので、独自の部品。コードの部品は `DateField`。`DateTimeInput` の書き方の1つにしなかったのは、選べない日・時刻・週の始まりが無く、自動入力があって、渡せるものが違うため。探さなくてよい日付（誕生日など）は `KnownDateInput`、曜日や空きを見て選ぶ日付は `DateTimeInput`
- **`KnownDateInput` のエラー**: 空の欄、無い日付、範囲の外は、部品が自分で伝える。`error` と `@checks` より先に出る。そのときデータは `""` になる
- **`KnownDateInput` の `ownBirthday`**: 子どもや同行者の誕生日に書くと、ブラウザが本人の誕生日を入れてしまう。本人のときだけ書く
- **`AppointmentInput` の時間**: 基本のカタログに予約の部品は無いので、独自の部品。コードの部品は `AppointmentPicker`。空いている時間（`freeTimes`）と埋まった時間（`takenTimes`）を、日をまたいで1つの配列に並べる。どちらにも時間の無い日は、選べない日になる。画面を開いている間に空きが変わったら、アプリがデータを書き換える。`freeTimes` のデータがまだ無い間は、はじめから入っている日時を、空いていないとは扱わない。`[]` は「空きが1つも無い」という答えになるので、調べている間は書かない。予約を変更する画面では、今の予約の時間も `freeTimes` に入れる
- **`AppointmentInput` と `DateTimeInput` の使い分け**: 選べる時間が先に決まっていれば `AppointmentInput`、時刻を自由に決めるなら `DateTimeInput` に `enableTime: true`
- **`AppointmentInput` の `inline`**: 予約がその画面の一番の用事のときに書く。「決定」は出ず、時間を押すとすぐデータに入る。`size`・`readOnly` とは一緒に書けない
- **`DateRangeInput` の名前と値**: 基本のカタログに期間の部品は無いので、独自の部品。コードの部品は `DateRangePicker`。A2UIでは、`action` で1つずつ送れるように、`start` と `end` を別々のデータの場所に書く。部品は、2つをいっしょに書き込む。片方だけが入ることは無い
- **`DateRangeInput` のエラー**: 終わりが無い、終わりが始まりより前、選べない日を含むことは、部品が自分で伝える。そのときデータは2つとも `""` になる
- **`DateRangeInput` の `countLabel`**: 文字の置き換えだけなので、英語の「1 night」と「2 nights」は書き分けられない。英語の画面では、長さが要るときに `Nights: {nights}` のように書く
- **`Tabs` の項目**: `value`（項目ごとに違う文字）、`label`（データ可）、`content`（下に出す部品のid。2つ以上並べるなら `Stack`）が要る。ほかに `icon`（全部に付けるか、どれにも付けない）、`count` と `countLabel`（数と読み方。必ず両方。`countLabel` の `{count}` は数に置き換わる）、`disabled` を書ける。どれもデータ可（`icon` は除く）
- **`Tabs` の `value` はたいてい要らない。**書かなければ、先頭が初めに開く。別の見出しを初めに開くときと、どれが開いているかをアプリが知りたいときだけ、データの場所を書く。その場所に値が無い間は、先頭が開く
- **`Accordion` の項目**: `value`（項目ごとに違う文字）、`title`（データ可）、`content`（下に出す部品のid。2つ以上並べるなら `Stack`）が要る。ほかに `description`（2行目）、`detail`（右側の短い文字）、`icon`（全部に付けるか、どれにも付けない）、`disabled` を書ける。`icon` のほかはデータ可
- **`Accordion` の `value` はたいてい要らない。**書かなければ、全部閉じた形で始まる。はじめから開いておく項目があるときと、どれが開いているかをアプリが知りたいときだけ、データの場所を書く
- **`Banner` の閉じ方**: ×を押すと、箱は自分で消え、そのあとに `closeAction` が届く。アプリが何もしなくても、画面に箱は残らない。`text`・`title`・`status` のどれかが変わると、別の知らせとしてもう一度出る。同じ文をもう一度出すときは、部品を一度外す。閉じたことは覚えないので、次に開いたときも出さないなら、アプリが覚えて部品を送らない
- **`Banner` のボタン**: 押しても箱は消えない。用が済んだら、アプリが部品を外すか、`text` のデータを消す
- **`Avatar` の組み合わせ**: `status` と `badgeIcon` は、どちらか1つ。`count` には `countLabel` が要る。`badgeIcon` と `count` は、`xs` と `sm` では出ない。`src` に書けない値はエラーにならず、頭文字を出す
- **`Card` の画像**: `src` に書けない値はエラーにならず、画像の場所を灰色のまま残す。`cover` には、白に近い画像を使わない（[card.md](components/card.md#背景に使う画像)）
- **`Card` の中の `Text` の色**: 置いた場所の色になる。`children` は少し薄く、`footer` はもっと薄い。`cover` では白。カードの外の `Text` は、いつも本文の色
- **`Accordion` の中の `Text` の色**: 少し薄い本文の色になる
- **`Table` の中の `Text` の色**: マスの色になる
- **`Table` の列**: `key`（列ごとに違う文字）と `header`（データ可）が要る。ほかに `align`（`start`、`end`。数は `end`）、`text`（`wrap`、`nowrap`、`truncate`）、`width`（px）、`sortable` を書ける
- **`Table` の行**: `value`（行ごとに違う文字）と `cells` が要る。`cells` は、列と同じ順・同じ数で並べる。1つに書けるのは `text`（データ可）と `status`（`Badge` と同じ5つ。書くと、文字が `Badge` になる）で、値が無ければ `{}` と書くと「–」が出る。先頭は行の題名なので `text` が要り、`status` は書けない。ほかに `href`（データ可）か `action` のどちらかと、`menu`（`Menu` の項目と同じ）を書ける
- **`Table` の並べ替え**: 部品は行を並べ替えない。見出しを押すと、列の `key` と向きをデータに書いてから `sortAction` を届ける。アプリは、並べ替えた行で部品を送り直す
- **`Table` の選択**: `selected` を書くと、行に四角が出る。操作が終わったら、アプリがそのデータを `[]` にすると選択が消える
- **`Table` の言葉**: `labels` の既定は英語。日本語の画面では、使うものを全部書く。`selectAll`、`select`、`selected`、`selection`、`actions`、`rowActions`、`selectedActions`、`sort`、`order`、`ascending`、`descending`、`sorted`、`loading` がある。`{name}` などの印は、部品が埋める
- **id**: 文字・数字・`_` だけを使い、数字で始めない（`send_button` は可、`send-button` は不可）

### データから繰り返す

`children` に配列の場所と部品のidを書くと、項目の数だけ繰り返す。繰り返しの中では、`/` で始めない `@path` がその項目の値を指す。

```json
{ "id": "list", "component": "Stack", "children": { "path": "/works", "componentId": "work" } },
{ "id": "work", "component": "Text", "text": { "@path": "name" } }
```

### まだできないこと

- **文の途中のリンク**: `Text` の中に `Link` は入れられない。`Link` は、`Stack` に並べる1つの部品として使う。`Icon` と `BrandIcon` は表示だけなので、押せるアイコンは `IconButton` を使う
- **選ぶ項目**: `CheckboxGroup` の「すべて選ぶ」と、`Checkbox` の文字の中のリンクも書けない。規約へのリンクは、`Link` を隣に置く
- **送信のときにまとめて調べる**: Buttonを押しても、触っていない欄の `@checks` は出ない。アプリが `error` に書く
- **時刻だけの欄と、時刻つきの期間**: `DateTimeInput` の `enableDate` に `false` は書けない。時刻だけなら、選べる時刻を並べた `Select` を使う。`DateRangeInput` は日付だけ
- **空きを確認している間の表示**: `AppointmentInput` は、空きを取りに行く合図を出さない。アプリが `freeTimes` を全部そろえてから部品を送る
- **文字の入ったボタンのオンとオフ**: `Button` の `pressed` は書けない。設定のオンとオフには `Switch`、道具の並びの切り替えには `IconButton` を使う
- **フォーカスできる無効**: `Button` の `focusableWhenDisabled` は書けない。押せない理由は、`Text` でボタンの隣に置く。読み上げでは、ボタンと理由の文はつながらない
- **データの数だけの人**: `AvatarGroup` の `people` は、データの配列から繰り返せない。人数の分だけ書く。1人ずつの名前と画像はデータから出せる
- **Tooltip**: 登録していない。`IconButton` の名前は自動で出るので、書かなくてよい。Tooltipはタッチでは出ず、読めないと困ることを書かれるおそれもあるため、ほかの補足は `Text` で隣に置く
- **`Menu` のチェックと2段目**: チェックの付く項目、横に開く2段目、キー操作の表示は書けない。オンとオフは `Switch`、1つ選ぶなら `Select` か `SegmentedControl` を使う。キー操作は、アプリの側でキーを受け取らないと動かないため
- **`Tabs` の残す設定とEnterでの切り替え**: `keepMounted` と `activation` は書けない。入力した値はデータに残り、中身は切り替える前に届いているため
- **データの数だけの `Accordion` の項目**: `items` は、データの配列から繰り返せない。項目の数だけ書く。題名と右側の文字はデータから出せる
- **`Table` のマスの中の部品**: 文字と `Badge` のほかは入れられない。A2UIのレンダラーは、`rows` の中の `cells` まで部品のidを探さないため
- **データの数だけの `Table` の行**: `rows` は、データの配列から繰り返せない。行の数だけ書く。マスの文字はデータから出せる
- **`Banner` の中身とアイコン**: 文の中のリンク、小さいButtonのほかの部品、別のアイコンは入れられない。閉じたあとのフォーカスの行き先も書けない（ページの先頭に戻る）。続きを読む先は、下に `Link` で置く
- **DialogとDrawer**: 登録していない。ボタンの `action` はアプリに知らせるだけで、「窓を閉じてから知らせる」を書けない。開いているかをデータで持たせると、アプリが閉じ忘れたときに、後ろのページを使えないまま残る。A2UIのレンダラーは部品を別の要素で包むので、ボタンの並びと `DialogClose` もそのままでは効かない。取り消せない操作の確認は、A2UIで描かずアプリの側で出す。使う画面が決まったら、閉じ方の決まりと一緒に見直す
- **Toast**: 登録していない。画面に置く部品ではなく、操作が終わったことを伝えるものなので、アプリが `action` を受け取って `toast()` を呼ぶ。画面に残す知らせは `Banner` で書く（[toast.md](components/toast.md)）
- **値を調べる以外の関数**（`formatString` など）: 登録していないのでエラーになる
- **外から届くメッセージの描画**: zod 3系に脆弱性があるので、エージェントなどにつなぐ前に必ず見直す（[ADR 0005](adr/0005-a2ui-catalog.md) §4）

## 5. 部品を足す手順

`packages/ui` に共通部品を作ったら、カタログへの登録までを1つの作業にする。どの部品をどんな形で入れるかは [ADR 0005](adr/0005-a2ui-catalog.md) §3、プロパティの決まりは §2にある。

1. `packages/a2ui/src/schemas.ts` に、名前とプロパティの定義を足す。名前と値は `packages/ui` のpropsに合わせ、見た目の値は `z.enum`、データで変わる値だけを `Dynamic*` にして、`.strict()` を付ける。プロパティの全部に、`describe` で説明を英語で書く。日本語は、画面に出す文字の例だけを「」で囲んで書く。zodの `.describe()` をそのまま使うと、A2UIの共通の型への参照が消える
2. `packages/a2ui/src/usage.ts` に、1行の要約（`summary`）、いつ使う（`use`）、いつ使わない（`avoid`）を英語で書く。中身は `docs/components/` の文書に合わせる。説明が無いと、型検査か `catalog.test.ts` が失敗する
3. `packages/a2ui/src/catalog.tsx` に、定義と `packages/ui` の部品をつなぐ実装を書き、`aristocraftCatalog` の配列に足す。操作できる部品では、実際のボタンやリンクに `accessibilityRef` を渡す。`@checks` を持つ入力欄には渡さない。渡すと、レンダラーが条件を満たさない間ずっと `aria-invalid` を付け、触る前の空の欄まで「無効」と読まれる
4. `packages/a2ui/src/catalog.test.ts` の部品名の一覧に足す
5. `packages/a2ui/src/catalog.stories.tsx` の `AllComponents` に足し、動きがあればstoryも書く。`A2uiSurface` の中身は少し遅れて出るので、`play` の最初の確認は `findBy` で待つ
6. この文書の§4の、要約とプロパティの2つの表に足す。要約の表には、日本語の訳も書く。画面の見本を足したときは、見本の表にも足す
7. ルートで `npm test` を実行する。storyの描画・`play`・a11yの検査もここで走る

部品やプロパティを消すとき、意味を変えるときは、`CATALOG_ID` の番号を1つ上げる（今は `/v2/`。2026-12-25に、`Icon`・`BrandIcon`・`Spinner` の `size` の名前を付け直したため）。`packages/a2ui/src/examples/` のJSONも合わせる。説明の文だけを直すときは、番号を上げない。
