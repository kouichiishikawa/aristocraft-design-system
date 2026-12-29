import type { Meta, StoryObj } from '@storybook/react-vite';
import { Share2 } from 'lucide-react';
import { useRef, useState, type ComponentType } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { canPress, press } from '../Button/press.testing';
import { IconButton } from '../IconButton/IconButton';
import { Link } from '../Link/Link';
import { closed, keys, middle, opened, withMedia, withScreen } from './overlay.testing';
import { Select } from '../Select/Select';
import { TextField } from '../TextField/TextField';
import { Dialog, type DialogProps } from './Dialog';
import { DialogClose } from './DialogClose';

/** Both kinds in one type: Storybook cannot infer the args of a union. */
const StoryDialog = Dialog as ComponentType<Omit<DialogProps, 'variant' | 'size' | 'closeLabel'> & { variant?: DialogProps['variant']; size?: DialogProps['size']; closeLabel?: string }>;
const onOpenChange = fn();
const COMPUTER = [1024, 768] as const, PHONE = [375, 667] as const;

const meta = {
  title: 'Components/Dialog',
  component: StoryDialog,
  args: {
    title: '送信する内容',
    children: 'この内容で送信します。返信は、入力したメールアドレスに届きます。',
    trigger: <Button>内容を確認する</Button>,
    closeLabel: '閉じる',
    actions: <><DialogClose><Button>戻る</Button></DialogClose><DialogClose><Button variant="primary">送信する</Button></DialogClose></>,
    onOpenChange,
  },
  argTypes: {
    trigger: { control: false }, actions: { control: false }, initialFocus: { control: false },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] }, variant: { control: 'radio', options: ['default', 'confirmation'] },
  },
  beforeEach: () => { onOpenChange.mockClear(); },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'ページの中央に出る窓。中身（`children`）とボタン（`actions`）は、何でも入れられる。押すと閉じるボタンは `DialogClose` で囲む。実行するかやめるかを聞くときは `variant="confirmation"`。メニューや、指で払って閉じたいものはDrawerを使う。',
      },
    },
  },
  decorators: [(Story) => <div style={{ padding: 24 }}><Story /></div>],
} satisfies Meta<typeof StoryDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

const button = (name: string) => screen.getByRole('button', { name });
/** Opens it with the keyboard, as a real press of the button would. */
async function openIt(canvasElement: HTMLElement, role?: 'alertdialog') {
  const trigger = within(canvasElement).getAllByRole('button')[0]!;
  trigger.focus();
  await userEvent.keyboard('{Enter}');
  return [await opened(role), trigger] as const;
}

/** The focus goes in, stays in, and comes back. The close button, a press outside and Escape close it. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    if (canPress) {
      await withScreen(...COMPUTER, async () => {
        let [dialog, trigger] = await openIt(canvasElement);
        await expect(dialog).toHaveAccessibleName('送信する内容');
        await expect(button('閉じる')).toHaveFocus();
        await expect(getComputedStyle(button('閉じる')).outlineOffset).toBe('2px'); // the same ring as every button
        const box = dialog.getBoundingClientRect();
        await expect([box.width, box.left + box.width / 2, box.top + box.height / 2]).toEqual([560, 512, 384]);
        // The icon of the close button is as far from the top as from the side, and in the middle of the title.
        const icon = button('閉じる').querySelector('svg')!.getBoundingClientRect(), title = screen.getByRole('heading').getBoundingClientRect();
        await expect([icon.top - box.top, box.right - icon.right, icon.top + icon.bottom - title.top - title.bottom]).toEqual([20, 20, 0]);
        // The buttons are on the right, the main one last.
        await expect(box.right - button('送信する').getBoundingClientRect().right).toBe(20);
        await expect(button('送信する').getBoundingClientRect().left - button('戻る').getBoundingClientRect().right).toBe(8);

        for (const name of ['戻る', '送信する', '閉じる']) {
          await keys('{Tab}');
          await waitFor(() => expect(button(name)).toHaveFocus());
        }
        await keys('{Shift>}{Tab}{/Shift}');
        await waitFor(() => expect(button('送信する')).toHaveFocus());

        await keys('{Escape}');
        await closed();
        await expect(trigger).toHaveFocus();

        await openIt(canvasElement);
        await userEvent.click(button('閉じる'));
        await closed();
        await expect(trigger).toHaveFocus();

        await openIt(canvasElement);
        await (await press(8, 8))();
        await closed();

        await openIt(canvasElement);
        await userEvent.click(button('送信する'));
        await closed();
        await expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false, true, false, true, false, true, false]);
      });
    }
    await openIt(canvasElement); // for the picture of the story
  },
};

export const Dark: Story = { globals: { theme: 'dark' }, play: async ({ canvasElement }) => { await openIt(canvasElement); } };

/** The answer is one of the buttons, or Escape. The focus starts on the one that does nothing. */
export const Confirmation: Story = {
  args: {
    variant: 'confirmation',
    title: '下書きを削除しますか',
    children: '削除した下書きは、元に戻せません。',
    trigger: <Button variant="danger">下書きを削除する</Button>,
    closeLabel: undefined,
    actions: <><DialogClose><Button>キャンセル</Button></DialogClose><DialogClose><Button variant="danger">削除する</Button></DialogClose></>,
  },
  play: async ({ canvasElement }) => {
    const [dialog, trigger] = await openIt(canvasElement, 'alertdialog');
    await expect(dialog).toHaveAccessibleName('下書きを削除しますか');
    await expect(dialog).toHaveAccessibleDescription('削除した下書きは、元に戻せません。');
    await expect(button('キャンセル')).toHaveFocus();
    await expect(within(dialog).getAllByRole('button')).toHaveLength(2); // no close button
    if (!canPress) return;
    await withScreen(...COMPUTER, async () => {
      await expect(dialog.getBoundingClientRect().width).toBe(400);
      await (await press(8, 8))();
      await new Promise((resolve) => setTimeout(resolve, 300));
      await expect(dialog).toHaveAttribute('data-open');
      await expect(onOpenChange).toHaveBeenCalledTimes(1);
      await keys('{Escape}');
      await closed();
      await expect(trigger).toHaveFocus();
      // The mouse too: Base UI gives the focus to the window after a finger, and here it still goes to cancel.
      await userEvent.click(trigger);
      await opened('alertdialog');
      await waitFor(() => expect(button('キャンセル')).toHaveFocus());
    });
  },
};

/** Also with something to press in the text, the focus starts on cancel. */
export const ConfirmationWithLink: Story = {
  args: { ...Confirmation.args, children: <p>削除した下書きは、元に戻せません。<Link href="#keep">残したまま隠す方法</Link></p> },
  play: async ({ canvasElement }) => {
    await openIt(canvasElement, 'alertdialog');
    await waitFor(() => expect(button('キャンセル')).toHaveFocus());
  },
};

export const Small: Story = { args: { size: 'sm' }, play: (context) => hasWidth(context.canvasElement, 400) };
export const Large: Story = { args: { size: 'lg' }, play: (context) => hasWidth(context.canvasElement, 720) };
async function hasWidth(canvasElement: HTMLElement, width: number) {
  const [dialog] = await openIt(canvasElement);
  if (canPress) await withScreen(...COMPUTER, async () => { await expect(dialog.getBoundingClientRect().width).toBe(width); });
}

/** On a phone: 16px on each side, and the buttons share the width. */
export const Phone: Story = {
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const box = dialog.getBoundingClientRect(), [back, send] = [button('戻る'), button('送信する')].map((b) => b.getBoundingClientRect());
      await expect([box.left, box.width]).toEqual([16, 343]);
      await expect([back!.width, send!.width, send!.left - back!.right, send!.top - back!.top]).toEqual([147.5, 147.5, 8, 0]);
    });
  },
};

/** One label does not fit into its half, so they stack, the main one on top. */
export const PhoneLongLabels: Story = {
  args: { actions: <><Button>あとで入力する</Button><Button variant="primary">この内容で申し込みを完了する</Button></> },
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const [later, main] = [button('あとで入力する'), button('この内容で申し込みを完了する')].map((b) => b.getBoundingClientRect());
      await expect([later!.width, main!.width, later!.top - main!.bottom]).toEqual([303, 303, 8]);
    });
    // Narrower than the label, as with large text: the label ends in "…", and nothing sticks out.
    await withScreen(240, 500, async () => {
      await expect([dialog.scrollWidth - dialog.clientWidth, button('この内容で申し込みを完了する').offsetWidth]).toEqual([0, 168]);
    });
  },
};

const lines = Array.from({ length: 30 }, (_, i) => <p key={i}>{i + 1}. この文は、中身が長いときの見え方を確認するための例です。</p>);
const shownLines = (dialog: HTMLElement) => [...dialog.querySelectorAll('[class*=line]')].map((line) => getComputedStyle(line).visibility === 'visible');

/** Only the content scrolls. A line shows on the side where there is more. */
export const LongContent: Story = {
  args: { children: lines },
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const body = await within(dialog).findByRole('group', { name: '送信する内容' });
      const places = () => [dialog, button('閉じる'), button('送信する')].map((e) => e.getBoundingClientRect().top);
      const before = places();
      await expect(dialog.getBoundingClientRect().height).toBe(667 - 32);
      await waitFor(() => expect(shownLines(dialog)).toEqual([false, true]));
      await keys('{Tab}'); // the close button had the focus: now the content, which the keys scroll
      await waitFor(() => expect(body).toHaveFocus());
      await keys('{ArrowDown}');
      await waitFor(() => expect(shownLines(dialog)).toEqual([true, true]));
      await keys('{End}');
      await waitFor(() => expect(shownLines(dialog)).toEqual([true, false]));
      await expect(places()).toEqual(before);
      body.scrollTop = 0;
    });
  },
};

/** Too low for the title, the content and the buttons: the whole window scrolls, and everything can be reached. */
export const LowScreen: Story = {
  args: { children: lines.slice(0, 6), actions: <><Button>あとで入力する</Button><Button variant="primary">この内容で申し込みを完了する</Button></> },
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    if (!canPress) return;
    await withScreen(320, 220, async () => {
      await waitFor(() => expect(dialog.querySelector('[data-cramped]')).toBeTruthy());
      const box = dialog.getBoundingClientRect();
      await expect([box.top, box.bottom]).toEqual([16, 204]);
      for (const name of ['あとで入力する', 'この内容で申し込みを完了する']) {
        button(name).focus();
        const { top, bottom } = button(name).getBoundingClientRect();
        await expect(top).toBeGreaterThanOrEqual(box.top);
        await expect(bottom).toBeLessThanOrEqual(box.bottom);
      }
    });
  },
};

/** The title is not shown, and is still the name. */
export const HiddenTitle: Story = {
  args: { hideTitle: true, actions: undefined },
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    await expect(dialog).toHaveAccessibleName('送信する内容');
    await expect(screen.getByRole('heading', { name: '送信する内容' }).getBoundingClientRect().width).toBe(1);
    const box = dialog.getBoundingClientRect();
    await expect(box.right - button('閉じる').querySelector('svg')!.getBoundingClientRect().right).toBe(20);
    await expect(box.bottom - dialog.querySelector('[class*=content]')!.getBoundingClientRect().bottom).toBe(20);
  },
};

// Enough for the list to reach out of the window.
const years = [2026, 2025, 2024, 2023, 2022, 2021].map((year) => ({ value: `${year}`, label: `${year}年` }));
function WithForm() {
  const field = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      title="作品を追加" closeLabel="閉じる" open={open} onOpenChange={setOpen} initialFocus={field} trigger={<Button>作品を追加する</Button>}
      actions={<><DialogClose><Button>キャンセル</Button></DialogClose><Button variant="primary" onClick={() => setOpen(false)}>追加する</Button></>}
    >
      <TextField label="題名" ref={field} />
      <Select label="年" options={years} />
      <div><IconButton label="共有" icon={Share2} /></div>
    </Dialog>
  );
}

/** A list and a tooltip open on top of the window, and Escape closes only the topmost one. */
export const Form: Story = {
  render: () => <WithForm />,
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    await waitFor(() => expect(screen.getByRole('textbox', { name: '題名' })).toHaveFocus());
    if (!canPress) return;
    await withScreen(...COMPUTER, async () => {
      const isOnTop = (element: Element) => element.contains(document.elementFromPoint(...middle(element)));
      const year = screen.getByRole('combobox', { name: '年' });
      await userEvent.click(year);
      const list = (await screen.findByRole('listbox')).parentElement!; // with its arrows
      await waitFor(() => expect(Math.round(list.getBoundingClientRect().top - year.getBoundingClientRect().bottom)).toBe(4)); // in its place
      await expect(isOnTop(list)).toBe(true);
      const { left, bottom } = list.getBoundingClientRect();
      await expect(bottom).toBeGreaterThan(dialog.getBoundingClientRect().bottom + 20);
      await expect(list.contains(document.elementFromPoint(left + 20, bottom - 12))).toBe(true); // not cut
      await keys('{Escape}');
      await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
      await expect(dialog).toHaveAttribute('data-open');

      await keys('{Tab}');
      await waitFor(() => expect(button('共有')).toHaveFocus());
      const tip = await screen.findByText('共有', { ignore: 'button, [hidden]' });
      await waitFor(() => expect(tip).toHaveAttribute('data-open'));
      await expect(isOnTop(tip) || getComputedStyle(tip).pointerEvents === 'none').toBe(true);
      await keys('{Escape}');
      await waitFor(() => expect(screen.queryByText('共有', { ignore: 'button, [hidden]' })).toBeNull());
      await expect(dialog).toHaveAttribute('data-open');
      await keys('{Escape}');
      await closed();
    });
    await openIt(canvasElement);
  },
};

/** The page behind neither moves nor takes the focus, also under a fixed header with a high z-index. */
export const LongPage: Story = {
  decorators: [(Story) => (
    <div style={{ height: 3000 }}>
      <header style={{ position: 'fixed', insetBlockStart: 0, insetInline: 0, zIndex: 9999, height: 400, background: 'var(--ac-elevation-surface-raised)' }} />
      <div style={{ position: 'absolute', insetBlockStart: 1000, zIndex: 10000 }}><Story /></div>
    </div>
  )],
  play: async ({ canvasElement }) => {
    window.scrollTo(0, 700);
    const trigger = within(canvasElement).getByRole('button');
    const [scroll, left] = [window.scrollY, trigger.getBoundingClientRect().left];
    const [dialog] = await openIt(canvasElement);
    await expect(dialog.contains(document.elementFromPoint(...middle(dialog)))).toBe(true);
    if (canPress) {
      await keys('{Escape}');
      await closed();
      await openIt(canvasElement);
      const { page } = await import('vitest/browser');
      await page.elementLocator(document.querySelector('[role=dialog]')!.parentElement!).wheel({ delta: { y: 400 } });
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    await expect(window.scrollY).toBe(scroll);
    await expect(trigger.getBoundingClientRect().left).toBe(left);
  },
};

/** The software keyboard covers a part of the page. The window stays above it. */
export const SoftwareKeyboard: Story = {
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    const visible = window.visualViewport!, half = Math.round(window.innerHeight / 2);
    Object.defineProperty(visible, 'height', { configurable: true, value: half });
    visible.dispatchEvent(new Event('resize'));
    try {
      const { top, bottom } = dialog.getBoundingClientRect();
      await expect(bottom).toBeLessThanOrEqual(half - 16);
      await expect(top).toBeGreaterThanOrEqual(16);
    } finally {
      delete (visible as { height?: number }).height;
      visible.dispatchEvent(new Event('resize'));
    }
  },
};

/** 400ms in, 250ms out. With less motion it does not move, and only fades. Forced colors draw a line around it. */
export const MotionAndColors: Story = {
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    const style = getComputedStyle(dialog);
    const at = async (state: string, read: () => Promise<void>) => {
      dialog.setAttribute(state, '');
      await read();
      dialog.removeAttribute(state);
    };
    await expect(style.transitionDuration).toBe('0.4s');
    await at('data-ending-style', async () => { await expect(style.transitionDuration).toBe('0.25s'); });
    if (!canPress) return;
    await withMedia('prefers-reduced-motion', 'reduce', async () => {
      for (const state of ['data-starting-style', 'data-ending-style']) await at(state, async () => { await expect([style.transform, style.transitionDuration]).toEqual(['none', '0.1s']); });
    });
    await expect(style.outlineStyle).toBe('none');
    await withMedia('forced-colors', 'active', async () => { await expect([style.outlineStyle, style.outlineWidth]).toEqual(['solid', '1px']); });
  },
};
