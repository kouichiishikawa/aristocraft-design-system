import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { brands, type BrandName } from '@aristocraft/ui';
import { z } from 'zod';
import { STACK_DIRECTIONS, STACK_GAPS } from './components/Stack';
import { HEADING_LEVELS, TEXT_VARIANTS } from './components/Text';
import { icons, type IconName } from './icons';
import { component, describe, SUBMIT_RULE } from './usage';

/*
 * Rules (docs/adr/0005-a2ui-catalog.md §2): names and values follow the props of @aristocraft/ui, looks are fixed
 * with z.enum, only values that change with data are Dynamic*, and every schema is strict.
 * Every component and property has a description of its own (catalog.test.ts), written with `component` and `describe`.
 */
const keysOf = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as [K, ...K[]];

const { Action, ChildList, DynamicBoolean, DynamicNumber, DynamicString } = CommonSchemas;

// Properties that mean the same in more than one component.
const icon = z.enum(keysOf<IconName>(icons)).describe('アイコンの名前。');
const brand = z.enum(keysOf<BrandName>(brands)).describe('サービスの名前。');
const iconBefore = describe(icon, '文字の前に置く飾りのアイコン。読み上げない。文字だけで伝わるなら省く。');
const glyphSize = z
  .enum(['xs', 'sm', 'md', 'lg', 'xl', 'xxl'])
  .describe('大きさ。12、16、20、24、32、48px。省くとlg。');
const labelSize = z.enum(['sm', 'md']).describe('大きさ。省くとmd。smは、表のような密な場面に使う。');
const buttonVariant = z.enum(['default', 'primary', 'secondary', 'tertiary', 'danger']);
const buttonSize = z
  .enum(['sm', 'md', 'lg'])
  .describe('高さ。32、40、48px。省くとmd。lgはスマホで主要な操作に、smは表やツールバーのような密な場面に使う。');
const loading = describe(
  DynamicBoolean,
  '処理中かどうか。送信してから結果が出るまでtrueにして、二重の送信を防ぐ。その間は押せない。',
);
const disabled = describe(
  DynamicBoolean,
  '押せないかどうか。最初のページの「前へ」のように、押せない理由がまわりを見れば分かるときだけtrueにする。フォームの送信は無効にしない。',
);
const checks = describe(
  CommonSchemas.Checkable.shape['@checks'].unwrap(),
  `条件の一覧。1つでも満たさない間は押せない。messageは画面に出ないので、押せない理由がまわりを見れば分かるときだけ使う。${SUBMIT_RULE}`,
);
const HREF = '移る先。https://、http://、mailto:と、サイト内の/、#、?で始まる場所だけがリンクになる。';
const EXTERNAL = '外のサイトを新しいタブで開くならtrue。サイト内の移動では省く。';
const EXTERNAL_LABEL =
  'externalのときに、名前の後ろで読み上げる文字。画面には出ない。省くと英語になるので、日本語の画面では「（新しいタブで開く）」のように書く。';
const href = describe(DynamicString, HREF);
const external = z.boolean().describe(EXTERNAL);
const externalLabel = describe(DynamicString, EXTERNAL_LABEL);

export const ButtonApi = component(
  'Button',
  z
    .object({
      label: describe(DynamicString, 'ボタンの文字。「相談する」のように、押すと何が起きるかを書く。'),
      action: describe(Action, '押したときにアプリへ知らせる操作。'),
      variant: buttonVariant
        .describe(
          '目立ち方。primaryは1つの画面に1つだけの、いちばん大事な操作。secondaryは枠つき、tertiaryは面なし。dangerは削除などの破壊的な操作。省くとdefault。',
        )
        .optional(),
      size: buttonSize.optional(),
      shape: z.enum(['rounded', 'pill']).describe('角の形。省くとrounded。pillは両端が半円になる。').optional(),
      iconBefore: describe(icon, '文字の前に置く飾りのアイコン。付けるのは、前か後ろの片側だけがよい。').optional(),
      iconAfter: describe(icon, '文字の後ろに置く飾りのアイコン。付けるのは、前か後ろの片側だけがよい。').optional(),
      fullWidth: z.boolean().describe('親の幅いっぱいに広げるならtrue。ふだんは省く。').optional(),
      loading: loading.optional(),
      disabled: disabled.optional(),
      '@checks': checks.optional(),
    })
    .strict(),
);

export const IconApi = component(
  'Icon',
  z
    .object({
      icon,
      size: glyphSize.optional(),
      label: describe(
        DynamicString,
        '読み上げる名前。アイコンだけで意味を伝えるときに書く。隣の文字と同じ意味の飾りなら省く。',
      ).optional(),
    })
    .strict(),
);

export const BrandIconApi = component(
  'BrandIcon',
  z
    .object({
      brand,
      size: glyphSize.optional(),
      label: describe(DynamicString, '読み上げる名前。省くとブランド名になるので、ふだんは省く。').optional(),
    })
    .strict(),
);

export const SpinnerApi = component(
  'Spinner',
  z
    .object({
      size: glyphSize.optional(),
      label: describe(
        DynamicString,
        '読み上げる文字。画面には出ない。省くと「Loading」なので、日本語の画面では「読み込み中」のように書く。',
      ).optional(),
    })
    .strict(),
);

export const TagApi = component(
  'Tag',
  z
    .object({
      label: describe(DynamicString, '分類の名前。'),
      color: z
        .enum([
          'neutral', 'blue', 'sky', 'cyan', 'teal', 'green', 'lime',
          'amber', 'orange', 'red', 'pink', 'purple', 'violet',
        ])
        .describe('分類を見分けるための色。赤は失敗、のような意味は持たせない。省くとneutral。')
        .optional(),
      size: labelSize.optional(),
      iconBefore: iconBefore.optional(),
      href: describe(href, `分類のページなど、${HREF}`).optional(),
      removeAction: describe(
        Action,
        '×を押したときにアプリへ知らせる操作。書くと×が出る。その場で外せる分類にだけ書く。',
      ).optional(),
      removeLabel: describe(
        DynamicString,
        '×の読み上げの名前。省くと英語になるので、日本語の画面では「『音楽』を外す」のように、何を外すかを入れて書く。',
      ).optional(),
    })
    .strict(),
);

export const BadgeApi = component(
  'Badge',
  z
    .object({
      label: describe(DynamicString, '状態を表す文字。色だけでは伝わらないので、「公開中」のように必ず言葉で書く。'),
      status: z
        .enum(['neutral', 'success', 'warning', 'error', 'info'])
        .describe('状態の種類。色が変わる。labelの意味に合うものを選ぶ。省くとneutral。')
        .optional(),
      emphasis: z.enum(['subtle', 'bold']).describe('面の濃さ。省くと薄いsubtle。boldは濃い面になる。').optional(),
      size: labelSize.optional(),
      iconBefore: iconBefore.optional(),
    })
    .strict(),
);

export const BadgeCountApi = component(
  'BadgeCount',
  z
    .object({
      count: describe(DynamicNumber, '件数。実際の数をそのまま書く。99を超えると「99+」と表示する。'),
      label: describe(DynamicString, '「未読のメッセージ」のように、何の件数か。読み上げだけに使い、画面には出ない。'),
    })
    .strict(),
);

export const LinkApi = component(
  'Link',
  z
    .object({
      label: describe(DynamicString, 'リンクの文字。「こちら」ではなく、移る先が分かる言葉で書く。'),
      href,
      variant: z
        .enum(['default', 'subtle', 'standalone'])
        .describe(
          '置く場所で選ぶ。defaultは下線つきで、本文に使う。subtleは下線なしで、フッターや日付のまわりに使う。standaloneは矢印つきで、段落の外に1つだけ置く「詳しく見る」に使う。省くとdefault。',
        )
        .optional(),
      external: external.optional(),
      externalLabel: externalLabel.optional(),
    })
    .strict(),
);

export const IconButtonApi = component(
  'IconButton',
  z
    .object({
      label: describe(
        DynamicString,
        '読み上げる名前。画面には出ない。操作なら「閉じる」、リンクなら「GitHub」のように、することや移る先を書く。pressedを使うときは「お気に入り」のように対象の名前を書き、オンとオフで変えない。',
      ),
      icon: describe(icon, 'アイコンの名前。iconかbrandの、どちらか1つだけを書く。').optional(),
      brand: describe(brand, 'ロゴにするサービスの名前。iconかbrandの、どちらか1つだけを書く。').optional(),
      action: describe(
        Action,
        '押したときにアプリへ知らせる操作。操作ならaction、移動ならhrefの、どちらか1つだけを書く。',
      ).optional(),
      href: describe(
        href,
        `${HREF}actionかhrefの、どちらか1つだけを書く。pressed・loading・disabled・@checksとは一緒に書けない。`,
      ).optional(),
      variant: buttonVariant
        .describe('目立ち方。値の意味はButtonと同じ。省くと、面の無いtertiary。')
        .optional(),
      size: describe(
        buttonSize,
        '箱の大きさ。32、40、48px。省くとmd。並べるときは、Stackのgapをmdなら200以上、smなら400以上にして、押せる範囲を重ねない。',
      ).optional(),
      shape: z.enum(['rounded', 'circle']).describe('箱の形。省くとrounded。').optional(),
      pressed: describe(
        DynamicBoolean,
        'オンかどうか。お気に入りやミュートのように、オンとオフを切り替えるボタンにだけ書く。開くと×に替わるメニューのように、アイコンと名前が替わるボタンには書かない。押しても自動では変わらない。',
      ).optional(),
      loading: loading.optional(),
      disabled: disabled.optional(),
      '@checks': checks.optional(),
      external: describe(external, `${EXTERNAL}hrefと一緒にだけ書ける。`).optional(),
      externalLabel: describe(externalLabel, `${EXTERNAL_LABEL}hrefと一緒にだけ書ける。`).optional(),
    })
    .strict()
    // The same combinations that the props of IconButton allow. The published JSON cannot say this; the processor checks it.
    .refine((p) => (p.icon === undefined) !== (p.brand === undefined), 'Give exactly one of icon and brand')
    .refine((p) => (p.action === undefined) !== (p.href === undefined), 'Give exactly one of action and href')
    .refine(
      (p) => p.href === undefined || [p.pressed, p.loading, p.disabled, p['@checks']].every((value) => value === undefined),
      'pressed, loading, disabled and @checks do not go with href',
    )
    .refine(
      (p) => p.href !== undefined || (p.external === undefined && p.externalLabel === undefined),
      'external and externalLabel need href',
    ),
);

export const TextApi = component(
  'Text',
  z
    .object({
      text: describe(DynamicString, '表示する文字。'),
      variant: z
        .enum(TEXT_VARIANTS)
        .describe(
          '見た目だけを決める。displayは1つの画面に1つの大きな見出し、headingは見出し、bodyは本文、labelは短い文字、label-monoは数値・年・コード片。省くとbody-md。',
        )
        .optional(),
      headingLevel: z
        .enum(HEADING_LEVELS)
        .describe('見出しの段。見出しには必ず書き、画面の構成の順に合わせる。見た目は変わらない。省くと段落になる。')
        .optional(),
    })
    .strict(),
);

export const StackApi = component(
  'Stack',
  z
    .object({
      children: describe(ChildList, '並べる部品のidの配列。データから繰り返すときは、配列の場所と部品のidを書く。'),
      direction: z
        .enum(STACK_DIRECTIONS)
        .describe('並べる向き。省くと縦のcolumn。rowは横で、入りきらないと折り返す。')
        .optional(),
      gap: z
        .enum(STACK_GAPS)
        .describe('間隔。100が4px。省くと400（16px）。関係の近いものほど狭くする。')
        .optional(),
    })
    .strict(),
);
