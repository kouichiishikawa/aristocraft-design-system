import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { toast } from './toast';
import { announced, box, boxes, buttonIn, drawn, gone, isOnTop, rect, region, shown, withClock } from './toast.testing';
import { ToastRegion } from './ToastRegion';
import { realMotion } from '../../motion.testing';
import { Button } from '../Button/Button';
import { canPress, settled, withReducedMotion } from '../Button/press.testing';
import { Dialog } from '../Dialog/Dialog';
import { keys, middle, swipe } from '../Dialog/overlay.testing';

const undo = fn();
const action = { label: '元に戻す', onClick: undo };

const meta = {
  title: 'Components/Toast/Behavior',
  component: ToastRegion,
  args: { label: '通知', closeLabel: '閉じる' },
  render: (args) => <><Button>前のボタン</Button><ToastRegion {...args} /></>,
  decorators: [(Story) => <div style={{ minHeight: 320 }}><Story /></div>],
  parameters: { docs: { story: { inline: false, height: '360px' } } },
  beforeEach: () => { undo.mockClear(); },
} satisfies Meta<typeof ToastRegion>;

export default meta;
type Story = StoryObj<typeof meta>;

function settleable<Value>() {
  let resolve!: (value: Value) => void, reject!: (reason: Error) => void;
  const promise = new Promise<Value>((onResolve, onReject) => { resolve = onResolve; reject = onReject; });
  return { promise, resolve, reject };
}

const texts = () => boxes().map((element) => element.querySelector('p')!.textContent);

/** 5 seconds. With a button, as an error and while loading: until someone closes it. */
export const Time: Story = {
  play: async () => {
    if (!canPress) return;
    await withClock(async (pass) => {
      toast('ふつう');
      toast.success('成功');
      await pass(4900);
      await expect(texts()).toEqual(['成功', 'ふつう']);
      await pass(200);
      await expect(texts()).toEqual([]);

      toast('ボタン付き', { action });
      toast.error('エラー');
      toast.promise(new Promise(() => {}), { loading: '処理中', success: '', error: '' });
      await pass(60_000);
      await expect(texts()).toEqual(['処理中', 'エラー', 'ボタン付き']);
    });
  },
};

/** The time stands still while the mouse is on it, while the keyboard is in it, and while another window is in front. */
export const TimeStops: Story = {
  play: async () => {
    if (!canPress) return;
    await withClock(async (pass) => {
      const mouse = (type: string) => region().dispatchEvent(new MouseEvent(type, { bubbles: true, relatedTarget: document.body }));
      const waits: [start: () => void, end: () => void][] = [
        [() => mouse('mouseover'), () => mouse('mouseout')],
        [() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F6' })), () => (document.activeElement as HTMLElement).blur()],
        [() => window.dispatchEvent(new FocusEvent('blur')), () => window.dispatchEvent(new FocusEvent('focus'))],
      ];
      for (const [index, [start, end]] of waits.entries()) {
        const text = `${index}`;
        toast(text);
        await pass(3000);
        start();
        await pass(60_000);
        await expect(texts()).toEqual([text]);
        end();
        await pass(1500);
        await expect(texts()).toEqual([text]);
        await pass(1000);
        await expect(texts()).toEqual([]);
        await pass(1000);
      }
    });
  },
};

/** Done goes after 5 seconds, a failure stays. Nothing of the first state is left over, and both are read. */
export const PromiseResults: Story = {
  play: async () => {
    if (!canPress) return;
    await withClock(async (pass) => {
      const result = settleable<number>();
      const promise = toast.promise(result.promise, { loading: { message: '送っています。', description: '3件' }, success: (count) => `${count}件送りました。`, error: '' });
      await pass(10_000);
      const element = box('送っています。');
      await expect(announced()[0]).toEqual([]); // read a while ago
      result.resolve(3);
      await expect(await promise).toBe(3);
      await pass(100);
      await expect(box('3件送りました。')).toBe(element);
      await expect(within(element).queryByText('3件')).toBeNull();
      await expect(announced()[0]).toEqual(['3件送りました。']);
      await pass(5000);
      await expect(texts()).toEqual([]);

      const failure = settleable<number>();
      const failed = toast.promise(failure.promise, { loading: '送っています。', success: '', error: (reason) => ({ message: (reason as Error).message, action }) });
      await pass(100);
      failure.reject(new Error('送れませんでした。'));
      await expect(failed).rejects.toThrow('送れませんでした。');
      await pass(60_000);
      await expect(texts()).toEqual(['送れませんでした。']);
      buttonIn(box('送れませんでした。'), '元に戻す');
    });
  },
};

/** F6 goes to the newest one, Tab to its buttons, Escape closes it. After the last one, the focus is back where it was. */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    const before = within(canvasElement).getByRole('button');
    before.focus();
    toast('1つ目です。', { action });
    toast('2つ目です。', { action });
    const second = await shown('2つ目です。'), first = box('1つ目です。');
    await expect(before).toHaveFocus();
    await keys('{F6}');
    await waitFor(() => expect(second).toHaveFocus());
    await expect(getComputedStyle(second).outlineStyle).toBe('solid');
    await keys('{F6}'); // no second start
    await keys('{Tab}');
    await expect(buttonIn(second, '元に戻す')).toHaveFocus();
    await keys('{Tab}');
    await expect(buttonIn(second, '閉じる')).toHaveFocus();
    await keys('{Escape}');
    await waitFor(() => expect(first).toHaveFocus());
    await keys('{Escape}');
    await waitFor(() => expect(before).toHaveFocus());

    toast.error('エラーです。');
    await shown('エラーです。');
    await keys('{F6}');
    await waitFor(() => expect(box('エラーです。')).toHaveFocus());
    await keys('{Shift>}{Tab}{/Shift}');
    await waitFor(() => expect(before).toHaveFocus());
    await expect(texts()).toEqual(['エラーです。']);

    // It would take the result away, so a loading one stays.
    toast.promise(new Promise(() => {}), { loading: '処理中です。', success: '', error: '' });
    const loading = await shown('処理中です。');
    await keys('{F6}');
    await waitFor(() => expect(loading).toHaveFocus());
    await keys('{Escape}');
    await drawn();
    await expect(texts()).toEqual(['処理中です。', 'エラーです。']);
  },
};

/** The button closes the toast and does its work, and the × only closes it. The focus stays where it was. */
export const Press: Story = {
  play: async ({ canvasElement }) => {
    const before = within(canvasElement).getByRole('button');
    before.focus();
    for (const [name, calls] of [['閉じる', 0], ['元に戻す', 1]] as const) {
      toast('押します。', { action });
      await userEvent.click(buttonIn(await shown('押します。'), name));
      await gone('押します。');
      await expect(undo).toHaveBeenCalledTimes(calls);
      await expect(before).toHaveFocus();
    }
  },
};

/** With the mouse on it, the stack opens, and each one has its own height. */
export const Expand: Story = {
  play: async () => {
    toast('1つ目です。', { description: '2行あります。', action });
    toast('2つ目です。', { action });
    toast('3つ目です。', { action });
    toast('4つ目です。', { action });
    const front = await shown('4つ目です。');
    await expect(boxes().map((element) => Math.round(element.offsetHeight))).toEqual([48, 48, 48, 48]);
    await userEvent.hover(front);
    await waitFor(() => expect(front).toHaveAttribute('data-expanded'));
    await settled(region());
    const [a, b, c] = boxes().map(rect);
    await expect([a!.top - b!.bottom, b!.top - c!.bottom].map(Math.round)).toEqual([8, 8]);
    await userEvent.click(buttonIn(front, '閉じる'));
    await gone('4つ目です。');
    // The oldest one is back.
    await waitFor(() => expect(getComputedStyle(box('1つ目です。')).opacity).toBe('1'));
    await expect(box('1つ目です。')).not.toHaveAttribute('inert');
    await waitFor(() => expect(rect(box('1つ目です。')).height).toBe(72));
  },
};

/** Down, left and right close it. A short way, up, and a loading one: it stays. */
export const Swipe: Story = {
  play: async () => {
    if (!canPress) return;
    for (const [x, y] of [[0, 60], [-90, 0], [90, 0]] as const) {
      toast('払います。', { action });
      const [left, top] = middle((await shown('払います。')).querySelector('p')!);
      await swipe([left, top], [left + x, top + y]);
      await gone('払います。');
    }
    toast('残ります。', { action });
    const element = await shown('残ります。'), start = middle(element.querySelector('p')!);
    await swipe(start, [start[0], start[1] + 20]);
    await swipe(start, [start[0], start[1] - 80]);
    await expect(boxes()).toEqual([element]);
    await waitFor(() => expect(middle(element.querySelector('p')!)[1]).toBeCloseTo(start[1], 0));
    toast.close();
    await gone('残ります。');
    toast.promise(new Promise(() => {}), { loading: '処理しています。', success: '', error: '' });
    const loading = middle((await shown('処理しています。')).querySelector('p')!);
    await swipe(loading, [loading[0], loading[1] + 80]);
    await expect(texts()).toEqual(['処理しています。']);
  },
};

/** A finger opens the stack. Then the buttons of each one work, and a touch elsewhere closes the stack again. */
export const Touch: Story = {
  play: async () => {
    if (!canPress) return;
    toast('1つ目です。', { action });
    toast('2つ目です。', { action });
    const front = await shown('2つ目です。');
    const tap = (element: Element) => swipe(middle(element), middle(element), { steps: 0 });
    await tap(front.querySelector('p')!);
    await waitFor(() => expect(front).toHaveAttribute('data-expanded'));
    await swipe([10, 200], [10, 200], { steps: 0 });
    await waitFor(() => expect(front).not.toHaveAttribute('data-expanded'));
    await tap(front.querySelector('p')!);
    await waitFor(() => expect(isOnTop(buttonIn(box('1つ目です。'), '元に戻す'))).toBe(true));
    await tap(buttonIn(box('1つ目です。'), '元に戻す'));
    await waitFor(() => expect(undo).toHaveBeenCalledOnce());
    await expect(texts()).toEqual(['2つ目です。']);
  },
};

/** Above an open Dialog, pressed with the mouse and the keyboard, without closing the Dialog. */
export const OverDialog: Story = {
  render: (args) => <><Dialog title="設定" closeLabel="閉じる" trigger={<Button>設定を開く</Button>} actions={<Button variant="primary" onClick={() => toast('保存しました。', { action })}>保存する</Button>}><p>内容です。</p></Dialog><ToastRegion {...args} /></>,
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await userEvent.click(within(canvasElement).getByRole('button'));
    const dialog = await screen.findByRole('dialog', { name: '設定' });
    await waitFor(() => expect(dialog).not.toHaveAttribute('data-starting-style'));
    await userEvent.click(within(dialog).getByRole('button', { name: '保存する' }));
    let button = buttonIn(await shown('保存しました。'), '元に戻す');
    await waitFor(() => expect(isOnTop(button)).toBe(true));
    await expect(button.closest('[aria-hidden=true], [inert]')).toBeNull();
    const { userEvent: real } = await import('vitest/browser');
    await real.click(button);
    await expect(undo).toHaveBeenCalledOnce();
    await gone('保存しました。');
    await expect(dialog).toBeVisible();

    toast('もう一度保存しました。', { action });
    button = buttonIn(await shown('もう一度保存しました。'), '元に戻す');
    await keys('{F6}');
    await waitFor(() => expect(box('もう一度保存しました。')).toHaveFocus());
    await keys('{Tab}');
    await expect(button).toHaveFocus();
    await keys('{Escape}');
    await gone('もう一度保存しました。');
    await expect(dialog).toBeVisible();
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await keys('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '設定' })).toBeNull());
  },
};

/** With less motion nothing moves: it fades. */
export const ReducedMotion: Story = {
  play: async () => {
    if (!canPress) return;
    realMotion();
    await withReducedMotion(async () => {
      toast('動きません。', { action });
      await drawn();
      const element = box('動きません。'), { top } = rect(element);
      await expect(getComputedStyle(element).transitionProperty).toBe('opacity');
      await waitFor(() => expect(getComputedStyle(element).opacity).toBe('1'));
      await expect(rect(element).top).toBeCloseTo(top, 1);
      toast.close();
      await drawn();
      await expect(rect(element).top).toBeCloseTo(top, 1);
      await gone('動きません。');
    });
  },
};
