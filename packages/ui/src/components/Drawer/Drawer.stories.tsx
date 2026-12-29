import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { canPress, press } from '../Button/press.testing';
import { Dialog } from '../Dialog/Dialog';
import { DialogClose } from '../Dialog/DialogClose';
import { Link } from '../Link/Link';
import { closed, drag, keys, middle, opened, swipe, withMedia, withScreen } from '../Dialog/overlay.testing';
import { TextArea } from '../TextArea/TextArea';
import { Drawer } from './Drawer';

const onOpenChange = fn();
const COMPUTER = [1024, 768] as const, PHONE = [375, 667] as const;

const meta = {
  title: 'Components/Drawer',
  component: Drawer,
  args: {
    title: '絞り込み',
    children: '作品の種類と年で、一覧を絞り込みます。',
    trigger: <Button>絞り込む</Button>,
    closeLabel: '閉じる',
    actions: <><DialogClose><Button>キャンセル</Button></DialogClose><DialogClose><Button variant="primary">適用する</Button></DialogClose></>,
    onOpenChange,
  },
  argTypes: { trigger: { control: false }, actions: { control: false }, initialFocus: { control: false }, side: { control: 'radio', options: ['bottom', 'right'] } },
  beforeEach: () => { onOpenChange.mockClear(); },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'ページの下か右の端から出る面。指で払っても閉じられる。中身（`children`）とボタン（`actions`）は、何でも入れられる。押すと閉じるボタンは `DialogClose` で囲む。実行するかやめるかを聞くときは、Dialogの `variant="confirmation"` を使う。',
      },
    },
  },
  decorators: [(Story) => <div style={{ padding: 24 }}><Story /></div>],
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

const button = (name: string) => screen.getByRole('button', { name });
async function openIt(canvasElement: HTMLElement) {
  const trigger = within(canvasElement).getAllByRole('button')[0]!;
  trigger.focus();
  await userEvent.keyboard('{Enter}');
  return [await opened(), trigger] as const;
}
const corners = (element: Element) => {
  const s = getComputedStyle(element);
  return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map((r) => r !== '0px');
};
const pause = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
/** After a swipe the content glides on, also from a new `scrollTop`. The next finger must not land before that has ended. */
const still = async (body: HTMLElement) => {
  for (let last = NaN; last !== body.scrollTop; ) {
    last = body.scrollTop;
    await pause(100);
    await new Promise(requestAnimationFrame);
  }
};

/** As high as its content. The focus goes to the drawer, stays in it, and comes back. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    if (canPress) {
      await withScreen(...COMPUTER, async () => {
        const [dialog, trigger] = await openIt(canvasElement);
        await expect(dialog).toHaveAccessibleName('絞り込み');
        await expect(dialog).toHaveFocus();
        const box = dialog.getBoundingClientRect();
        await expect([box.left, box.right, box.bottom]).toEqual([8, 1016, 760]);
        await expect(box.height).toBeLessThan(250);
        await expect(corners(dialog)).toEqual([true, true, true, true]);
        for (const name of ['閉じる', 'キャンセル', '適用する', '閉じる']) {
          await keys('{Tab}');
          await waitFor(() => expect(button(name)).toHaveFocus());
        }
        await keys('{Escape}');
        await closed();
        await expect(trigger).toHaveFocus();
        await openIt(canvasElement);
        await userEvent.click(button('閉じる'));
        await closed();
        await openIt(canvasElement);
        await (await press(8, 8))();
        await closed();
        await expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false, true, false, true, false]);
      });
    }
    await openIt(canvasElement);
  },
};

export const Dark: Story = { globals: { theme: 'dark' }, play: async ({ canvasElement }) => { await openIt(canvasElement); } };

/** 400px, as high as the screen, with the buttons at its end. 48px of the page stay in view on a phone. */
export const Right: Story = {
  args: { side: 'right' },
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    await expect(corners(dialog)).toEqual([true, true, true, true]);
    if (!canPress) return;
    const box = () => { const { left, right, top, bottom } = dialog.getBoundingClientRect(); return [left, right, top, bottom]; };
    await withScreen(...COMPUTER, async () => {
      await expect(box()).toEqual([616, 1016, 8, 760]);
      await expect(760 - button('適用する').getBoundingClientRect().bottom).toBe(24);
    });
    await withScreen(...PHONE, async () => { await expect(box()).toEqual([48, 367, 8, 659]); });
  },
};

/** Down closes the bottom one: far and slow, or short and fast. Up, sideways and a short slow pull do not. */
export const SwipeDown: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const [dialog] = await openIt(canvasElement);
      const { top, height } = dialog.getBoundingClientRect(), start = [120, top + 20] as const;
      await swipe(start, [120, top - 120], { at: async () => {
        // It gives a little, as a whole.
        const box = dialog.getBoundingClientRect();
        await expect([box.height, box.top < top, box.top > top - 48]).toEqual([height, true, true]);
      } });
      await swipe(start, [320, top + 20]);
      await swipe(start, [120, top + 80], { ms: 60 });
      await pause();
      await expect(dialog).toHaveAttribute('data-open');
      await expect(dialog.getBoundingClientRect().top).toBe(top);

      const backdrop = document.querySelector('[class*=backdrop]')!;
      await swipe(start, [120, top + 20 + height * 0.8], { ms: 60, at: async () => {
        await expect(dialog.getBoundingClientRect().top).toBeGreaterThan(top + height / 2);
        await expect(Number(getComputedStyle(backdrop).opacity)).toBeLessThan(0.5);
      } });
      await closed();
      await openIt(canvasElement);
      await swipe(start, [120, top + 80], { steps: 5, ms: 10 }); // as far as the slow pull above
      await closed();
    });
  },
};

/** The mouse moves it by the title. On the content it selects the text, as on every page. */
export const SwipeWithMouse: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(...COMPUTER, async () => {
      const [dialog] = await openIt(canvasElement);
      const { top, height } = dialog.getBoundingClientRect(), text = within(dialog).getByText(/^作品の種類/).getBoundingClientRect();
      await drag([text.left + 2, text.top + 14], [text.left + 120, text.top + 14 + height * 0.7]);
      await pause();
      await expect(dialog).toHaveAttribute('data-open');
      await expect(dialog.getBoundingClientRect().top).toBe(top);
      await expect(String(getSelection())).not.toBe('');
      getSelection()?.removeAllRanges();
      await drag([300, top + 40], [300, top + 40 + height * 0.7]);
      await closed();
    });
  },
};

export const SwipeRight: Story = {
  args: { side: 'right' },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const [dialog] = await openIt(canvasElement);
      await swipe([200, 300], [200, 560]);
      await swipe([300, 300], [100, 300]);
      await pause();
      await expect(dialog).toHaveAttribute('data-open');
      await expect(dialog.getBoundingClientRect().left).toBe(48);
      await swipe([100, 300], [340, 300]);
      await closed();
    });
  },
};

const lines = Array.from({ length: 40 }, (_, i) => <p key={i}>{i + 1}. この文は、中身が長いときの見え方を確認するための例です。</p>);
const shownLines = (dialog: HTMLElement) => [...dialog.querySelectorAll('[class*=line]')].map((line) => getComputedStyle(line).visibility === 'visible');

/** 48px of the page stay in view. A finger on the content scrolls it, and never closes the drawer from the middle of it. */
export const LongContent: Story = {
  args: { children: lines },
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const body = await within(dialog).findByRole('group', { name: '絞り込み' });
      await expect(dialog.getBoundingClientRect().top).toBe(48);
      await waitFor(() => expect(shownLines(dialog)).toEqual([false, true]));
      const place = button('適用する').getBoundingClientRect().top;
      await swipe([120, 450], [120, 250]);
      await waitFor(() => expect(body.scrollTop).toBeGreaterThan(50));
      await expect(shownLines(dialog)).toEqual([true, true]);
      await still(body);
      body.scrollTop = 600;
      await swipe([120, 250], [120, 480], { at: async () => {
        await waitFor(() => expect(body.scrollTop).toBeLessThan(550));
        await expect(body.scrollTop).toBeGreaterThan(0);
      } });
      await still(body);
      await expect(dialog).toHaveAttribute('data-open');
      // Back to the top in one pull, and on: it stops there.
      body.scrollTop = 60;
      await swipe([120, 250], [120, 480]);
      await pause();
      await expect(body.scrollTop).toBe(0);
      await expect(dialog).toHaveAttribute('data-open');
      await expect(button('適用する').getBoundingClientRect().top).toBe(place);
    });
  },
};

/** The same on the right: scrolling up and down does not move it. */
export const LongContentRight: Story = {
  args: { side: 'right', children: lines },
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    if (!canPress) return;
    await withScreen(...PHONE, async () => {
      const body = await within(dialog).findByRole('group', { name: '絞り込み' });
      await swipe([200, 500], [215, 200]);
      await waitFor(() => expect(body.scrollTop).toBeGreaterThan(50));
      await still(body);
      await expect([dialog.hasAttribute('data-open'), dialog.getBoundingClientRect().left]).toEqual([true, 48]);
      await swipe([100, 300], [340, 305]);
      await closed();
    });
    await openIt(canvasElement);
  },
};

/** A menu: no buttons, so the content ends at the padding. */
export const Menu: Story = {
  args: {
    side: 'right', title: 'メニュー', actions: undefined, trigger: <Button>メニュー</Button>,
    children: <nav aria-label="メニュー"><ul style={{ display: 'grid', gap: 16, margin: 0, padding: 0, listStyle: 'none' }}>{['制作事例', '音楽', 'お問い合わせ'].map((x) => <li key={x}><Link href="#" variant="standalone">{x}</Link></li>)}</ul></nav>,
  },
  play: async ({ canvasElement }) => {
    const [dialog] = await openIt(canvasElement);
    await expect(within(dialog).getAllByRole('link')).toHaveLength(3);
  },
};

function WithDraft() {
  const [open, setOpen] = useState(false), [asks, setAsks] = useState(false), [text, setText] = useState('');
  const close = () => { setAsks(false); setOpen(false); setText(''); };
  return (
    <Drawer
      title="感想を書く" closeLabel="閉じる" trigger={<Button>感想を書く</Button>} open={open}
      onOpenChange={(next) => (!next && text ? setAsks(true) : setOpen(next))}
      actions={<Button variant="primary" onClick={close}>送信する</Button>}
    >
      <TextArea label="感想" value={text} onValueChange={setText} />
      <Dialog
        variant="confirmation" title="書いた内容を破棄しますか" open={asks} onOpenChange={setAsks}
        actions={<><DialogClose><Button>キャンセル</Button></DialogClose><Button variant="danger" onClick={close}>破棄する</Button></>}
      >
        破棄した内容は、元に戻せません。
      </Dialog>
    </Drawer>
  );
}

/** A question before something is lost, also after a swipe. It lies on top, and the drawer is still there after cancel. */
export const AsksBeforeClosing: Story = {
  render: () => <WithDraft />,
  play: async ({ canvasElement }) => {
    const [drawer] = await openIt(canvasElement);
    await userEvent.type(screen.getByRole('textbox', { name: '感想' }), 'よかった');
    if (canPress) {
      await withScreen(...PHONE, async () => {
        const { top } = drawer.getBoundingClientRect();
        await swipe([120, top + 20], [120, top + 300]);
        const question = await opened('alertdialog');
        await waitFor(() => expect(button('キャンセル')).toHaveFocus());
        await expect(question.contains(document.elementFromPoint(...middle(question)))).toBe(true);
        await keys('{Escape}');
        await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
        await waitFor(() => expect(drawer.getBoundingClientRect().top).toBe(top));
        await expect(screen.getByRole('textbox', { name: '感想' })).toHaveValue('よかった');
      });
    }
    await userEvent.click(button('閉じる'));
    await opened('alertdialog');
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
    await at('data-ending-style', async () => { await expect([style.transitionDuration, new DOMMatrix(style.transform).f]).toEqual(['0.25s', dialog.offsetHeight + 8]); });
    if (!canPress) return;
    await withMedia('prefers-reduced-motion', 'reduce', async () => {
      for (const state of ['data-starting-style', 'data-ending-style']) await at(state, async () => { await expect([new DOMMatrix(style.transform).isIdentity, style.opacity, style.transitionDuration]).toEqual([true, '0', '0.1s']); });
    });
    await withMedia('forced-colors', 'active', async () => { await expect([style.outlineStyle, style.outlineWidth]).toEqual(['solid', '1px']); });
  },
};
