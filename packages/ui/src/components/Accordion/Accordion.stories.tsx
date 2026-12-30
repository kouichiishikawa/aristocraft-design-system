import type { Meta, StoryObj } from '@storybook/react-vite';
import { Eye, Globe, Mail } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { tokenColor } from '../TextField/field.testing';
import { TextField } from '../TextField/TextField';
import { Accordion, type AccordionItem } from './Accordion';
import { chevronOf, expectOpen, header, headersOf, panelOf } from './accordion.testing';

const items: AccordionItem[] = [
  { value: 'delete', title: '作品はいつでも削除できますか？', content: <p>作品の設定から、いつでも削除できます。削除した作品は、30日の間は元に戻せます。</p> },
  { value: 'share', title: 'ほかの人と一緒に編集するには、どうすればよいですか？', content: <p>作品を開いて「共有」を押し、相手のメールアドレスを入力します。相手が承認すると、同じ作品を編集できます。</p> },
  { value: 'pay', title: '支払いの方法を変えたい', content: <p>「設定」の「支払い」で変えられます。次の支払いから、新しい方法になります。</p> },
];
const settings: AccordionItem[] = [
  { value: 'scope', title: '公開の範囲', content: '作品を見られる人を選びます。' },
  { value: 'language', title: '言語', content: '画面とメールの言葉を変えられます。' },
];
const details = ['全員', '日本語'], descriptions = ['作品を見られる人', '画面とメールの言葉'], icons = [Eye, Globe];
const width = (px: number): Story['decorators'] => [(Story) => <div style={{ maxWidth: px }}><Story /></div>];

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  args: { items, onValueChange: fn() },
  decorators: [(Story) => <div style={{ padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: { items: { control: false }, headingLevel: { control: 'select', options: [2, 3, 4, 5, 6] } },
  parameters: {
    docs: {
      description: { component: '見出しを押すと、下の中身が開いたり閉じたりする一覧。よくある質問や、いつもは見なくてよい詳しい設定に使う。全員が読む内容、エラー、大事な操作は隠さない。見る場所を切り替えるだけなら、Tabsを使う。' },
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Everything is closed at first. Tab goes from title to title, Enter and Space open and close, and any number can be open. */
export const Default: Story = {
  decorators: width(640),
  play: async ({ args, canvasElement }) => {
    const [first, second, third] = headersOf(canvasElement) as [HTMLElement, HTMLElement, HTMLElement];
    const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);
    await expectOpen(canvasElement, []);
    await expect(within(canvasElement).getAllByRole('heading', { level: 3 })).toHaveLength(3);
    // The box, and one row: 56 high, the text 20 from its edge (AC-2, AC-3 of DEV-1381).
    const box = first.closest<HTMLElement>('[class*="accordion"]')!, title = first.querySelector<HTMLElement>('[class*="title"]')!;
    await expect(getComputedStyle(box).borderTopColor).toBe(color('border-subtle'));
    await expect([first, second, third].map((one) => one.offsetHeight)).toEqual([56, 56, 56]);
    await expect(box.offsetHeight).toBe(168);
    await expect(title.getBoundingClientRect().left - box.getBoundingClientRect().left).toBe(20);
    await expect([getComputedStyle(title).fontSize, getComputedStyle(title).lineHeight]).toEqual(['16px', '24px']);
    await expect(box.getBoundingClientRect().right - chevronOf(first).querySelector('svg')!.getBoundingClientRect().right).toBe(20);

    await userEvent.click(second);
    await expectOpen(canvasElement, [second.textContent!]);
    await expect(args.onValueChange).toHaveBeenLastCalledWith(['share'], expect.anything());
    await expect(getComputedStyle(panelOf(second).firstElementChild!).color).toBe(color('text-subtle'));
    await expect(within(canvasElement).getByRole('region', { name: second.textContent! })).toBe(panelOf(second));

    second.blur();
    first.focus();
    await userEvent.keyboard('{Enter}');
    await expectOpen(canvasElement, [first.textContent!, second.textContent!]);
    await userEvent.tab();
    await expect(second).toHaveFocus();
    await userEvent.keyboard(' ');
    await expectOpen(canvasElement, [first.textContent!]);
    await userEvent.tab();
    await expect(third).toHaveFocus();
    await userEvent.click(first);
    await expectOpen(canvasElement, []);
  },
};

/** What should be seen without pressing anything is open from the start, and does not move. */
export const OpenAtFirst: Story = {
  args: { defaultValue: ['share'] },
  decorators: width(640),
  play: async ({ canvasElement }) => {
    await expect(panelOf(headersOf(canvasElement)[1]!).getAnimations()).toEqual([]);
    await expectOpen(canvasElement, [items[1]!.title]);
  },
};

/** Opening one closes the other. The open one can be closed too. */
export const OneAtATime: Story = {
  args: { multiple: false },
  decorators: width(640),
  play: async ({ args, canvasElement }) => {
    const [first, second] = headersOf(canvasElement) as [HTMLElement, HTMLElement];
    await userEvent.click(first);
    await userEvent.click(second);
    await expectOpen(canvasElement, [items[1]!.title]);
    await userEvent.click(second);
    await expectOpen(canvasElement, []);
    await expect((args.onValueChange as ReturnType<typeof fn>).mock.calls.map(([value]) => value)).toEqual([['delete'], ['share'], []]);
  },
};

/** The value that is set now, at the right: it can be read without opening. */
export const Detail: Story = { args: { items: settings.map((item, i) => ({ ...item, detail: details[i] })), defaultValue: ['language'] }, decorators: width(360) };

/** A second line, when the title alone does not say what is inside. */
export const Description: Story = { args: { items: settings.map((item, i) => ({ ...item, description: descriptions[i] })), defaultValue: ['language'] }, decorators: width(360) };

/** An icon for all of the items, or for none. */
export const WithIcon: Story = { args: { items: settings.map((item, i) => ({ ...item, icon: icons[i] })), defaultValue: ['language'] }, decorators: width(360) };

/** All three at once. The icon, the text at the right and the chevron line up with the title. */
export const AllTogether: Story = {
  args: { items: settings.map((item, i) => ({ ...item, icon: icons[i], description: descriptions[i], detail: details[i] })), defaultValue: ['language'] },
  decorators: width(360),
  play: async ({ canvasElement }) => {
    const button = header(canvasElement, '公開の範囲 作品を見られる人 全員');
    const middle = (element: Element) => { const { top, height } = element.getBoundingClientRect(); return top + height / 2; };
    const line = middle(within(button).getByText('公開の範囲'));
    for (const one of [...button.querySelectorAll('svg'), within(button).getByText('全員')]) await expect(middle(one)).toBe(line);
    await expect(button.offsetHeight).toBe(80);
  },
};

/** An item that cannot be used now. Tab still stops on it. */
export const Disabled: Story = {
  args: { items: [settings[0]!, { value: 'pay', title: '支払い', detail: '準備中', content: 'まだ使えません。', disabled: true }] },
  decorators: width(360),
  play: async ({ args, canvasElement }) => {
    const button = header(canvasElement, '支払い 準備中');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(getComputedStyle(button).color).toBe(tokenColor(canvasElement, '--ac-color-text-disabled'));
    button.focus();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter} ');
    await userEvent.click(button);
    await expectOpen(canvasElement, []);
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** Titles and texts at the right wrap. Neither is cut, and the text at the right gets at most as much as the title. */
export const LongText: Story = {
  args: {
    items: [
      { value: 'a', title: '知らせを受け取る方法', detail: 'メールとアプリ、週に1回のまとめ', icon: Mail, content: 'ここで選びます。' },
      { value: 'b', title: 'ほかの人と一緒に編集するには、どうすればよいですか？', icon: Globe, content: '「共有」を押します。' },
      { value: 'c', title: 'Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft', icon: Eye, content: 'Donaudampfschifffahrtselektrizitätenhauptbetriebswerk' },
    ],
    defaultValue: ['c'],
  },
  decorators: width(343),
  play: async ({ canvasElement }) => {
    for (const button of headersOf(canvasElement)) await expect(button.scrollWidth).toBe(button.clientWidth);
    const [first] = headersOf(canvasElement) as [HTMLElement];
    const [words, detail] = [...first.querySelector('[class*="main"]')!.children].map((one) => one.getBoundingClientRect().width) as [number, number];
    await expect(Math.abs(words - detail)).toBeLessThan(0.1);
    await expect(document.scrollingElement!.scrollWidth).toBe(document.scrollingElement!.clientWidth);
  },
};

/** The content can be anything, such as fields and buttons. What was typed stays while it is closed. */
export const WithForm: Story = {
  args: {
    items: [
      {
        value: 'contact', title: '連絡先',
        content: (
          <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--ac-dimension-space-400)' }}>
            <TextField label="メールアドレス" type="email" placeholder="name@example.com" /><Button size="sm">保存する</Button>
          </div>
        ),
      },
      { value: 'pay', title: '支払いの方法', content: 'カードで支払っています。' },
    ],
    defaultValue: ['contact'],
  },
  decorators: width(360),
  play: async ({ canvasElement }) => {
    const button = header(canvasElement, '連絡先'), field = within(canvasElement).getByRole('textbox');
    await userEvent.type(field, 'a@example.com');
    await userEvent.click(button);
    await expectOpen(canvasElement, []);
    field.focus();
    await expect(field).not.toHaveFocus();
    await userEvent.click(button);
    await expectOpen(canvasElement, ['連絡先']);
    await expect(within(canvasElement).getByRole('textbox')).toHaveValue('a@example.com');
  },
};

/** One item, for the settings that few people need. */
export const Single: Story = { args: { items: [{ value: 'more', title: '詳しい設定', content: '書き出す画像の大きさを変えられます。' }] }, decorators: width(360) };

/** Opened and closed from outside. */
export const Controlled: Story = {
  decorators: width(640),
  render: function Render(args) {
    const [open, setOpen] = useState<string[]>([]);
    return (
      <div style={{ display: 'grid', justifyItems: 'stretch', gap: 'var(--ac-dimension-space-400)' }}>
        <div><Button size="sm" onClick={() => setOpen(['pay'])}>支払いの項目を開く</Button></div>
        <Accordion {...args} value={open} onValueChange={setOpen} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: '支払いの項目を開く' }));
    await expectOpen(canvasElement, [items[2]!.title]);
    await userEvent.click(headersOf(canvasElement)[0]!);
    await expectOpen(canvasElement, [items[0]!.title, items[2]!.title]);
  },
};
