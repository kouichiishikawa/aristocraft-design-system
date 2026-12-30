import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { realMotion } from '../../motion.testing';
import { Button } from '../Button/Button';
import { withMedia } from '../Dialog/overlay.testing';
import { bannersIn, partsOf } from './banner.testing';
import { Banner } from './Banner';

const meta = { title: 'Components/Banner/Behavior', component: Banner, args: { children: '' }, parameters: { layout: 'padded' } } satisfies Meta<typeof Banner>;
export default meta;
type Story = StoryObj<typeof meta>;

const onClosed = fn();
const TEXT = '明日の2:00〜4:00は、メンテナンスのため使えません。';
const canEmulate = import.meta.env.MODE === 'test';

/** One notice among other content, taken out when it has closed. */
function Page({ style, inside = (banner) => banner, last = false, margin = 0 }: { style: CSSProperties; inside?: (banner: ReactNode) => ReactNode; last?: boolean; margin?: number }) {
  const [open, setOpen] = useState(true);
  return (
    <section style={{ inlineSize: 600 }}>
      <div style={style} data-list>
        <p style={{ marginBlock: margin }}>前の中身</p>
        {inside(open && <Banner style={{ marginBlock: margin && 20 }} statusLabel="お知らせ" closeLabel="閉じる" onClose={() => { onClosed(); setOpen(false); }}>{TEXT}</Banner>)}
        {!last && <p data-next style={{ marginBlock: margin }}>次の中身</p>}
      </div>
      <p data-after style={{ margin: 0 }}>下の中身</p>
    </section>
  );
}
const topOf = (root: HTMLElement, name: string) => root.querySelector(`[${name}]`)!.getBoundingClientRect().top;
const closeButton = (root: HTMLElement) => within(root).getByRole('button', { name: '閉じる' });

const column = { display: 'flex', flexDirection: 'column', gap: 24 } as const;
const contents = (banner: ReactNode) => <div style={{ display: 'contents' }}><div style={{ display: 'contents' }}>{banner}</div></div>;

/**
 * The box shrinks together with the gap that goes away with it. At the last frame before it is taken out, the content below is
 * already where it stays, so nothing jumps, and nothing is left over.
 */
export const Closing: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 40 }}>
      <Page style={column} />
      <Page style={column} last />
      <Page style={column} inside={contents} />
      <Page style={{}} />
      <Page style={{}} margin={16} />
    </div>
  ),
  beforeEach: () => { onClosed.mockClear(); },
  play: async ({ canvasElement }) => {
    realMotion();
    let closed = 0;
    for (const page of canvasElement.querySelectorAll('section')) {
      const probe = page.querySelector('[data-next]') ? 'data-next' : 'data-after';
      const [banner] = bannersIn(page);
      const start = topOf(page, probe);
      await userEvent.click(closeButton(page));
      const animations = banner!.getAnimations();
      const [fade, move] = [150, 250].map((ms) => animations.filter((one) => one.effect!.getComputedTiming().duration === ms).length);
      await expect(fade).toBe(1);
      await expect(move).toBeGreaterThanOrEqual(1);
      for (const one of animations) { one.pause(); one.currentTime = 125; }
      const half = topOf(page, probe);
      await expect(onClosed).toHaveBeenCalledTimes(closed); // not before the end
      for (const one of animations) one.currentTime = (one.effect!.getComputedTiming().duration as number) - 0.01;
      const end = topOf(page, probe);
      await expect(start - half).toBeGreaterThan(10);
      await expect(half - end).toBeGreaterThan(5);
      for (const one of animations) one.play();
      await waitFor(() => expect(bannersIn(page)).toHaveLength(0));
      await expect(onClosed).toHaveBeenCalledTimes(++closed);
      await expect(Math.abs(topOf(page, probe) - end)).toBeLessThan(0.5);
    }
    // What is left is only the gap between the two others.
    const [first] = canvasElement.querySelectorAll<HTMLElement>('[data-list]');
    const [before, after] = [...first!.children].map((one) => one.getBoundingClientRect());
    await expect(after!.top - before!.bottom).toBe(24);
  },
};

/** A second press while it closes does nothing, and the focus stays on the button until the end. */
export const PressedTwice: Story = {
  render: () => <Page style={column} />,
  beforeEach: () => { onClosed.mockClear(); },
  play: async ({ canvasElement }) => {
    realMotion();
    const button = closeButton(canvasElement);
    button.focus();
    await userEvent.keyboard('{Enter}');
    const [banner] = bannersIn(canvasElement);
    const running = banner!.getAnimations();
    await userEvent.keyboard('{Enter}');
    await expect(banner!.getAnimations().every((one, i) => one === running[i])).toBe(true); // it goes on, and does not start again
    await expect(document.activeElement).toBe(button);
    await waitFor(() => expect(bannersIn(canvasElement)).toHaveLength(0));
    await new Promise((done) => setTimeout(done, 300));
    await expect(onClosed).toHaveBeenCalledTimes(1);
  },
};

/** Taken out by the page while it closes: `onClose` is not called for what is no longer there. */
export const TakenOut: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    return <><Button onClick={() => setOpen(false)}>外す</Button>{open && <Banner closeLabel="閉じる" onClose={onClosed}>{TEXT}</Banner>}</>;
  },
  beforeEach: () => { onClosed.mockClear(); },
  play: async ({ canvasElement }) => {
    realMotion();
    await userEvent.click(closeButton(canvasElement));
    await userEvent.click(within(canvasElement).getByRole('button', { name: '外す' }));
    await new Promise((done) => setTimeout(done, 400));
    await expect(onClosed).not.toHaveBeenCalled();
  },
};

export const LessMotion: Story = {
  render: () => <Page style={column} />,
  play: async ({ canvasElement }) => {
    if (!canEmulate) return;
    realMotion();
    await withMedia('prefers-reduced-motion', 'reduce', async () => {
      const [banner] = bannersIn(canvasElement);
      await userEvent.click(closeButton(canvasElement));
      await expect(banner!.getAnimations()).toEqual([]);
      await waitFor(() => expect(banner!.isConnected).toBe(false));
    });
  },
};

/** It draws nothing once closed, also when the page leaves it there. Another key is a new notice. */
export const LeftInThePage: Story = {
  render: function Render() {
    const [count, setCount] = useState(1);
    return <><Button onClick={() => setCount(count + 1)}>次を出す</Button><Banner key={count} closeLabel="閉じる" onClose={onClosed}>{count}件目</Banner></>;
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(closeButton(canvasElement));
    await waitFor(() => expect(bannersIn(canvasElement)).toHaveLength(0));
    await userEvent.click(within(canvasElement).getByRole('button', { name: '次を出す' }));
    await expect(within(canvasElement).getByText('2件目')).toBeVisible();
  },
};

/** The example of the documentation: the page moves the focus to what the user needs next. */
export const FocusAfterClosing: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    const heading = useRef<HTMLHeadingElement>(null);
    return (
      <div style={column}>
        {open && <Banner closeLabel="閉じる" onClose={() => { setOpen(false); heading.current?.focus(); }}>{TEXT}</Banner>}
        <h2 ref={heading} tabIndex={-1} style={{ margin: 0 }}>作品の一覧</h2>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    closeButton(canvasElement).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(bannersIn(canvasElement)).toHaveLength(0));
    await expect(document.activeElement).toBe(within(canvasElement).getByRole('heading'));
  },
};

/**
 * One that appears later. Its live region is there first and empty for screen readers, and the text comes into it a moment
 * later: a region that arrives together with its text may not be read. The text can be seen at once, and the buttons are outside.
 */
export const Announced: Story = {
  render: function Render() {
    const [shown, setShown] = useState(false);
    return (
      <div style={column}>
        <Button onClick={() => setShown(true)}>保存する</Button>
        {shown && <>
          <Banner status="success" statusLabel="完了" announce>保存しました。</Banner>
          <Banner status="error" statusLabel="エラー" title="公開できませんでした" announce actions={<Button size="sm">もう一度公開する</Button>}>通信を確認してください。</Banner>
          <Banner>はじめからある知らせと同じ。</Banner>
        </>}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '保存する' }));
    const banners = bannersIn(canvasElement);
    const regions = banners.map((one) => partsOf(one).words);
    await expect(regions.map((one) => one.getAttribute('role'))).toEqual(['status', 'alert', null]);
    await expect(regions.map((one) => one.firstElementChild!.getAttribute('aria-hidden'))).toEqual(['true', 'true', null]);
    await expect(canvas.getByText('保存しました。')).toBeVisible();
    await waitFor(() => expect(regions.map((one) => one.firstElementChild!.getAttribute('aria-hidden'))).toEqual([null, null, null]));
    await expect(regions[1]).toHaveTextContent('エラー: 公開できませんでした通信を確認してください。');
    await expect(canvas.getByRole('button', { name: 'もう一度公開する' }).closest('[role="alert"]')).toBeNull();
  },
};

export const ForcedColors: Story = {
  render: () => <Banner status="error" title="公開できませんでした" onClose={onClosed}>通信を確認してください。</Banner>,
  play: async ({ canvasElement }) => {
    if (!canEmulate) return;
    await withMedia('forced-colors', 'active', async () => {
      const { box, icon } = partsOf(bannersIn(canvasElement)[0]!);
      await expect([getComputedStyle(box).outlineStyle, getComputedStyle(box).outlineWidth]).toEqual(['solid', '1px']);
      await expect(getComputedStyle(icon).visibility).toBe('visible');
    });
  },
};
