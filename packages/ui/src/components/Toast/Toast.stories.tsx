import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { toast } from './toast';
import { announced, boxes, buttonIn, gone, rect, region, shown } from './toast.testing';
import { ToastRegion } from './ToastRegion';
import { Button } from '../Button/Button';
import { canPress } from '../Button/press.testing';
import { withMedia, withScreen } from '../Dialog/overlay.testing';
import { tokenColor } from '../TextField/field.testing';

const undo = fn();

const meta = {
  title: 'Components/Toast',
  component: ToastRegion,
  args: { label: '通知', closeLabel: '閉じる' },
  decorators: [(Story) => <div style={{ minHeight: 280 }}><Story /></div>],
  parameters: {
    // One region to a page: `toast()` reaches every region there is, so each story gets a page of its own.
    docs: {
      story: { inline: false, height: '320px' },
      description: { component: 'した操作の結果を、画面の下に少しのあいだ出す。アプリの一番外側に`ToastRegion`を1つ置き、`toast()`で出す。見落とすと困ることには使わない。' },
    },
  },
  beforeEach: () => { undo.mockClear(); },
} satisfies Meta<typeof ToastRegion>;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (label: string, show: () => void): Story['render'] => (args) => <><Button onClick={show}>{label}</Button><ToastRegion {...args} /></>;
const press = (canvasElement: HTMLElement) => userEvent.click(within(canvasElement).getByRole('button'));

/** 48px high, 16px at the corners, as wide as its text, 24px above the bottom of the screen. */
export const Default: Story = {
  render: story('コピーする', () => toast('リンクをコピーしました。')),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    const element = await shown('リンクをコピーしました。'), color = (name: string) => tokenColor(canvasElement, `--ac-${name}`);
    await expect(element).toHaveAccessibleName('リンクをコピーしました。');
    const { width, height, bottom, left, right } = rect(element);
    await expect(height).toBe(48);
    await expect(width).toBeLessThan(400);
    if (window.innerWidth >= 480) await expect(window.innerHeight - bottom).toBeCloseTo(24, 1);
    await expect(left).toBeCloseTo(document.documentElement.clientWidth - right, 0);
    const style = getComputedStyle(element), line = getComputedStyle(element, '::before');
    await expect(Math.round(parseFloat(style.borderTopLeftRadius) / (CSS.supports('corner-shape: superellipse(1.8)') ? 1.6 : 1))).toBe(16);
    await expect(style.backgroundColor).toBe(color('elevation-surface-overlay'));
    await expect([line.borderTopWidth, line.borderTopColor]).toEqual(['1px', color('color-border-subtle')]);
    await expect(element.querySelector('p')!.previousElementSibling).toBeNull(); // no icon
    await expect(within(canvasElement).getByRole('button')).toHaveFocus();
    await expect(announced()).toEqual([['リンクをコピーしました。'], []]);
  },
};

export const Success: Story = {
  render: story('保存する', () => toast.success('変更を保存しました。')),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    const element = await shown('変更を保存しました。');
    await expect(getComputedStyle(element.querySelector('svg')!).color).toBe(tokenColor(canvasElement, '--ac-color-icon-status-success'));
    await userEvent.click(buttonIn(element, '閉じる'));
    await gone('変更を保存しました。');
  },
};

/** Read at once, and it stays. */
export const ErrorToast: Story = {
  name: 'Error',
  render: story('更新する', () => toast.error('一覧を更新できませんでした。', { description: '接続を確認してください。', action: { label: 'もう一度', onClick: undo } })),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    const element = await shown('一覧を更新できませんでした。');
    await expect(getComputedStyle(element.querySelector('svg')!).color).toBe(tokenColor(canvasElement, '--ac-color-icon-status-error'));
    await expect(rect(element).height).toBe(72);
    await expect(element).toHaveAccessibleDescription('接続を確認してください。');
    await expect(announced()).toEqual([[], ['一覧を更新できませんでした。 接続を確認してください。']]);
    // Reached with a screen reader without F6, too.
    await expect(element).not.toHaveAttribute('aria-hidden');
  },
};

export const WithAction: Story = {
  render: story('アーカイブする', () => toast('アーカイブに移しました。', { action: { label: '元に戻す', onClick: undo } })),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    const button = buttonIn(await shown('アーカイブに移しました。'), '元に戻す');
    await expect(rect(button).height).toBe(32);
    await userEvent.click(button);
    await expect(undo).toHaveBeenCalledOnce();
    await gone('アーカイブに移しました。');
    await expect(within(canvasElement).getByRole('button')).toHaveFocus();
  },
};

export const WithDescription: Story = {
  render: story('アーカイブする', () => toast.success('アーカイブに移しました。', { description: '「アーカイブ」から戻せます。' })),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    await expect(rect(await shown('アーカイブに移しました。')).height).toBe(72);
  },
};

/** One box, from the start to the result. */
export const Promised: Story = {
  render: story('書き出す', () => {
    toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
      loading: '書き出しています。', success: '書き出しました。', error: { message: '書き出せませんでした。', description: 'もう一度お試しください。' },
    });
  }),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    const element = await shown('書き出しています。');
    await expect(within(element).queryByRole('button')).toBeNull();
    await waitFor(() => expect(within(element).getByText('書き出しました。')).toBeVisible(), { timeout: 4000 });
    await expect(boxes()).toEqual([element]);
    buttonIn(element, '閉じる');
  },
};

/** 400px wide, each one a little smaller than the one in front of it. The fourth is hidden. */
export const Stacked: Story = {
  render: story('4つ出す', () => ['1つ目です。', '2つ目です。', '3つ目です。', '4つ目です。'].forEach((text) => toast(text))),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    await shown('4つ目です。');
    const list = boxes();
    await expect(list).toHaveLength(4);
    await waitFor(() => expect(list.map((element) => getComputedStyle(element).opacity)).toEqual(['1', '1', '1', '0']));
    await expect(list[3]).toHaveAttribute('inert');
    if (window.innerWidth >= 480) await expect(list.slice(0, 3).map((element) => Math.round(rect(element).width))).toEqual([400, 380, 360]);
    const tops = list.slice(0, 3).map((element) => rect(element).top);
    await expect(tops[0]).toBeGreaterThan(tops[1]!);
    await expect(tops[1]).toBeGreaterThan(tops[2]!);
  },
};

/** The text wraps and is never cut. */
export const LongText: Story = {
  render: story('出す', () => toast('とても長いお知らせなので、1行に入りきらずに次の行へ折り返して、最後まで読めるようになっています。', { action: { label: '元に戻す', onClick: undo } })),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    const element = await shown('とても長いお知らせなので、1行に入りきらずに次の行へ折り返して、最後まで読めるようになっています。');
    await expect(rect(element).width).toBeLessThanOrEqual(400);
    await expect(rect(element).height).toBeGreaterThan(48);
    const text = element.querySelector('p')!;
    await expect(rect(text).bottom).toBeLessThanOrEqual(rect(element).bottom);
    await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
  },
};

/** On a phone: the whole width, 16px from the edges. Also at 400% zoom, which is a screen of 320px. */
export const Phone: Story = {
  render: story('保存する', () => toast.success('保存しました。')),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    const element = await shown('保存しました。');
    if (!canPress) return;
    for (const width of [390, 320]) {
      await withScreen(width, 700, async () => {
        await waitFor(() => expect(rect(element).width).toBe(width - 32));
        await expect(700 - rect(element).bottom).toBeCloseTo(16, 1);
      });
    }
  },
};

/** The line shows where the box ends. */
export const ForcedColors: Story = {
  render: story('保存する', () => toast.success('変更を保存しました。')),
  play: async ({ canvasElement }) => {
    await press(canvasElement);
    const element = await shown('変更を保存しました。');
    if (!canPress) return;
    await withMedia('forced-colors', 'active', async () => {
      const line = getComputedStyle(element, '::before');
      await expect([line.borderTopWidth, line.borderTopStyle]).toEqual(['1px', 'solid']);
      await expect(line.borderTopColor).not.toBe(getComputedStyle(element).backgroundColor);
    });
    await expect(region()).toBeInTheDocument();
  },
};
