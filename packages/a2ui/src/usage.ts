import { spec } from '@a2ui/web_core';
import type { z } from 'zod';

/*
 * What the catalog tells an agent about choosing a component. The published JSON carries it as `description` and
 * `instructions`; nothing here changes what is rendered. The source of the content is docs/components/*.md.
 */
interface Usage {
  /** One line. Also listed in `instructions` and in docs/a2ui.md §4 (catalog.test.ts compares them). */
  summary: string;
  use: string;
  avoid: string;
}

const USAGE = {
  Button: {
    summary: '送信や保存などの操作を始める、文字の入ったボタン。',
    use: '押すと何かが起きる操作。名前を文字で見せられる場所。',
    avoid:
      'ほかのページやサイトへ移るだけならLink。文字を置く場所が無ければIconButton。このカタログのButtonはオンとオフの状態を持たないので、切り替えはIconButtonのpressed。',
  },
  Icon: {
    summary: '表示だけのアイコン。押せない。',
    use: '文字に添える飾り、または、labelを付けて意味を伝える印。',
    avoid: '押せるアイコンはIconButton。サービスのロゴはBrandIcon。読み込み中はSpinner。',
  },
  BrandIcon: {
    summary: '表示だけの、サービスのロゴ。押せない。',
    use: 'GitHubやSpotifyなど、サービスの名前をロゴで示すとき。',
    avoid: 'ロゴを押してサービスのページへ移るなら、IconButtonのbrandとhref。',
  },
  Spinner: {
    summary: '読み込み中や処理中を示す、回る印。',
    use: '画面の一部を読み込んでいる間。',
    avoid: '押したボタンの処理中は、ButtonやIconButtonのloading。終わった、失敗したなどの結果はBadge。',
  },
  Tag: {
    summary: '作品の分野や記事のカテゴリなど、分類を示す札。',
    use: '分類の名前を短く見せるとき。hrefで分類のページへのリンクに、removeActionで外せる札になる。',
    avoid: '公開中や失敗などの状態はBadge。選んで絞り込む機能は無い。',
  },
  Badge: {
    summary: '公開中や失敗などの状態を、文字で示す印。押せない。',
    use: '項目が今どの状態かを示すとき。',
    avoid: '分類はTag。件数はBadgeCount。押せるものはButtonかLink。',
  },
  BadgeCount: {
    summary: '未読数などの件数を示す、小さな数字。押せない。',
    use: '確認してほしいものの件数を示すとき。',
    avoid: '0件のときは部品を置かない。状態はBadge。',
  },
  Link: {
    summary: '別のページや外のサイトへ移る、文字のリンク。',
    use: '押すと場所が移るとき。',
    avoid: '送信や開閉などの操作はButton。移れないときは、リンクにせずText。無効の状態は無い。',
  },
  IconButton: {
    summary: 'アイコンだけのボタン。hrefを書くとリンクになる。',
    use: 'メニューの開閉、閉じる、再生、SNSへのリンクなど、アイコンだけで分かるもの。',
    avoid: '文字を入れられる場所ではButton。表示だけならIconかBrandIcon。',
  },
  Text: {
    summary: '見出しや本文などの文字。',
    use: '見出し、本文、日付や注記などの短い文字。',
    avoid: '押して移る文字はLink、操作はButton、状態はBadge。',
  },
  Stack: {
    summary: '部品を縦か横に、決まった間隔で並べる入れ物。',
    use: '2つ以上の部品を並べるとき。データの項目の数だけ、同じ部品を繰り返すとき。',
    avoid: '面・枠・余白を付ける目的では使えない。並べる部品が1つだけなら不要。',
  },
} satisfies Record<string, Usage>;

/**
 * A component of the catalog. Its description is the summary, then when to use it and when not to.
 * `toJson` of @a2ui/web_core 0.17.0 leaves out the description of a plain Zod schema. It writes the one of a schema
 * annotated with mixins, so the list is there on purpose, though empty. The annotation does not change validation.
 */
export function component<N extends keyof typeof USAGE, T extends z.ZodTypeAny>(name: N, schema: T) {
  const { summary, use, avoid } = USAGE[name];
  return { name, schema: spec(schema.describe(`${summary}\n使う: ${use}\n使わない: ${avoid}`) as T, { mixins: [] }) };
}

/**
 * Adds a description to a property. A2UI's common types carry a `REF:<ref>|<text>` description, from which it
 * recognizes the type and writes `$ref`; a plain `.describe()` would erase it, so only the text is replaced.
 */
export function describe<T extends z.ZodTypeAny>(schema: T, text: string): T {
  const ref = /^REF:[^|]*/.exec(schema.description ?? '')?.[0];
  return schema.describe(ref ? `${ref}|${text}` : text);
}

/** The rule of docs/components/README.md §2.2, in the words decided on 2026-12-25. */
export const SUBMIT_RULE =
  'フォームの送信のButtonとIconButtonには@checksを付けず、入力欄の側に付ける。送信は無効にせず、押したあとに足りない所を文字で伝える。';

/** The `instructions` of the catalog: every component in one line, and the rules that span components. */
export const INSTRUCTIONS = `## 部品

${Object.entries(USAGE).map(([name, { summary }]) => `- ${name}: ${summary}`).join('\n')}

## 選び方

- 操作はButton、場所の移動はLink。どちらも、アイコンだけにするならIconButton。
- 分類はTag、状態はBadge、件数はBadgeCount。
- primaryのButtonは、1つの画面に1つだけ。
- ${SUBMIT_RULE}

## 組み立て方

- idがrootの部品から描く。部品は入れ子にせず、Stackのchildrenにidを並べてつなぐ。
- 見出しは、TextのheadingLevelで段を、variantで見た目を決める。
`;
