import type { Meta, StoryObj } from '@storybook/react-vite';
import { Headphones, Pause, Share2, SkipBack, SkipForward } from 'lucide-react';
import { createRef } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { canPress, withReducedMotion } from '../Button/press.testing';
import { IconButton } from '../IconButton/IconButton';
import { Link } from '../Link/Link';
import { Select } from '../Select/Select';
import { Tooltip, TooltipProvider } from './Tooltip';
import { gone, hover, moveTo, neverShown, shown, tab, tap } from './tooltip.testing';

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--ac-dimension-space-200)' } as const;
const sides = ['top', 'right', 'bottom', 'left'] as const;

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  args: { content: 'PDF、2.4MB', children: <Button>資料をダウンロード</Button> },
  argTypes: { children: { control: false }, side: { control: 'radio', options: sides } },
  // Room for the box on every side. Less on a narrow screen, so that the button keeps its width.
  decorators: [(Story) => <div style={{ padding: '64px min(160px, 21vw)' }}><Story /></div>],
  parameters: {
    docs: {
      description: {
        component:
          'マウスを乗せたときと、キーボードで選んだときに出る短い補足。タッチでは出ないので、読まないと困ることは書かない。IconButtonの名前は自動で出るので、囲まなくてよい。',
      },
    },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The keyboard shows it at once, Escape takes it away, and the focus stays on the button. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: '資料をダウンロード' });
    await expect(button).toHaveAccessibleDescription('PDF、2.4MB'); // also before it is shown
    await tab();
    const tip = await shown('PDF、2.4MB');
    const [box, anchor, style] = [tip.getBoundingClientRect(), button.getBoundingClientRect(), getComputedStyle(tip)];
    await expect(box.height).toBe(24);
    await expect(anchor.top - box.bottom).toBeCloseTo(8, 0);
    await expect(box.left + box.width / 2).toBeCloseTo(anchor.left + anchor.width / 2, 0);
    await expect([style.fontSize, style.borderTopLeftRadius, style.boxShadow]).toEqual(['12px', '8px', 'none']);
    await userEvent.keyboard('{Escape}');
    await gone('PDF、2.4MB');
    await expect(button).toHaveFocus();
    // Shown again for the picture of the story
    button.blur();
    await tab();
    await shown('PDF、2.4MB');
  },
};

export const Dark: Story = { ...Default, globals: { theme: 'dark' } };

export const Sides: Story = {
  render: () => (
    <div style={{ ...row, gap: 160 }}>
      {sides.map((side) => <IconButton key={side} label={side} icon={Share2} tooltip={side} />)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const side of sides) {
      const button = within(canvasElement).getByRole('button', { name: side });
      await tab();
      const [tip, anchor] = [(await shown(side)).getBoundingClientRect(), button.getBoundingClientRect()];
      const space = { top: anchor.top - tip.bottom, right: tip.left - anchor.right, bottom: tip.top - anchor.bottom, left: anchor.left - tip.right };
      await expect(space[side]).toBeCloseTo(8, 0);
    }
  },
};

/** At the top edge there is no room above, so it comes out below. */
export const NoRoom: Story = {
  decorators: [(Story) => <div style={{ position: 'fixed', insetBlockStart: 0, insetInlineStart: 0 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    await tab();
    const [tip, anchor] = [await shown('PDF、2.4MB'), within(canvasElement).getByRole('button').getBoundingClientRect()];
    await expect(tip).toHaveAttribute('data-side', 'bottom');
    await expect(tip.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
    await expect(tip.getBoundingClientRect().top).toBeGreaterThan(anchor.bottom);
  },
};

/** 240px at most, then it wraps, also inside a long word. */
export const LongText: Story = {
  args: { content: 'この作品の音を、ページの下のプレーヤーで続けて流します。', children: <Button iconBefore={Headphones}>聴く</Button> },
  play: async ({ args }) => {
    await tab();
    const { width, height } = (await shown(args.content)).getBoundingClientRect();
    await expect(width).toBeLessThanOrEqual(240);
    await expect(height).toBeGreaterThan(24);
  },
};

const noop = fn();
/** The mouse waits 0.6 seconds, can go onto the box (WCAG 2.2, 1.4.13), and a press takes it away. A finger never shows it. */
export const Pointer: Story = {
  args: { children: <Button onClick={noop}>資料をダウンロード</Button> },
  play: async ({ args, canvasElement }) => {
    if (!canPress) return;
    noop.mockClear();
    const button = within(canvasElement).getByRole('button');
    await tap(button);
    await neverShown(args.content);
    await expect(noop).toHaveBeenCalledTimes(1);
    button.blur();
    await hover(document.body); // the finger left the pointer on the button

    let entered = 0;
    button.addEventListener('mouseenter', () => { entered = performance.now(); }, { once: true });
    await hover(button);
    const tip = await shown(args.content);
    await expect(performance.now() - entered).toBeGreaterThan(550);
    await moveTo(button.getBoundingClientRect(), tip.getBoundingClientRect());
    await expect(tip.matches(':hover')).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(tip).toHaveAttribute('data-open');

    await hover(document.body); // off the button and the box
    await gone(args.content);
    await hover(button);
    await shown(args.content);
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }));
    await userEvent.click(button);
    await gone(args.content);
    await expect(noop).toHaveBeenCalledTimes(2);
  },
};

/** In a TooltipProvider the next name comes at once, without the motion. */
export const Toolbar: Story = {
  render: () => (
    <TooltipProvider>
      <div role="toolbar" aria-label="再生の操作" style={row}>
        <IconButton label="前の曲" icon={SkipBack} />
        <IconButton label="一時停止" icon={Pause} />
        <IconButton label="次の曲" icon={SkipForward} />
      </div>
    </TooltipProvider>
  ),
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    const [back, pause] = within(canvasElement).getAllByRole('button');
    await hover(back!);
    await shown('前の曲');
    await hover(pause!);
    await expect(await shown('一時停止')).toHaveAttribute('data-instant', 'delay');
    await gone('前の曲');
  },
};

/** Above a fixed header and an open list. */
export const OnTop: Story = {
  args: { side: 'bottom' },
  render: (args) => (
    <>
      <div style={{ position: 'fixed', inset: 0, zIndex: 9999, pointerEvents: 'none', background: 'var(--ac-elevation-surface-sunken)', opacity: 0.5 }} />
      <Tooltip {...args} />
      <Select label="作品の年" options={[{ value: '2026', label: '2026年' }]} />
    </>
  ),
  play: async ({ args }) => {
    await tab();
    const tip = await shown(args.content);
    const { left, top, width, height } = tip.getBoundingClientRect();
    await expect(document.elementFromPoint(left + width / 2, top + height / 2)).toBe(tip);
  },
};

const ref = createRef<HTMLAnchorElement>();
const onFocus = fn();
/** The element keeps its own id, class, ref, handlers and description. */
export const OnLink: Story = {
  args: {
    content: '外部のサイト',
    children: <Link href="#works" id="works-link" className="mine" ref={ref} onFocus={onFocus} aria-describedby="note">制作事例</Link>,
  },
  render: (args) => <p><Tooltip {...args} /> <span id="note">2026年まで</span></p>,
  play: async ({ canvasElement }) => {
    onFocus.mockClear();
    const link = within(canvasElement).getByRole('link', { name: '制作事例' });
    await expect(link).toHaveAccessibleDescription('2026年まで 外部のサイト');
    await expect(link).toHaveAttribute('id', 'works-link');
    await expect(link).toHaveClass('mine');
    await expect(ref.current).toBe(link);
    await tab();
    await shown('外部のサイト');
    await expect(onFocus).toHaveBeenCalledTimes(1);
  },
};

/** The setting to reduce motion leaves only a short fade. */
export const ReducedMotion: Story = {
  play: async ({ args }) => {
    if (!canPress) return;
    await withReducedMotion(async () => {
      await tab();
      const tip = await shown(args.content);
      tip.setAttribute('data-starting-style', '');
      await expect([getComputedStyle(tip).translate, getComputedStyle(tip).transitionDuration]).toEqual(['none', '0.1s']);
      tip.removeAttribute('data-starting-style');
    });
  },
};
