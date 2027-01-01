import type { Meta, StoryObj } from '@storybook/react-vite';
import { A2uiSurface } from '@a2ui/react';
import type { ActionListener, ProcessableMessage, RendererErrorMessage } from '@a2ui/web_core';
import { useEffect, useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { CATALOG_ID } from './catalog';
import { createAristocraftProcessor } from './processor';

type Processor = ReturnType<typeof createAristocraftProcessor>;
type Component = { id: string; component: string; [prop: string]: unknown };

const surfaceId = 'main';
// Messages are written as JSON, the way they arrive; the processor checks them, not the compiler.
const message = (body: Record<string, unknown>) => ({ version: '1.0', ...body }) as unknown as ProcessableMessage;
const createSurface = (components?: Component[], dataModel?: Record<string, unknown>) =>
  message({ createSurface: { surfaceId, catalogId: CATALOG_ID, components, dataModel } });
const updateComponents = (components: Component[]) => message({ updateComponents: { surfaceId, components } });
const updateDataModel = (path: string, value: unknown) => message({ updateDataModel: { surfaceId, path, value } });

function Surfaces({ processor }: { processor: Processor }) {
  const [surfaces, setSurfaces] = useState(() => [...processor.getSurfaces().values()]);
  useEffect(() => {
    const created = processor.onSurfaceCreated(() => setSurfaces([...processor.getSurfaces().values()]));
    return () => created.unsubscribe();
  }, [processor]);
  return surfaces.map((surface) => <A2uiSurface key={surface.id} surface={surface} />);
}

const tableRows: Record<string, Record<string, unknown>> = {
  summer: { value: 'summer', cells: [{ text: '夏の旅の記録' }, { text: { '@path': '/state' }, status: 'success' }, { text: { '@path': '/views' } }], href: '/works/summer', menu: [{ label: '複製する', action: { event: { name: 'copy' } } }, { label: '削除する', danger: true, divider: true, action: { event: { name: 'remove' } } }] },
  cafe: { value: 'cafe', cells: [{ text: 'カフェのメニュー' }, { text: '下書き前' }, {}], action: { event: { name: 'open' } } },
};
const tableComponents = (order: string[]): Component[] => [
  {
    id: 'root', component: 'Table', label: '作品', rows: order.map((name) => tableRows[name]),
    columns: [{ key: 'title', header: '作品名', sortable: true }, { key: 'state', header: '状態', text: 'nowrap' }, { key: 'views', header: '閲覧数', align: 'end' }],
    sortKey: { '@path': '/sort/key' }, sortDirection: { '@path': '/sort/direction' },
    sortAction: { event: { name: 'sort', context: { key: { '@path': '/sort/key' }, direction: { '@path': '/sort/direction' } } } },
    selected: { '@path': '/selected' }, selectionActions: ['publish'], narrow: 'stack',
    empty: { title: '作品はまだありません', description: '最初の作品を追加しましょう。' }, emptyAction: 'add',
    labels: { selectAll: 'すべて選ぶ', select: '{name}を選ぶ', selected: '{count}件を選択中', selection: '選択', actions: '操作', rowActions: '{name}の操作', sort: '並べ替え', order: '順番', ascending: '昇順', descending: '降順', sorted: '{column}の{order}で並べました' },
  },
  { id: 'publish', component: 'Button', size: 'sm', label: '公開する', action: { event: { name: 'publish', context: { works: { '@path': '/selected' } } } } },
  { id: 'add', component: 'Button', size: 'sm', label: '作品を追加', action: { event: { name: 'add' } } },
];

interface Args {
  /** A2UI messages processed before the first render. */
  messages: ProcessableMessage[];
  onAction: ActionListener;
  onError: (error: RendererErrorMessage) => void;
}

const meta = {
  title: 'A2UI/Catalog',
  args: { messages: [], onAction: fn(), onError: fn() },
  argTypes: { messages: { control: false } },
  // The processor is made in a loader, so that play can send later messages to the one on screen.
  loaders: [
    ({ args }) => {
      const processor = createAristocraftProcessor({ onAction: args.onAction, onError: args.onError });
      processor.processMessages(args.messages);
      return { processor };
    },
  ],
  render: (_, { loaded }) => <Surfaces processor={loaded.processor as Processor} />,
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

// A2uiSurface puts its content on screen shortly after it mounts, and play can start before that. The first query
// of each play therefore waits (findBy / waitFor).
const errorCodes = (onError: Args['onError']) =>
  (onError as ReturnType<typeof fn>).mock.calls.map(([error]) => (error as RendererErrorMessage).error.code);

/** One message with all components of the catalog. */
export const AllComponents: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', gap: '600', children: ['notice', 'title', 'body', 'labels', 'people', 'email', 'message', 'help', 'reply', 'year', 'fields', 'day', 'opening', 'birthday', 'stay', 'visit', 'consent', 'view', 'sound', 'tabs', 'questions', 'works', 'line', 'actions', 'links', 'detail', 'work', 'status'] },
          { id: 'notice', component: 'Banner', statusLabel: 'お知らせ', text: '年末年始は、お返事が遅くなります。' },
          { id: 'title', component: 'Text', text: { '@path': '/title' }, variant: 'heading-xl', headingLevel: 'h2' },
          { id: 'body', component: 'Text', text: { '@path': '/body' } },
          { id: 'labels', component: 'Stack', direction: 'row', gap: '200', children: ['kind', 'state', 'unread'] },
          { id: 'kind', component: 'Tag', label: 'ブランディング', color: 'teal', iconBefore: 'tag' },
          { id: 'state', component: 'Badge', label: '公開中', status: 'success', iconBefore: 'circle-check' },
          { id: 'unread', component: 'BadgeCount', count: 120, label: '未読のメッセージ' },
          { id: 'people', component: 'Stack', direction: 'row', gap: '300', children: ['owner', 'members'] },
          { id: 'owner', component: 'Avatar', name: { '@path': '/owner' }, status: 'online', statusLabel: 'オンライン' },
          { id: 'members', component: 'AvatarGroup', label: '参加者', max: 2, moreLabel: 'ほか{count}人', people: [{ name: '林 春' }, { name: 'Mina Sato', color: 'pink' }, { name: '森 夏' }] },
          { id: 'email', component: 'TextField', label: 'メールアドレス', type: 'email', value: { '@path': '/email' }, required: true },
          { id: 'message', component: 'TextArea', label: 'ご相談の内容', value: { '@path': '/message' } },
          {
            id: 'help', component: 'CheckboxGroup', label: 'お手伝いできること', value: { '@path': '/help' }, orientation: 'horizontal',
            options: [{ value: 'logo', label: 'ロゴ' }, { value: 'site', label: 'サイト' }],
          },
          {
            id: 'reply', component: 'RadioGroup', label: '連絡の方法', value: { '@path': '/reply' },
            options: [{ value: 'mail', label: 'メール' }, { value: 'phone', label: '電話' }],
          },
          { id: 'year', component: 'Select', label: '作品の年', value: { '@path': '/year' }, placeholder: '選んでください', options: [{ value: '2026', label: '2026年' }, { value: '2025', label: '2025年' }] },
          { id: 'fields', component: 'MultiSelect', label: '作品の分野', value: { '@path': '/fields' }, options: [{ value: 'web', label: 'Web' }, { value: 'music', label: '音楽' }] },
          { id: 'day', component: 'DateTimeInput', label: '公開日', value: { '@path': '/day' } },
          { id: 'opening', component: 'DateTimeInput', label: '公開する日時', value: { '@path': '/opening' }, enableTime: true },
          { id: 'birthday', component: 'KnownDateInput', label: '生年月日', value: { '@path': '/birthday' } },
          { id: 'stay', component: 'DateRangeInput', label: '宿泊する日', start: { '@path': '/from' }, end: { '@path': '/to' }, countLabel: '{nights}泊' },
          { id: 'visit', component: 'AppointmentInput', label: '来店の日時', value: { '@path': '/visit' }, freeTimes: ['2027-01-15T13:00'] },
          { id: 'consent', component: 'Checkbox', label: 'お知らせを受け取る', checked: { '@path': '/consent' } },
          { id: 'view', component: 'SegmentedControl', label: '見せ方', value: { '@path': '/view' }, options: [{ value: 'grid', label: '格子', icon: 'layout-grid' }, { value: 'list', label: '一覧', icon: 'list' }] },
          { id: 'sound', component: 'Switch', label: '音を出す', checked: { '@path': '/sound' } },
          { id: 'questions', component: 'Accordion', items: [{ value: 'delete', title: '作品はいつでも削除できますか？', content: 'answer' }] },
          { id: 'answer', component: 'Text', text: '作品の設定から、いつでも削除できます。' },
          { id: 'works', component: 'Table', label: '作品', columns: [{ key: 'title', header: '作品名' }, { key: 'views', header: '閲覧数', align: 'end' }], rows: [{ value: 'summer', cells: [{ text: '夏の旅の記録' }, { text: '12,480' }], href: '#summer' }] },
          { id: 'tabs', component: 'Tabs', label: '見本の事例A', items: [{ value: 'overview', label: '概要', content: 'overview' }, { value: 'files', label: 'ファイル', content: 'files', count: 3, countLabel: '{count}件' }] },
          { id: 'overview', component: 'Text', text: '公開した日と、使った道具をまとめています。' },
          { id: 'files', component: 'Text', text: '書き出した画像が3枚あります。' },
          { id: 'actions', component: 'Stack', direction: 'row', gap: '200', children: ['contact', 'more', 'split', 'menu', 'close'] },
          { id: 'menu', component: 'Menu', label: '作品の操作', iconOnly: true, items: [{ label: '複製する', action: { event: { name: 'copy' } } }, { label: '作品を見る', href: '/works/a' }] },
          { id: 'line', component: 'Divider' },
          { id: 'split', component: 'Divider', orientation: 'vertical' },
          {
            id: 'contact', component: 'Button', label: '相談する', variant: 'primary', iconAfter: 'arrow-right',
            action: { event: { name: 'contact' } },
          },
          { id: 'more', component: 'Button', label: '制作事例を見る', action: { event: { name: 'works' } } },
          { id: 'close', component: 'IconButton', label: '閉じる', icon: 'x', action: { event: { name: 'close' } } },
          { id: 'links', component: 'Stack', direction: 'row', gap: '300', children: ['mail', 'github'] },
          { id: 'mail', component: 'Icon', icon: 'mail', label: 'メール' },
          { id: 'github', component: 'BrandIcon', brand: 'github' },
          { id: 'detail', component: 'Link', label: '制作の過程を読む', href: '/works/a', variant: 'standalone' },
          { id: 'work', component: 'Card', title: '見本の事例A', href: '/works/a', media: { src: '', alt: '' }, orientation: 'horizontal' },
          { id: 'status', component: 'Spinner', size: 'sm', label: '読み込み中' },
        ],
        { title: 'デザインシステムの相談', body: '要件の整理から、部品とトークンの設計まで手伝います。', owner: '青木 陽', email: 'hanako@example.com', help: ['site'], fields: ['music', 'web'], view: 'list', sound: true },
      ),
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const heading = await canvas.findByRole('heading', { level: 2, name: 'デザインシステムの相談' });
    await expect(getComputedStyle(heading).fontSize).toBe('28px'); // font.heading.xl
    const body = canvas.getByText(/要件の整理から/);
    await expect(body.tagName).toBe('P');
    await expect(getComputedStyle(body).fontSize).toBe('16px'); // font.body.md, the default
    await expect(canvas.getByRole('button', { name: '相談する' })).toHaveAttribute('data-variant', 'primary');
    await expect(canvas.getByRole('button', { name: '相談する' }).querySelector('svg')).toBeVisible();
    await expect(canvas.getByText('ブランディング').closest('[data-color]')).toHaveAttribute('data-color', 'teal');
    await expect(canvas.getByText('公開中')).toHaveAttribute('data-status', 'success');
    await expect(canvas.getByText('99+')).toBeVisible();
    await expect(canvas.getByText('未読のメッセージ 120')).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: '青木 陽, オンライン' })).toHaveTextContent('青');
    await expect(within(canvas.getByRole('list', { name: '参加者' })).getByRole('img', { name: 'ほか1人' })).toHaveTextContent('+1');
    await expect(canvas.getByRole('textbox', { name: 'メールアドレス' })).toHaveValue('hanako@example.com');
    await expect(canvas.getByRole('textbox', { name: 'メールアドレス' })).toBeRequired();
    await expect(canvas.getByRole('textbox', { name: 'ご相談の内容' })).toHaveValue(''); // no value in the data yet
    await expect(canvas.getByRole('group', { name: 'お手伝いできること' })).toBeVisible();
    await expect(canvas.getByRole('switch', { name: '音を出す' })).toBeChecked();
    await expect(canvas.getByRole('checkbox', { name: 'サイト' })).toBeChecked();
    for (const radio of within(canvas.getByRole('radiogroup', { name: '連絡の方法' })).getAllByRole('radio')) await expect(radio).not.toBeChecked(); // no value in the data yet
    await expect(canvas.getByRole('combobox', { name: '作品の年' })).toHaveTextContent('選んでください'); // no value in the data yet
    await expect(canvas.getByRole('combobox', { name: '作品の分野' })).toHaveTextContent('Web、音楽');
    await expect(canvas.getByRole('checkbox', { name: 'お知らせを受け取る' })).not.toBeChecked();
    await expect(within(canvas.getByRole('radiogroup', { name: '見せ方' })).getByRole('radio', { name: '一覧' })).toBeChecked();
    await expect(canvas.getByRole('img', { name: 'メール' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'GitHub' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: '閉じる' })).toHaveAttribute('data-variant', 'tertiary');
    await expect(canvas.getByRole('link', { name: '制作の過程を読む' })).toHaveAttribute('data-variant', 'standalone');
    await expect(canvas.getByRole('link', { name: '見本の事例A' })).toHaveAttribute('href', '/works/a');
    await expect(canvas.getByRole('status', { name: '読み込み中' })).toBeVisible();

    // gap applies through the renderer's wrapper elements: space.600 in the column, space.200 in the row.
    await expect(body.getBoundingClientRect().top - heading.getBoundingClientRect().bottom).toBeCloseTo(24, 0);
    const [contact, more] = ['相談する', '制作事例を見る'].map((name) => canvas.getByRole('button', { name })).map((button) => button.getBoundingClientRect());
    await expect(more!.left - contact!.right).toBeCloseTo(8, 0);

    // The line is as wide as the column, and the upright one as high as the row.
    const [line, split] = [...canvasElement.querySelectorAll('[aria-hidden][data-orientation]')].map((element) => element.getBoundingClientRect());
    await expect([line!.width, line!.height]).toEqual([canvasElement.querySelector('[data-direction="column"]')!.getBoundingClientRect().width, 1]);
    await expect([split!.width, split!.height]).toEqual([1, contact!.height]);
    // The name of an IconButton shows by itself.
    canvas.getByRole('button', { name: '閉じる' }).focus();
    await waitFor(() => expect(screen.getByText('閉じる')).toBeVisible());
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** updateDataModel changes the text, the label and the state on screen. */
export const DataUpdate: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['count', 'send'] },
          { id: 'count', component: 'Text', text: { '@path': '/count' } },
          {
            id: 'send', component: 'Button', label: { '@path': '/label' }, disabled: { '@path': '/sent' },
            loading: { '@path': '/sending' }, action: { event: { name: 'send' } },
          },
        ],
        { count: '0件', label: '送信', sent: false, sending: false },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    const processor = loaded.processor as Processor;
    await expect(await canvas.findByText('0件')).toBeVisible();
    await expect(canvas.getByRole('button', { name: '送信' })).toBeEnabled();

    processor.processMessages([updateDataModel('/count', '1件'), updateDataModel('/sending', true)]);
    await expect(await canvas.findByText('1件')).toBeVisible();
    await expect(canvas.queryByText('0件')).toBeNull();
    await waitFor(() => expect(canvas.getByRole('button')).toHaveAttribute('aria-busy', 'true'));

    processor.processMessages([
      updateDataModel('/sending', false), updateDataModel('/sent', true), updateDataModel('/label', '送信済み'),
    ]);
    await expect(await canvas.findByRole('button', { name: '送信済み' })).toBeDisabled();
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** A click reaches onAction once, with the data as it is at that moment. */
export const Action: Story = {
  args: {
    messages: [
      createSurface(
        [
          {
            id: 'root', component: 'Button', label: 'このプランを選ぶ',
            action: { event: { name: 'select', context: { plan: { '@path': '/plan' } } } },
          },
        ],
        { plan: 'a' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const button = await within(canvasElement).findByRole('button', { name: 'このプランを選ぶ' });
    (loaded.processor as Processor).processMessages([updateDataModel('/plan', 'b')]);
    await userEvent.click(button);
    await waitFor(() => expect(args.onAction).toHaveBeenCalled());
    await expect(args.onAction).toHaveBeenCalledTimes(1);
    await expect(args.onAction).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'select', surfaceId, sourceComponentId: 'root', context: { plan: 'b' } }),
    );
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/**
 * A Button is disabled while one of its @checks fails. Only for a reason that the screen already shows, such as
 * "previous" on the first page. The button that submits a form takes no @checks (docs/components/README.md §2.2).
 */
export const Checks: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', direction: 'row', gap: '200', children: ['previous', 'page'] },
          {
            id: 'previous', component: 'Button', label: '前へ', action: { event: { name: 'previous_page' } },
            '@checks': [{ condition: { '@path': '/hasPrevious' }, message: '最初のページです' }],
          },
          { id: 'page', component: 'Text', text: { '@path': '/page' } },
        ],
        { hasPrevious: false, page: '1 / 3ページ' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const button = await within(canvasElement).findByRole('button', { name: '前へ' });
    await waitFor(() => expect(button).toBeDisabled());
    (loaded.processor as Processor).processMessages([
      updateDataModel('/hasPrevious', true), updateDataModel('/page', '2 / 3ページ'),
    ]);
    await waitFor(() => expect(button).toBeEnabled());
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** A Tag links only where a message may link to, and its × reaches onAction with the data of its own item. */
export const Tags: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', direction: 'row', gap: '200', children: { path: '/tags', componentId: 'tag' } },
          {
            id: 'tag', component: 'Tag', label: { '@path': 'name' }, href: { '@path': 'href' },
            removeLabel: { '@path': 'removeLabel' },
            removeAction: { event: { name: 'remove_tag', context: { name: { '@path': 'name' } } } },
          },
        ],
        {
          tags: [
            { name: '音楽', href: '/works/music', removeLabel: '「音楽」を外す' },
            { name: '写真', href: 'javascript:alert(1)', removeLabel: '「写真」を外す' },
          ],
        },
      ),
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole('link', { name: '音楽' })).toHaveAttribute('href', '/works/music');
    await expect(canvas.getByText('写真')).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(1);
    await userEvent.click(canvas.getByRole('button', { name: '「写真」を外す' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'remove_tag', context: { name: '写真' } }),
    );
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** A Link follows its data, opens another site in a new tab, and is plain text where a message may not link to. */
export const Links: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['works', 'wcag', 'blocked'] },
          { id: 'works', component: 'Link', label: { '@path': '/name' }, href: { '@path': '/href' }, variant: 'subtle' },
          {
            id: 'wcag', component: 'Link', label: 'WCAG 2.2', href: 'https://www.w3.org/TR/WCAG22/', external: true,
            externalLabel: '（新しいタブで開く）',
          },
          { id: 'blocked', component: 'Link', label: '開けないリンク', href: 'javascript:alert(1)' },
        ],
        { name: '音楽', href: '/works/music' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    const works = await canvas.findByRole('link', { name: '音楽' });
    await expect(works).toHaveAttribute('href', '/works/music');
    await expect(works).toHaveAttribute('data-variant', 'subtle');
    const wcag = canvas.getByRole('link', { name: 'WCAG 2.2 （新しいタブで開く）' });
    await expect(wcag).toHaveAttribute('target', '_blank');
    await expect(wcag).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(canvas.getByText('開けないリンク')).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(2);

    (loaded.processor as Processor).processMessages([updateDataModel('/href', 'data:text/html,x')]);
    await waitFor(() => expect(canvas.getAllByRole('link')).toHaveLength(1));
    await expect(canvas.getByText('音楽')).toBeVisible();
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** An IconButton is on or off by its data, reaches onAction, and links only where a message may link to. */
export const IconButtons: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', direction: 'row', gap: '400', children: ['music', 'github', 'blocked'] },
          {
            id: 'music', component: 'IconButton', label: { '@path': '/name' }, icon: 'headphones', pressed: { '@path': '/on' },
            action: { event: { name: 'toggle_music', context: { on: { '@path': '/on' } } } },
          },
          {
            id: 'github', component: 'IconButton', label: 'GitHub', brand: 'github', href: 'https://github.com/', shape: 'circle',
            external: true, externalLabel: '（新しいタブで開く）',
          },
          { id: 'blocked', component: 'IconButton', label: '開けないリンク', icon: 'mail', href: 'javascript:alert(1)' },
        ],
        { name: '作業用BGM', on: false },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    const music = await canvas.findByRole('button', { name: '作業用BGM' });
    await expect(music).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(music);
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'toggle_music', context: { on: false } }),
    );
    (loaded.processor as Processor).processMessages([updateDataModel('/on', true)]);
    await waitFor(() => expect(music).toHaveAttribute('aria-pressed', 'true'));

    const github = canvas.getByRole('link', { name: 'GitHub （新しいタブで開く）' });
    await expect(github).toHaveAttribute('target', '_blank');
    await expect(github).toHaveAttribute('data-shape', 'circle');
    await expect(canvas.getByRole('img', { name: '開けないリンク' })).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(1);
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/**
 * What the user types goes to the data, a change of the data goes to the field, and the action sends the data. A check
 * speaks up only after the user has left the field; an error from the app is shown at once, before that of a check.
 */
export const Fields: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['note', 'email', 'send'] },
          { id: 'note', component: 'Text', text: '* は必須の項目', variant: 'body-sm' },
          {
            id: 'email', component: 'TextField', label: 'メールアドレス', type: 'email', value: { '@path': '/email' }, required: true,
            description: '返信の宛先に使います。', error: { '@path': '/emailError' }, before: ['icon'], clearable: true, clearLabel: '入力を消す',
            '@checks': [
              { condition: { '@call': 'required', args: { value: { '@path': '/email' } } }, message: 'メールアドレスを入力してください。' },
              { condition: { '@call': 'email', args: { value: { '@path': '/email' } } }, message: '「@」を含むメールアドレスを入力してください。' },
            ],
          },
          { id: 'icon', component: 'Icon', icon: 'mail', size: 'sm' },
          {
            id: 'send', component: 'Button', label: '送信', variant: 'primary',
            action: { event: { name: 'send', context: { email: { '@path': '/email' } } } },
          },
        ],
        {},
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    const processor = loaded.processor as Processor;
    const input = await canvas.findByRole('textbox', { name: 'メールアドレス' });
    await expect(input).toHaveValue('');
    // As wide as the parent, though a column Stack does not stretch its children.
    const box = input.closest<HTMLElement>('[data-shape]')!, stack = box.closest<HTMLElement>('[data-direction]')!;
    await expect(box.getBoundingClientRect().width).toBe(stack.getBoundingClientRect().width);
    await expect(canvas.getByText('返信の宛先に使います。')).toBeVisible();
    await expect(input).not.toHaveAttribute('aria-invalid');

    await userEvent.type(input, 'hanako');
    await expect(input).toHaveValue('hanako');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await userEvent.tab();
    await expect(await canvas.findByText('「@」を含むメールアドレスを入力してください。')).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.queryByText('返信の宛先に使います。')).toBeNull();

    await userEvent.type(input, '@example.com');
    await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'send', context: { email: 'hanako@example.com' } }),
    );

    processor.processMessages([updateDataModel('/emailError', 'このメールアドレスには送れません。別のメールアドレスを入力してください。')]);
    await expect(await canvas.findByText('このメールアドレスには送れません。別のメールアドレスを入力してください。')).toBeVisible();
    processor.processMessages([updateDataModel('/emailError', ''), updateDataModel('/email', 'taro@example.com')]);
    await waitFor(() => expect(input).toHaveValue('taro@example.com'));
    await expect(input).not.toHaveAttribute('aria-invalid');

    await userEvent.click(canvas.getByRole('button', { name: '入力を消す' }));
    await expect(await canvas.findByText('メールアドレスを入力してください。')).toBeVisible();
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The value goes to the data and comes back from it. Without one in the data none is chosen, so that the screen does not claim what the app does not know. */
export const Segments: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['theme', 'empty', 'send'] },
          { id: 'theme', component: 'SegmentedControl', label: 'テーマ', value: { '@path': '/theme' }, iconOnly: true, shape: 'pill', options: [{ value: 'light', label: 'ライト', icon: 'sun' }, { value: 'dark', label: 'ダーク', icon: 'moon' }, { value: 'system', label: '自動', icon: 'monitor' }] },
          { id: 'empty', component: 'SegmentedControl', label: '順番', value: { '@path': '/order' }, options: [{ value: 'new', label: '新しい順' }, { value: 'old', label: { '@path': '/old' } }] },
          { id: 'send', component: 'Button', label: '保存', action: { event: { name: 'save', context: { theme: { '@path': '/theme' }, order: { '@path': '/order' } } } } },
        ],
        { theme: 'light', old: '古い順' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    const theme = await canvas.findByRole('radiogroup', { name: 'テーマ' });
    const [light, dark] = ['ライト', 'ダーク'].map((name) => within(theme).getByRole('radio', { name })) as [HTMLElement, HTMLElement];
    await expect(light).toBeChecked();
    await expect(theme.getBoundingClientRect().width).toBe(104); // three squares, not the width of the Stack
    for (const radio of within(canvas.getByRole('radiogroup', { name: '順番' })).getAllByRole('radio')) await expect(radio).not.toBeChecked();
    (loaded.processor as Processor).processMessages([updateDataModel('/theme', 'dark')]);
    await waitFor(() => expect(dark).toBeChecked());
    await userEvent.click(within(theme).getByRole('radio', { name: '自動' }));
    await userEvent.click(canvas.getByRole('radio', { name: '古い順' }));
    await userEvent.click(canvas.getByRole('button', { name: '保存' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ context: { theme: 'system', order: 'old' } })));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** Settings: a change goes to the data at once, and a change of the data goes to the screen. Without a value in the data it is off. */
export const Switches: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['sound', 'line', 'news', 'line2', 'fixed', 'send'] },
          { id: 'sound', component: 'Switch', label: '音を出す', description: { '@path': '/note' }, checked: { '@path': '/sound' } },
          { id: 'line', component: 'Divider' },
          { id: 'news', component: 'Switch', label: 'お知らせを受け取る', checked: { '@path': '/news' } },
          { id: 'line2', component: 'Divider' },
          { id: 'fixed', component: 'Switch', label: '安全な接続を使う', checked: { '@path': '/fixed' }, readOnly: true, size: 'sm' },
          { id: 'send', component: 'Button', label: '今の設定を送る', action: { event: { name: 'settings', context: { sound: { '@path': '/sound' }, news: { '@path': '/news' }, fixed: { '@path': '/fixed' } } } } },
        ],
        { sound: true, fixed: true, note: '曲を小さな音で流します。' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    const [sound, news, fixed] = [await canvas.findByRole('switch', { name: '音を出す' }), ...['お知らせを受け取る', '安全な接続を使う'].map((name) => canvas.getByRole('switch', { name }))] as [HTMLElement, HTMLElement, HTMLElement];
    await expect(sound).toBeChecked();
    await expect(sound).toHaveAccessibleDescription('曲を小さな音で流します。');
    await expect(news).not.toBeChecked(); // no value in the data yet
    // At the right end of the Stack, though a column Stack does not stretch its children.
    await expect(sound.getBoundingClientRect().right).toBe(sound.closest<HTMLElement>('[data-direction]')!.getBoundingClientRect().right);
    await userEvent.click(canvas.getByText('お知らせを受け取る'));
    await userEvent.click(fixed);
    await waitFor(() => expect(news).toBeChecked());
    (loaded.processor as Processor).processMessages([updateDataModel('/sound', false)]);
    await waitFor(() => expect(sound).not.toBeChecked());
    await userEvent.click(canvas.getByRole('button', { name: '今の設定を送る' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ context: { sound: false, news: true, fixed: true } })));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/**
 * What the user chooses goes to the data, a change of the data goes to the screen, and the action sends the data. A check
 * speaks up only after the user has left the whole group. A consent is checked by its own value, not by `required`.
 */
export const Choices: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['help', 'reply', 'consent', 'send'] },
          {
            id: 'help', component: 'CheckboxGroup', label: 'お手伝いできること', value: { '@path': '/help' }, required: true, requiredLabel: '必須',
            description: 'いくつでも選べます。', options: [{ value: 'logo', label: 'ロゴ' }, { value: 'site', label: 'サイト' }],
            '@checks': [{ condition: { '@call': 'required', args: { value: { '@path': '/help' } } }, message: '1つ以上選んでください。' }],
          },
          {
            id: 'reply', component: 'RadioGroup', label: '連絡の方法', value: { '@path': '/reply' }, required: true, error: { '@path': '/replyError' },
            options: [{ value: 'mail', label: 'メール', description: { '@path': '/note' } }, { value: 'phone', label: '電話', disabled: true }],
          },
          {
            id: 'consent', component: 'Checkbox', label: '決まりに同意する', checked: { '@path': '/consent' }, required: true,
            '@checks': [{ condition: { '@path': '/consent' }, message: '続けるには同意が必要です。' }],
          },
          {
            id: 'send', component: 'Button', label: '送信',
            action: { event: { name: 'send', context: { help: { '@path': '/help' }, reply: { '@path': '/reply' }, consent: { '@path': '/consent' } } } },
          },
        ],
        { consent: false, note: '2日のうちに返します。' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const help = await canvas.findByRole('group', { name: 'お手伝いできること 必須' });
    const [logo, site, consent] = ['ロゴ', 'サイト', '決まりに同意する'].map((name) => canvas.getByRole('checkbox', { name })) as [HTMLElement, HTMLElement, HTMLElement];
    const [mail, phone] = canvas.getAllByRole('radio') as [HTMLElement, HTMLElement];
    await expect(help.getBoundingClientRect().width).toBe(help.closest<HTMLElement>('[data-direction]')!.getBoundingClientRect().width);
    await expect(phone).toHaveAttribute('aria-disabled', 'true');
    await expect(canvas.getByText('2日のうちに返します。')).toBeVisible();

    // Nothing is red before the user leaves: the group as a whole, not one of its boxes.
    await userEvent.tab();
    await expect(logo).toHaveFocus();
    await userEvent.tab();
    await expect(site).toHaveFocus();
    await expect(site).not.toHaveAttribute('aria-invalid');
    await userEvent.tab();
    await expect(await canvas.findByText('1つ以上選んでください。')).toBeVisible();
    await expect(mail).toHaveFocus();
    await userEvent.tab();
    await expect(consent).toHaveFocus();
    await expect(canvas.queryByText('続けるには同意が必要です。')).toBeNull();
    await userEvent.tab();
    await expect(await canvas.findByText('続けるには同意が必要です。')).toBeVisible();

    await userEvent.click(site);
    await userEvent.click(logo);
    await userEvent.click(consent);
    await waitFor(() => expect(canvas.queryByText('続けるには同意が必要です。')).toBeNull());
    await expect(canvas.getByText('いくつでも選べます。')).toBeVisible();
    processor.processMessages([updateDataModel('/replyError', '1つ選んでください。')]);
    await expect(await canvas.findByText('1つ選んでください。')).toBeVisible();
    processor.processMessages([updateDataModel('/replyError', '')]);
    await userEvent.click(mail);
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(
      expect.objectContaining({ context: { help: ['site', 'logo'], reply: 'mail', consent: true } }),
    );

    processor.processMessages([updateDataModel('/help', ['logo']), updateDataModel('/consent', false), updateDataModel('/reply', '')]);
    await waitFor(() => expect(site).not.toBeChecked());
    await expect(logo).toBeChecked();
    await expect(consent).not.toBeChecked();
    await expect(mail).not.toBeChecked();
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The input of a chat. Components in the slots sit as they do in TextArea, through the renderer's wrappers. */
/** Names, images and counts follow the data. An address that is not allowed is never requested. */
export const Avatars: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', direction: 'row', children: ['one', 'company', 'blocked', 'group'] },
          { id: 'one', component: 'Avatar', name: { '@path': '/name' }, size: 'lg', count: { '@path': '/unread' }, countLabel: '未読{count}件' },
          { id: 'company', component: 'Avatar', name: 'Haru Studio', shape: 'rounded', color: 'violet', badgeIcon: 'check', badgeLabel: '確認済み' },
          { id: 'blocked', component: 'Avatar', name: 'Kai Ito', src: 'data:image/svg+xml,x' },
          { id: 'group', component: 'AvatarGroup', label: '参加者', people: [{ name: { '@path': '/name' } }, { name: 'Mina Sato' }] },
        ],
        {},
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    await expect(await canvas.findByRole('img', { name: 'Haru Studio, 確認済み' })).toHaveTextContent('HS');
    await expect(canvas.getByRole('img', { name: 'Kai Ito' })).toHaveTextContent('KI');
    await expect(canvasElement.querySelector('img')).toBeNull();
    processor.processMessages([updateDataModel('/name', '青木 陽'), updateDataModel('/unread', 12)]);
    await expect(await canvas.findByRole('img', { name: '青木 陽, 未読12件' })).toHaveTextContent('青');
    await expect(within(canvas.getByRole('list', { name: '参加者' })).getAllByRole('img').map((avatar) => avatar.getAttribute('aria-label'))).toEqual(['青木 陽', 'Mina Sato']);
    processor.processMessages([updateDataModel('/unread', 0)]);
    await expect(await waitFor(() => canvas.getAllByRole('img', { name: '青木 陽' }).length === 2 ? canvas.getAllByRole('img', { name: '青木 陽' })[0] : Promise.reject(new Error('the count is still there')))).toBeVisible();
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The slots hold components of the catalog, through the renderer's wrappers. A picture or a link that is not allowed is left out. */
export const Cards: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['cover', 'blocked'] },
          {
            id: 'cover', component: 'Card', variant: 'cover', orientation: 'horizontal', headingLevel: 'h2', title: { '@path': '/name' }, href: '/songs/a',
            media: { src: '', alt: '' }, top: ['owner'], children: ['about'], footer: ['play'],
          },
          { id: 'owner', component: 'Avatar', name: 'Mika Sato', size: 'xs' },
          { id: 'about', component: 'Text', text: 'ピアノと環境音の小さな曲。', variant: 'body-sm' },
          { id: 'play', component: 'IconButton', icon: 'play', label: '再生する', size: 'sm', action: { event: { name: 'play' } } },
          { id: 'blocked', component: 'Card', title: '見本の事例B', href: 'javascript:alert(1)', media: { src: 'data:image/svg+xml,x', alt: '画像' }, orientation: 'horizontal' },
        ],
        {},
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    (loaded.processor as Processor).processMessages([updateDataModel('/name', '夜の散歩')]);
    const link = await canvas.findByRole('link', { name: '夜の散歩' });
    await expect(canvas.getByRole('heading', { level: 2 })).toContainElement(link);
    await expect(canvas.getAllByRole('link')).toHaveLength(1);
    await expect(canvas.getByRole('heading', { level: 3, name: '見本の事例B' })).toBeVisible();
    await expect(canvasElement.querySelector('img')).toBeNull();
    // White on the picture, whatever the page has: Text takes the color of the dark theme.
    await expect(getComputedStyle(canvas.getByText('ピアノと環境音の小さな曲。')).color).toBe(getComputedStyle(link).color);

    const button = canvas.getByRole('button', { name: '再生する' }).getBoundingClientRect();
    await userEvent.click(document.elementFromPoint(button.left + button.width / 2, button.top + button.height / 2)!);
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ name: 'play' }));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

const expectTextColors = async (canvasElement: HTMLElement, colors: Record<string, string>) => {
  const canvas = within(canvasElement);
  await canvas.findByText('カードの外');
  const shown = Object.keys(colors).map((text) => [text, getComputedStyle(canvas.getByText(text)).color]);
  await expect(Object.fromEntries(shown)).toEqual(colors);
};
const WHITE = 'rgb(248, 246, 244)'; // text.default of the dark theme

/** Text takes the color of its place in the card, as plain words do in the React Card. Outside a card it keeps text.default. */
export const CardTextColors: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['outside', 'plain', 'cover'] },
          { id: 'outside', component: 'Text', text: 'カードの外' },
          { id: 'plain', component: 'Card', title: '枠なし', media: { src: '', alt: '' }, orientation: 'horizontal', children: ['about', 'nested'], footer: ['year'] },
          { id: 'about', component: 'Text', text: '枠なしの説明', variant: 'body-sm' },
          { id: 'nested', component: 'Stack', children: ['deep'] },
          { id: 'deep', component: 'Text', text: 'Stackの中の説明', variant: 'body-sm' },
          { id: 'year', component: 'Text', text: '枠なしの年', variant: 'label-sm' },
          { id: 'cover', component: 'Card', variant: 'cover', title: '背景が画像', media: { src: '', alt: '' }, orientation: 'horizontal', top: ['owner'], children: ['coverAbout'], footer: ['coverYear'] },
          { id: 'owner', component: 'Text', text: '画像の上の名前', variant: 'label-sm' },
          { id: 'coverAbout', component: 'Text', text: '画像の上の説明', variant: 'body-sm' },
          { id: 'coverYear', component: 'Text', text: '画像の上の年', variant: 'label-sm' },
        ],
        {},
      ),
    ],
  },
  play: async ({ canvasElement }) =>
    expectTextColors(canvasElement, {
      カードの外: 'rgb(18, 16, 13)', // text.default
      枠なしの説明: 'rgb(79, 75, 69)', // text.subtle
      Stackの中の説明: 'rgb(79, 75, 69)',
      枠なしの年: 'rgb(101, 97, 90)', // text.subtlest
      画像の上の名前: WHITE, 画像の上の説明: WHITE, 画像の上の年: WHITE,
    }),
};

export const CardTextColorsDark: Story = {
  ...CardTextColors,
  globals: { theme: 'dark' },
  play: async ({ canvasElement }) =>
    expectTextColors(canvasElement, {
      カードの外: WHITE,
      枠なしの説明: 'rgb(197, 194, 189)',
      Stackの中の説明: 'rgb(197, 194, 189)',
      枠なしの年: 'rgb(172, 169, 162)',
      画像の上の名前: WHITE, 画像の上の説明: WHITE, 画像の上の年: WHITE,
    }),
};

/** Opening the list is not leaving the field, so nothing is red while the user chooses for the first time. */
export const Selects: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['kind', 'fields', 'send'] },
          {
            id: 'kind', component: 'Select', label: 'ご相談の種類', value: { '@path': '/kind' }, required: true, placeholder: '選んでください', error: { '@path': '/kindError' },
            options: [
              { value: 'site', label: { '@path': '/site' }, icon: 'monitor', group: 'お仕事', description: 'デザインと実装' },
              { value: 'system', label: 'デザインシステム', icon: 'layers', group: 'お仕事' },
              { value: 'talk', label: '取材・登壇', icon: 'mic', group: 'そのほか', disabled: true },
            ],
            '@checks': [{ condition: { '@call': 'required', args: { value: { '@path': '/kind' } } }, message: '1つ選んでください。' }],
          },
          {
            id: 'fields', component: 'MultiSelect', label: '作品の分野', value: { '@path': '/fields' }, separator: ' / ',
            options: [{ value: 'web', label: 'Web' }, { value: 'app', label: 'アプリ' }, { value: 'music', label: '音楽' }],
          },
          { id: 'send', component: 'Button', label: '送信', action: { event: { name: 'send', context: { kind: { '@path': '/kind' }, fields: { '@path': '/fields' } } } } },
        ],
        { site: 'Webサイトの制作' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const kind = await canvas.findByRole('combobox', { name: 'ご相談の種類' }), fields = canvas.getByRole('combobox', { name: '作品の分野' });
    const closed = () => waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await waitFor(() => expect(kind).not.toHaveFocus());
    await expect(canvas.queryByText('1つ選んでください。')).toBeNull();
    await expect(within(screen.getByRole('group', { name: 'お仕事' })).getAllByRole('option')).toHaveLength(2);
    await expect(screen.getByRole('option', { name: '取材・登壇' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{Escape}');
    await closed();
    await userEvent.tab();
    await expect(await canvas.findByText('1つ選んでください。')).toBeVisible();

    await userEvent.click(kind);
    await userEvent.click(await screen.findByRole('option', { name: 'Webサイトの制作' }));
    await closed();
    await waitFor(() => expect(canvas.queryByText('1つ選んでください。')).toBeNull());
    await expect(kind).toHaveTextContent(/^Webサイトの制作$/);
    await expect(kind.querySelector('.lucide-monitor')).toBeVisible();
    await userEvent.click(fields);
    await userEvent.click(await screen.findByRole('option', { name: '音楽' }));
    await userEvent.click(screen.getByRole('option', { name: 'Web' }));
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(fields).toHaveTextContent('Web / 音楽');
    processor.processMessages([updateDataModel('/kindError', '今は受け付けていません。')]);
    await expect(await canvas.findByText('今は受け付けていません。')).toBeVisible();
    processor.processMessages([updateDataModel('/kindError', '')]);
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ context: { kind: 'site', fields: ['music', 'web'] } }));
    processor.processMessages([updateDataModel('/kind', 'system'), updateDataModel('/fields', ['app'])]);
    await waitFor(() => expect(kind).toHaveTextContent('デザインシステム'));
    await expect(fields).toHaveTextContent('アプリ');
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The data holds `2027-01-15`, also when it is typed another way. Opening the calendar is not leaving the field. */
export const Dates: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['day', 'send'] },
          {
            id: 'day', component: 'DateTimeInput', label: '予約日', value: { '@path': '/day' }, required: true, min: '2027-01-04', max: { '@path': '/last' },
            unavailableDates: { '@path': '/closed' }, description: '日曜日は休みです。', error: { '@path': '/dayError' },
            '@checks': [{ condition: { '@call': 'required', args: { value: { '@path': '/day' } } }, message: '予約日を入力してください。' }],
          },
          { id: 'send', component: 'Button', label: '予約する', action: { event: { name: 'book', context: { day: { '@path': '/day' } } } } },
        ],
        { day: '', last: '2027-03-31', closed: ['2027-01-10'] },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const day = await canvas.findByRole('textbox', { name: '予約日' }), opener = () => canvas.getByRole('button', { name: /カレンダーを開く|日付を変更/ });
    await userEvent.click(opener());
    await screen.findByRole('dialog', { name: '予約日を選ぶ' });
    await expect(canvas.queryByText('予約日を入力してください。')).toBeNull();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(opener()).toHaveFocus());
    await userEvent.tab();
    await expect(await canvas.findByText('予約日を入力してください。')).toBeVisible();

    await userEvent.type(day, '2027-1-10');
    await userEvent.tab();
    await expect(await canvas.findByText('1月10日は選べません。ほかの日付を入力してください。')).toBeVisible();
    await expect(day).toHaveValue('2027/01/10');
    await userEvent.clear(day);
    await userEvent.type(day, '2027-1-15');
    await userEvent.tab();
    await waitFor(() => expect(day).toHaveValue('2027/01/15'));
    await expect(day).not.toHaveAttribute('aria-invalid');
    await userEvent.click(canvas.getByRole('button', { name: '予約する' }));
    await waitFor(() => expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ context: { day: '2027-01-15' } })));
    processor.processMessages([updateDataModel('/dayError', 'この日は満席です。')]);
    await expect(await canvas.findByText('この日は満席です。')).toBeVisible();
    processor.processMessages([updateDataModel('/dayError', ''), updateDataModel('/day', '2027-02-01')]);
    await waitFor(() => expect(day).toHaveValue('2027/02/01'));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The data holds `1990-04-12`, and nothing while a part is missing. The field tells what is wrong before the app does. */
export const KnownDates: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['birthday', 'send'] },
          {
            id: 'birthday', component: 'KnownDateInput', label: '生年月日', value: { '@path': '/birthday' }, required: true, max: { '@path': '/today' }, ownBirthday: true, error: { '@path': '/birthdayError' },
            '@checks': [{ condition: { '@call': 'required', args: { value: { '@path': '/birthday' } } }, message: '生年月日を入力してください。' }],
          },
          { id: 'send', component: 'Button', label: '登録する', action: { event: { name: 'join', context: { birthday: { '@path': '/birthday' } } } } },
        ],
        { birthday: '', today: '2027-01-01' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const [year, month, day] = await canvas.findAllByRole<HTMLInputElement>('textbox');
    await expect(year).toHaveAttribute('autocomplete', 'bday-year');
    await userEvent.click(year!);
    await userEvent.click(canvas.getByRole('button', { name: '登録する' }));
    await expect(await canvas.findByText('生年月日を入力してください。')).toBeVisible();
    await userEvent.type(year!, '1990');
    await userEvent.type(month!, '2');
    await userEvent.type(day!, '30');
    await userEvent.click(canvas.getByRole('button', { name: '登録する' }));
    await expect(await canvas.findByText('2月30日はありません。日付を確認してください。')).toBeVisible();
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ context: { birthday: '' } })));
    await userEvent.clear(month!);
    await userEvent.type(month!, '4');
    await userEvent.clear(day!);
    await userEvent.type(day!, '12');
    await expect(day).not.toHaveAttribute('aria-invalid');
    await userEvent.click(canvas.getByRole('button', { name: '登録する' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ context: { birthday: '1990-04-12' } })));
    processor.processMessages([updateDataModel('/birthdayError', '18歳以上の方だけが登録できます。'), updateDataModel('/birthday', '2020-05-01')]);
    await expect(await canvas.findByText('18歳以上の方だけが登録できます。')).toBeVisible();
    await expect([year!.value, month!.value, day!.value]).toEqual(['2020', '5', '1']);
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** With `enableTime` the data holds `2027-01-15T13:00`, and nothing while the time is missing. */
export const DateAndTime: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['at', 'send'] },
          {
            id: 'at', component: 'DateTimeInput', label: '公開する日時', value: { '@path': '/at' }, enableDate: true, enableTime: true, required: true, min: '2027-01-15T09:30', timeStep: 15,
            '@checks': [{ condition: { '@call': 'required', args: { value: { '@path': '/at' } } }, message: '公開する日付と時刻を入力してください。' }],
          },
          { id: 'send', component: 'Button', label: '公開する', action: { event: { name: 'publish', context: { at: { '@path': '/at' } } } } },
        ],
        { at: '' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const day = await canvas.findByRole('textbox', { name: '公開する日時、日付' }), time = canvas.getByRole('combobox', { name: '公開する日時、時刻' });
    const sent = async (at: string) => {
      await userEvent.click(canvas.getByRole('button', { name: '公開する' }));
      await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ context: { at } })));
    };
    await userEvent.click(day);
    await sent('');
    await expect(await canvas.findByText('公開する日付と時刻を入力してください。')).toBeVisible();
    await userEvent.type(day, '2027-1-15');
    await sent('');
    await expect(await canvas.findByText('時刻も選んでください。')).toBeVisible();
    await userEvent.click(time);
    await expect(await screen.findByRole('option', { name: '9:15' })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(screen.getByRole('option', { name: '13:15' }));
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await sent('2027-01-15T13:15');
    processor.processMessages([updateDataModel('/at', '2027-02-01T10:00')]);
    await waitFor(() => expect([(day as HTMLInputElement).value, time.textContent]).toEqual(['2027/02/01', '10:00']));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The free times are data: one that is taken while the calendar is open can no longer be confirmed. */
export const Appointments: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['visit', 'send'] },
          {
            id: 'visit', component: 'AppointmentInput', label: '来店の日時', value: { '@path': '/visit' }, freeTimes: { '@path': '/free' }, takenTimes: { '@path': '/taken' }, required: true,
            min: '2027-01-04', max: '2027-01-31', error: { '@path': '/visitError' },
            '@checks': [{ condition: { '@call': 'required', args: { value: { '@path': '/visit' } } }, message: '来店の日時を選んでください。' }],
          },
          { id: 'send', component: 'Button', label: '予約する', action: { event: { name: 'book', context: { visit: { '@path': '/visit' } } } } },
        ],
        { visit: '', free: ['2027-01-15T13:30', '2027-01-15T13:00', '2027-01-19T10:30'], taken: ['2027-01-15T10:00', '2027-01-20T10:00'] },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const field = await canvas.findByRole('combobox', { name: /^来店の日時/ }), send = canvas.getByRole('button', { name: '予約する' });
    const day = (n: number) => screen.getByRole('gridcell', { name: new RegExp(`2027年1月${n}日`) }), confirm = () => screen.getByRole('button', { name: '決定' });
    field.focus();
    await userEvent.tab();
    await expect(await canvas.findByText('来店の日時を選んでください。')).toBeVisible();
    processor.processMessages([updateDataModel('/visit', '2027-01-15T13:00')]);
    await waitFor(() => expect(field).toHaveTextContent('1月15日（金）13:00'));

    await userEvent.click(field);
    await screen.findByRole('dialog');
    await expect(screen.getAllByRole('radio').map((slot) => [slot.textContent, (slot as HTMLButtonElement).disabled])).toEqual([['10:00', true], ['13:00', false], ['13:30', false]]);
    await expect([14, 15, 20].map((n) => day(n).ariaDisabled)).toEqual(['true', null, null]);
    await userEvent.click(screen.getByRole('radio', { name: '13:30' }));
    processor.processMessages([updateDataModel('/free', ['2027-01-19T10:30'])]);
    await waitFor(() => expect(confirm()).toHaveAttribute('aria-disabled', 'true'));
    await userEvent.click(day(19));
    await userEvent.click(screen.getByRole('radio', { name: '10:30' }));
    await userEvent.click(confirm());
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(send);
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ context: { visit: '2027-01-19T10:30' } })));
    processor.processMessages([updateDataModel('/visitError', 'この時間は埋まりました。ほかの時間を選んでください。')]);
    await expect(await canvas.findByText('この時間は埋まりました。ほかの時間を選んでください。')).toBeVisible();
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** What the data holds from the start is checked against the limits too. The error waits until the user leaves, and the data stays. */
export const DatesOutOfLimits: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['day', 'at', 'stay', 'send'] },
          { id: 'day', component: 'DateTimeInput', label: '公開日', value: { '@path': '/day' }, max: { '@path': '/last' } },
          { id: 'at', component: 'DateTimeInput', label: '公開する日時', value: { '@path': '/at' }, enableTime: true, max: '2027-01-20T18:00' },
          { id: 'stay', component: 'DateRangeInput', label: '宿泊する日', start: { '@path': '/from' }, end: { '@path': '/to' }, max: { '@path': '/last' } },
          { id: 'send', component: 'Button', label: '送る', action: { event: { name: 'send', context: { day: { '@path': '/day' }, at: { '@path': '/at' }, to: { '@path': '/to' } } } } },
        ],
        { day: '2027-01-21', at: '2027-01-20T18:30', from: '2027-01-13', to: '2027-01-21', last: '2027-01-20' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    await canvas.findByRole('textbox', { name: '公開日' });
    const [day, at, , end] = canvas.getAllByRole<HTMLInputElement>('textbox') as [HTMLInputElement, HTMLInputElement, HTMLInputElement, HTMLInputElement];
    const late = '2027/01/20以前の日付を入力してください。';
    await expect([day, at, end].map((input) => input.validationMessage)).toEqual([late, 'この日は、18:00以前の時刻を選んでください。', late]);
    await expect(canvasElement.querySelector('[aria-invalid]')).toBeNull();
    for (const input of [day, at, end]) await userEvent.click(input);
    await userEvent.click(canvas.getByRole('button', { name: '送る' }));
    await waitFor(() => expect(canvas.getAllByText(late)).toHaveLength(2));
    await expect(await canvas.findByText('この日は、18:00以前の時刻を選んでください。')).toBeVisible();
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ context: { day: '2027-01-21', at: '2027-01-20T18:30', to: '2027-01-21' } })));
    processor.processMessages([updateDataModel('/last', '2027-01-31'), updateDataModel('/at', '2027-01-20T18:00')]);
    await waitFor(() => expect(canvasElement.querySelector('[aria-invalid]')).toBeNull());
    await expect([day, at, end].map((input) => input.checkValidity())).toEqual([true, true, true]);
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The same for days and times that cannot be chosen, and for what is taken while the screen is open. */
export const DatesTaken: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['day', 'at', 'stay', 'visit', 'page'] },
          { id: 'day', component: 'DateTimeInput', label: '公開日', value: { '@path': '/day' }, unavailableDates: { '@path': '/closed' } },
          { id: 'at', component: 'DateTimeInput', label: '公開する日時', value: { '@path': '/at' }, enableTime: true, unavailableDates: { '@path': '/closed' } },
          { id: 'stay', component: 'DateRangeInput', label: '宿泊する日', start: { '@path': '/from' }, end: { '@path': '/to' }, unavailableDates: { '@path': '/closed' } },
          { id: 'visit', component: 'AppointmentInput', label: '来店の日時', value: { '@path': '/visit' }, freeTimes: { '@path': '/free' }, takenTimes: { '@path': '/taken' } },
          { id: 'page', component: 'AppointmentInput', label: '電話の日時', value: { '@path': '/visit' }, freeTimes: { '@path': '/free' }, inline: true },
        ],
        { day: '2027-01-15', at: '2027-01-15T10:00', from: '2027-01-14', to: '2027-01-16', visit: '2027-01-15T13:00', taken: ['2027-01-15T10:00'] },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const field = await canvas.findByRole('combobox', { name: '来店の日時' });
    const [day, at, , end] = canvas.getAllByRole<HTMLInputElement>('textbox') as [HTMLInputElement, HTMLInputElement, HTMLInputElement, HTMLInputElement];
    const visits = [...canvasElement.querySelectorAll<HTMLInputElement>('input[aria-hidden]')].filter((input) => input.value === '2027-01-15T13:00');
    await expect(visits).toHaveLength(2);
    const problems = () => [day, at, end, ...visits].map((input) => input.validationMessage);
    const none = ['', '', '', '', ''];
    // The free times are not in the data yet: nobody knows whether this one is free.
    await expect(problems()).toEqual(none);
    for (const element of [day, at, end, field]) await userEvent.click(element);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.tab();
    await userEvent.click(document.body);
    await expect(canvasElement.querySelector('[aria-invalid]')).toBeNull();

    processor.processMessages([updateDataModel('/free', ['2027-01-15T13:00'])]);
    await expect(problems()).toEqual(none);
    const closed = '1月15日は選べません。ほかの日付を入力してください。', taken = '13:00は空いていません。ほかの日時を選んでください。';
    processor.processMessages([updateDataModel('/closed', ['2027-01-15']), updateDataModel('/free', ['2027-01-15T13:30'])]);
    await waitFor(() => expect(problems()).toEqual([closed, closed, '間の1月15日が選べません。ほかの期間を入力してください。', taken, taken]));
    await waitFor(() => expect([canvas.getAllByText(closed).length, canvas.getAllByText(taken).length]).toEqual([2, 2]));
    processor.processMessages([updateDataModel('/free', [])]); // an answer: nothing is free
    await waitFor(() => expect(problems().slice(3)).toEqual([taken, '1月15日は選べません。ほかの日を選んでください。']));
    await expect(visits.map((input) => input.value)).toEqual(['2027-01-15T13:00', '2027-01-15T13:00']); // the data stays
    processor.processMessages([updateDataModel('/closed', []), updateDataModel('/free', ['2027-01-15T13:00'])]);
    await waitFor(() => expect(problems()).toEqual(none));
    await waitFor(() => expect(canvasElement.querySelector('[aria-invalid]')).toBeNull());
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** Each day has a path of its own, and the field writes both at once or neither. The presets and the length come from the message. */
export const DateRanges: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', children: ['stay', 'send'] },
          {
            id: 'stay', component: 'DateRangeInput', label: '宿泊する日', start: { '@path': '/from' }, end: { '@path': '/to' }, required: true, min: '2027-01-04', max: '2027-03-31',
            unavailableDates: { '@path': '/closed' }, countLabel: '{nights}泊', presets: [{ label: '最初の週末', start: '2027-01-16', end: { '@path': '/sunday' } }], error: { '@path': '/stayError' },
            '@checks': [{ condition: { '@call': 'required', args: { value: { '@path': '/from' } } }, message: '宿泊する日を入力してください。' }],
          },
          { id: 'send', component: 'Button', label: '予約する', action: { event: { name: 'book', context: { from: { '@path': '/from' }, to: { '@path': '/to' } } } } },
        ],
        { from: '', to: '', closed: ['2027-01-20'], sunday: '2027-01-17' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const [start, end] = await canvas.findAllByRole('textbox') as [HTMLElement, HTMLElement];
    const opener = () => canvas.getByRole('button', { name: /カレンダーを開く|日付を変更/ });
    const sent = async (from: string, to: string) => {
      await userEvent.click(canvas.getByRole('button', { name: '予約する' }));
      await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ context: { from, to } })));
    };
    await userEvent.click(start);
    await userEvent.click(canvas.getByRole('button', { name: '予約する' }));
    await expect(await canvas.findByText('宿泊する日を入力してください。')).toBeVisible();

    await userEvent.type(start, '2027-1-12');
    await userEvent.type(end, '2027-1-15');
    await sent('2027-01-12', '2027-01-15');
    await expect(canvas.queryByText('宿泊する日を入力してください。')).toBeNull();

    await userEvent.click(opener());
    await userEvent.click(await screen.findByRole('button', { name: '最初の週末' }));
    await expect(screen.getByText('（1泊）')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: '決定' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await sent('2027-01-16', '2027-01-17');

    // Over the closed 20th.
    await userEvent.clear(end);
    await userEvent.type(end, '2027-1-22');
    await sent('', '');
    await expect(end).toHaveAttribute('aria-invalid', 'true');
    processor.processMessages([updateDataModel('/from', '2027-02-01'), updateDataModel('/to', '2027-02-03')]);
    await waitFor(() => expect([start, end].map((input) => (input as HTMLInputElement).value)).toEqual(['2027/02/01', '2027/02/03']));
    processor.processMessages([updateDataModel('/stayError', 'この期間は満室です。')]);
    await expect(await canvas.findByText('この期間は満室です。')).toBeVisible();
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The table writes what is selected and how to sort into the data, then tells the app, which sends the rows again. */
export const TableInData: Story = {
  args: { messages: [createSurface(tableComponents(['summer', 'cafe']), { views: '12,480', state: '公開中' })] },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const titles = () => canvas.getAllByRole('rowheader').map((cell) => cell.textContent);
    await expect(await canvas.findByRole('table', { name: '作品' })).toBeVisible();
    await expect(titles()).toEqual(['夏の旅の記録', 'カフェのメニュー']);
    await expect(canvas.getByRole('link', { name: '夏の旅の記録' })).toHaveAttribute('href', '/works/summer');
    await expect(canvas.getAllByRole('cell', { name: '–' })).toHaveLength(1);
    processor.processMessages([updateDataModel('/views', '12,500'), updateDataModel('/state', '下書き')]);
    await expect(await canvas.findByRole('cell', { name: '12,500' })).toBeVisible();
    await expect(canvas.getByRole('cell', { name: '下書き' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'カフェのメニュー' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'open' })));

    // The data is written before the action is sent.
    await userEvent.click(canvas.getByRole('button', { name: '作品名' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'sort', context: { key: 'title', direction: 'ascending' } })));
    await userEvent.click(canvas.getByRole('button', { name: '作品名' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'sort', context: { key: 'title', direction: 'descending' } })));
    processor.processMessages([updateComponents(tableComponents(['cafe', 'summer']))]);
    await waitFor(() => expect(titles()).toEqual(['カフェのメニュー', '夏の旅の記録']));
    await expect(canvas.getByRole('columnheader', { name: '作品名' })).toHaveAttribute('aria-sort', 'descending');

    // Nothing is in the data at first, and nothing is selected. The app can clear it again.
    await userEvent.click(canvas.getByRole('checkbox', { name: 'カフェのメニューを選ぶ' }));
    await userEvent.click(await canvas.findByRole('button', { name: '公開する' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'publish', context: { works: ['cafe'] } })));
    processor.processMessages([updateDataModel('/selected', [])]);
    await waitFor(() => expect(canvas.getByRole('checkbox', { name: 'すべて選ぶ' })).toHaveFocus());

    await userEvent.click(canvas.getByRole('button', { name: '夏の旅の記録の操作' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '複製する' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'copy' })));
    processor.processMessages([updateComponents(tableComponents([]))]);
    await expect(await canvas.findByText('作品はまだありません')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: '作品を追加' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'add' })));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** With a path the data says what is open, both ways. Without one the component keeps it. What is typed inside is in the data. */
export const AccordionInData: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', gap: '600', children: ['own', 'bound', 'open'] },
          { id: 'own', component: 'Accordion', multiple: false, headingLevel: 'h2', items: [{ value: 'mail', title: '連絡先', content: 'mail' }, { value: 'time', title: '受付の時間', content: 'time' }] },
          { id: 'mail', component: 'TextField', label: 'メールアドレス', value: { '@path': '/mail' } },
          { id: 'time', component: 'Text', text: '平日の10時から18時まで' },
          {
            id: 'bound', component: 'Accordion', value: { '@path': '/open' },
            items: [
              { value: 'scope', title: '公開の範囲', description: '作品を見られる人', detail: { '@path': '/scope' }, icon: 'eye', content: 'scope' },
              { value: 'language', title: '言語', detail: '日本語', icon: 'globe', content: 'language', disabled: { '@path': '/locked' } },
            ],
          },
          { id: 'scope', component: 'Text', text: '作品を見られる人を選びます。' },
          { id: 'language', component: 'Text', text: '画面の言葉を変えます。' },
          { id: 'open', component: 'Button', label: '送る', action: { event: { name: 'send', context: { open: { '@path': '/open' }, mail: { '@path': '/mail' } } } } },
        ],
        { open: ['scope'], scope: '全員', locked: true },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const header = (name: string) => canvas.findByRole('button', { name });
    const expectOpen = (name: string, open: boolean) => waitFor(async () => expect(await header(name)).toHaveAttribute('aria-expanded', String(open)));
    // Without a path: closed at first, one at a time.
    await expectOpen('連絡先', false);
    await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(2);
    await userEvent.click(await header('連絡先'));
    await userEvent.type(canvas.getByRole('textbox', { name: 'メールアドレス' }), 'a@example.com');
    await userEvent.click(await header('受付の時間'));
    await expectOpen('受付の時間', true);
    await expectOpen('連絡先', false);
    const box = (await header('連絡先')).closest('h2')!.parentElement!.parentElement!;
    await expect(box.offsetWidth).toBe(box.closest('[data-direction]')!.clientWidth);
    await expect(getComputedStyle(canvas.getByText('作品を見られる人を選びます。')).color).toBe(getComputedStyle(canvas.getByText('作品を見られる人')).color); // subtle, as the content
    // With a path.
    await expectOpen('公開の範囲 作品を見られる人 全員', true);
    await expect(await header('言語 日本語')).toHaveAttribute('aria-disabled', 'true');
    processor.processMessages([updateDataModel('/locked', false), updateDataModel('/scope', '自分だけ')]);
    await expectOpen('公開の範囲 作品を見られる人 自分だけ', true);
    await userEvent.click(await header('言語 日本語'));
    await expectOpen('言語 日本語', true);
    await userEvent.click(await header('送る'));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'send', context: { open: ['scope', 'language'], mail: 'a@example.com' } })));
    processor.processMessages([updateDataModel('/open', undefined)]);
    await expectOpen('公開の範囲 作品を見られる人 自分だけ', false);
    await expectOpen('言語 日本語', false);
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** The content of a tab is a component. Without `value` the tabs keep what is chosen to themselves; with it, it is in the data. */
export const TabsInData: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', gap: '600', children: ['own', 'bound'] },
          { id: 'own', component: 'Tabs', label: '連絡先', size: 'sm', items: [{ value: 'mail', label: 'メール', content: 'mail' }, { value: 'phone', label: '電話', content: 'phone' }] },
          { id: 'mail', component: 'TextField', label: 'メールアドレス', value: { '@path': '/mail' } },
          { id: 'phone', component: 'Text', text: '平日の10時から18時まで' },
          {
            id: 'bound', component: 'Tabs', label: '作品A', value: { '@path': '/tab' },
            items: [
              { value: 'overview', label: '概要', icon: 'file-text', content: 'overview' },
              { value: 'files', label: { '@path': '/files/name' }, icon: 'image', content: 'files', count: { '@path': '/files/count' }, countLabel: '{count}件' },
              { value: 'settings', label: '設定', icon: 'settings', content: 'settings', disabled: { '@path': '/locked' } },
            ],
          },
          { id: 'overview', component: 'Text', text: '公開した日と、使った道具' },
          { id: 'files', component: 'Stack', gap: '200', children: ['sum', 'open'] },
          { id: 'sum', component: 'Text', text: '書き出した画像' },
          { id: 'open', component: 'Button', label: '開く', action: { event: { name: 'open', context: { tab: { '@path': '/tab' } } } } },
          { id: 'settings', component: 'Text', text: '公開の範囲' },
        ],
        { tab: 'files', files: { name: 'ファイル', count: 12 }, locked: true },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const tab = (name: string) => canvas.findByRole('tab', { name });
    const chosen = async (name: string) => waitFor(async () => expect(await tab(name)).toHaveAttribute('aria-selected', 'true'));
    // Without a value the first one is shown, and what is typed there is in the data.
    await chosen('メール');
    await expect(await tab('メール')).toHaveProperty('offsetHeight', 32);
    await userEvent.type(canvas.getByRole('textbox', { name: 'メールアドレス' }), 'a@example.com');
    await userEvent.click(await tab('電話'));
    await canvas.findByText('平日の10時から18時まで');
    await waitFor(() => expect(canvas.queryByRole('textbox')).toBeNull());
    await userEvent.click(await tab('メール'));
    await expect(await canvas.findByRole('textbox', { name: 'メールアドレス' })).toHaveValue('a@example.com');
    // With a value the data says which one is open, both ways.
    await chosen('ファイル, 12件');
    await userEvent.click(await canvas.findByRole('button', { name: '開く' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'open', context: { tab: 'files' } })));
    await userEvent.click(await tab('概要'));
    await canvas.findByText('公開した日と、使った道具');
    await expect(processor.getSurface(surfaceId)!.dataModel.get('/tab')).toBe('overview');
    await expect(await tab('設定')).toHaveAttribute('aria-disabled', 'true');
    processor.processMessages([updateDataModel('/locked', false), updateDataModel('/tab', 'settings'), updateDataModel('/files/count', 13)]);
    await chosen('設定');
    await canvas.findByText('公開の範囲');
    await tab('ファイル, 13件');
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** It is shown while the data has a text, goes away by itself when it is closed, and comes back for another text. */
export const Banners: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', gap: '600', children: ['news', 'result', 'after'] },
          {
            id: 'news', component: 'Banner', statusLabel: 'お知らせ', title: 'PDFで書き出せるようになりました', headingLevel: 'h2', text: '設定の「書き出し」から選べます。',
            actions: [{ label: 'PDFで書き出す', action: { event: { name: 'export' } } }, { label: '形式を比べる', action: { event: { name: 'compare' } } }],
            closeLabel: '閉じる', closeAction: { event: { name: 'close_news', context: { id: { '@path': '/news' } } } },
          },
          { id: 'result', component: 'Banner', status: 'error', statusLabel: 'エラー', text: { '@path': '/error' }, announce: true, closeLabel: '結果を閉じる', closeAction: { event: { name: 'close_result' } } },
          { id: 'after', component: 'Text', text: '下の中身' },
        ],
        { news: 'pdf' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const heading = await canvas.findByRole('heading', { level: 2, name: 'PDFで書き出せるようになりました' });
    await expect(heading.closest('[data-status]')!.getBoundingClientRect().width).toBeGreaterThan(300); // as wide as the Stack
    const [first, second] = ['PDFで書き出す', '形式を比べる'].map((name) => canvas.getByRole('button', { name }));
    await expect([first!.dataset.variant, second!.dataset.variant, first!.dataset.size]).toEqual(['default', 'tertiary', 'sm']);
    await userEvent.click(second!);
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'compare' })));
    // Closing: the box goes, then the app is told. What is below ends where the Stack starts.
    await userEvent.click(canvas.getByRole('button', { name: '閉じる' }));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'close_news', context: { id: 'pdf' } })));
    await expect(canvas.queryByRole('heading')).toBeNull();
    const after = canvas.getByText('下の中身');
    await expect(after.getBoundingClientRect().top - after.closest('[data-direction]')!.getBoundingClientRect().top).toBe(0);
    // Nothing in the data yet, then an error, closed, and another one.
    await expect(canvas.queryByRole('alert')).toBeNull();
    for (const text of ['保存できませんでした。', '通信が切れました。']) {
      processor.processMessages([updateDataModel('/error', text)]);
      await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent(`エラー: ${text}`));
      await userEvent.click(canvas.getByRole('button', { name: '結果を閉じる' }));
      await waitFor(() => expect(canvas.queryByRole('alert')).toBeNull());
    }
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** Pressing an item sends its action. An address that is not allowed leaves an item that cannot be pressed. */
export const Menus: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', direction: 'row', children: ['actions', 'more'] },
          {
            id: 'actions', component: 'Menu', label: '操作', size: 'sm',
            items: [
              { label: '名前を変える', icon: 'settings', action: { event: { name: 'rename', context: { id: { '@path': '/id' } } } } },
              { label: '公開する', icon: 'globe', description: { '@path': '/reason' }, disabled: { '@path': '/isPublic' }, action: { event: { name: 'publish' } } },
              { label: '作品を見る', icon: 'eye', href: '/works/a', group: '移動' },
              { label: '不明な行き先', icon: 'link', href: 'javascript:alert(1)', group: '移動' },
              { label: '削除する', icon: 'circle-x', danger: true, divider: true, action: { event: { name: 'delete' } } },
            ],
          },
          { id: 'more', component: 'Menu', label: '作品の操作', iconOnly: true, items: [{ label: '複製する', action: { event: { name: 'copy' } } }] },
        ],
        { id: 'a', isPublic: true, reason: 'すでに公開中' },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement), processor = loaded.processor as Processor;
    const item = (name: string) => screen.findByRole('menuitem', { name });
    const closed = () => waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    const trigger = await canvas.findByRole('button', { name: '操作' });
    await expect(trigger).toHaveAttribute('data-size', 'sm');
    await userEvent.click(trigger);
    await expect((await item('公開する')).getAttribute('aria-disabled')).toBe('true');
    await expect(await item('公開する')).toHaveAccessibleDescription('すでに公開中');
    await expect(within(screen.getByRole('group', { name: '移動' })).getAllByRole('menuitem')).toHaveLength(2);
    await expect(await item('作品を見る')).toHaveAttribute('href', '/works/a');
    await expect([(await item('不明な行き先')).tagName, (await item('不明な行き先')).getAttribute('aria-disabled')]).toEqual(['DIV', 'true']);
    await expect(screen.getAllByRole('separator')).toHaveLength(1);
    await expect(await item('削除する')).toHaveAttribute('data-danger');
    await userEvent.click(await item('名前を変える'));
    await closed();
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'rename', context: { id: 'a' } }));
    processor.processMessages([updateDataModel('/isPublic', false)]);
    await userEvent.click(trigger);
    await waitFor(async () => expect(await item('公開する')).not.toHaveAttribute('aria-disabled', 'true'));
    await userEvent.click(await item('公開する'));
    await closed();
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'publish' })));
    await userEvent.click(canvas.getByRole('button', { name: '作品の操作' }));
    await userEvent.click(await item('複製する'));
    await waitFor(() => expect(args.onAction).toHaveBeenLastCalledWith(expect.objectContaining({ name: 'copy' })));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

export const Chat: Story = {
  args: {
    messages: [
      createSurface(
        [
          {
            id: 'root', component: 'TextArea', label: '質問', hideLabel: true, shape: 'pill', minRows: 1, value: { '@path': '/question' },
            placeholder: '作品や進め方について質問できます。', top: { path: '/files', componentId: 'file' }, bottom: ['attach', 'send'],
          },
          { id: 'file', component: 'Tag', label: { '@path': 'name' } },
          { id: 'attach', component: 'IconButton', label: 'ファイルを添付', icon: 'plus', size: 'sm', action: { event: { name: 'attach' } } },
          {
            id: 'send', component: 'Button', label: '送信', size: 'sm', shape: 'pill', variant: 'primary',
            action: { event: { name: 'ask', context: { question: { '@path': '/question' } } } },
          },
        ],
        { question: '', files: [{ name: '提案依頼書.pdf' }] },
      ),
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const area = await canvas.findByRole('textbox', { name: '質問' });
    await expect(canvas.getByText('提案依頼書.pdf')).toBeVisible();
    await expect(area.getBoundingClientRect().height).toBe(40);
    await userEvent.type(area, '近い作品は？');
    const send = canvas.getByRole('button', { name: '送信' });
    const box = area.closest('[data-shape]')!.getBoundingClientRect();
    await expect(box.right - send.getBoundingClientRect().right).toBe(8);
    await userEvent.click(send);
    await waitFor(() => expect(args.onAction).toHaveBeenCalledTimes(1));
    await expect(args.onAction).toHaveBeenCalledWith(expect.objectContaining({ context: { question: '近い作品は？' } }));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** Stack repeats one component for each item of a list in the data model. */
export const RepeatedChildren: Story = {
  args: {
    messages: [
      createSurface(
        [
          { id: 'root', component: 'Stack', gap: '100', children: { path: '/works', componentId: 'work' } },
          { id: 'work', component: 'Text', text: { '@path': 'name' }, variant: 'label-lg' },
        ],
        { works: [{ name: 'サイトA' }, { name: 'サイトB' }] },
      ),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const names = () => [...canvasElement.querySelectorAll('p')].map((p) => p.textContent);
    await waitFor(() => expect(names()).toEqual(['サイトA', 'サイトB']));
    (loaded.processor as Processor).processMessages([updateDataModel('/works/2', { name: 'サイトC' })]);
    await waitFor(() => expect(names()).toEqual(['サイトA', 'サイトB', 'サイトC']));
    await expect(args.onError).not.toHaveBeenCalled();
  },
};

/** createSurface with a component outside the catalog: an error, and no surface at all. */
export const UnknownComponentOnCreate: Story = {
  args: {
    messages: [
      createSurface([
        { id: 'root', component: 'Stack', children: ['known', 'unknown'] },
        { id: 'known', component: 'Text', text: '表示されない' },
        { id: 'unknown', component: 'Carousel' },
      ]),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    await expect(errorCodes(args.onError)).toEqual(['VALIDATION_FAILED']);
    await expect((loaded.processor as Processor).getSurface(surfaceId)).toBeUndefined();
    await expect(within(canvasElement).queryByText('表示されない')).toBeNull();
  },
};

/** updateComponents with a component outside the catalog: an error, and the screen stays as it was. */
export const UnknownComponentOnUpdate: Story = {
  args: {
    messages: [
      createSurface([
        { id: 'root', component: 'Stack', children: ['text'] },
        { id: 'text', component: 'Text', text: '更新前' },
      ]),
    ],
  },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    const processor = loaded.processor as Processor;
    await expect(await canvas.findByText('更新前')).toBeVisible();
    await expect(args.onError).not.toHaveBeenCalled();
    processor.processMessages([
      updateComponents([
        { id: 'root', component: 'Stack', children: ['text', 'unknown'] },
        { id: 'text', component: 'Text', text: '更新後' },
        { id: 'unknown', component: 'Carousel' },
      ]),
    ]);
    await expect(errorCodes(args.onError)).toEqual(['VALIDATION_FAILED']);

    // A valid message sent next is rendered, so by then the rejected one would have been on screen too.
    processor.processMessages([
      updateComponents([
        { id: 'root', component: 'Stack', children: ['text', 'next'] },
        { id: 'next', component: 'Text', text: '次の更新' },
      ]),
    ]);
    await expect(await canvas.findByText('次の更新')).toBeVisible();
    await expect(canvas.getByText('更新前')).toBeVisible();
    await expect(canvas.queryByText('更新後')).toBeNull();
    await expect(args.onError).toHaveBeenCalledTimes(1);
  },
};

/** The root and then its child arrive in later messages: no error, and each appears when it arrives. */
export const LateChildren: Story = {
  args: { messages: [createSurface()] },
  play: async ({ args, canvasElement, loaded }) => {
    const canvas = within(canvasElement);
    const processor = loaded.processor as Processor;
    processor.processMessages([
      updateComponents([
        { id: 'root', component: 'Stack', children: ['first', 'late'] },
        { id: 'first', component: 'Text', text: '先に届いた' },
      ]),
    ]);
    await expect(await canvas.findByText('先に届いた')).toBeVisible();
    await expect(canvas.queryByText('後から届いた')).toBeNull();
    processor.processMessages([updateComponents([{ id: 'late', component: 'Text', text: '後から届いた' }])]);
    await expect(await canvas.findByText('後から届いた')).toBeVisible();
    await expect(args.onError).not.toHaveBeenCalled();
  },
};
