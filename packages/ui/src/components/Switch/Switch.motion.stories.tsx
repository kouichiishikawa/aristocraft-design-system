import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { realMotion } from '../../motion.testing';
import { canPress, withReducedMotion } from '../Button/press.testing';
import { Switch } from './Switch';
import { expectOn, sidesOf, thumbOf } from './switch.testing';

const meta = {
  title: 'Components/Switch (Motion and direction)',
  component: Switch,
  args: { label: '音を出す' },
  decorators: [(Story) => <div style={{ maxWidth: 'var(--ac-dimension-size-6000)', padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  parameters: { docs: { description: { component: '切り替えると、丸が150msで横に滑る。動きを減らす設定では、すぐに切り替わる。右から左に書く言語では、文字とSwitchの側も、丸の動く向きも逆になる。' } } },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The thumb slides from one side to the other in 150ms, and the track changes its color in the same time. */
export const Slide: Story = {
  play: async ({ canvasElement }) => {
    realMotion();
    const control = within(canvasElement).getByRole('switch'), thumb = thumbOf(control);
    await expect(thumb.getAnimations()).toEqual([]); // nothing slides in when it appears
    await userEvent.click(control);
    const [slide] = thumb.getAnimations();
    slide!.pause();
    await expect(slide!.effect!.getComputedTiming().duration).toBe(150);
    slide!.currentTime = 0;
    await expect(Math.round(sidesOf(control)[0]!)).toBe(2);
    slide!.currentTime = 60;
    await expect(sidesOf(control)[0]).toBeGreaterThan(2);
    await expect(sidesOf(control)[0]).toBeLessThan(22);
    slide!.play();
    await waitFor(() => expect(sidesOf(control)).toEqual([22, 2, 2, 2]));
    await expect(getComputedStyle(control).transitionDuration).toBe('0.15s');
  },
};

export const ReducedMotion: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    realMotion();
    await withReducedMotion(async () => {
      const control = within(canvasElement).getByRole('switch');
      await userEvent.click(control);
      await expect(control.getAnimations({ subtree: true })).toEqual([]);
      await expectOn(control, true);
    });
  },
};

/** From right to left: the text is on the right, the switch on the left, and on is on the left. */
export const RightToLeft: Story = {
  render: (args) => <div dir="rtl"><Switch {...args} description="曲を小さな音で流す。" /></div>,
  play: async ({ canvasElement }) => {
    const control = within(canvasElement).getByRole('switch');
    await expect(control.getBoundingClientRect().right).toBeLessThan(within(canvasElement).getByText('音を出す').getBoundingClientRect().left);
    await expect(sidesOf(control)).toEqual([22, 2, 2, 2]);
    await userEvent.click(control);
    await expect(sidesOf(control)).toEqual([2, 22, 2, 2]);
    await expectOn(control, true);
  },
};

/** The HTML of a server shows the value before any script runs, and React takes it over without a change. */
export const ServerHtml: Story = {
  render: () => <div data-testid="server" />,
  play: async ({ canvasElement }) => {
    const host = within(canvasElement).getByTestId('server');
    const element = <Switch label="音を出す" defaultChecked />;
    host.innerHTML = renderToString(element);
    const control = within(host).getByRole('switch');
    await expectOn(control, true);
    const errors: unknown[] = [];
    const root: ReturnType<typeof createRoot> = hydrateRoot(host, element, { onRecoverableError: (error) => errors.push(error) });
    await waitFor(() => expect(Object.keys(control).some((key) => key.startsWith('__reactFiber'))).toBe(true));
    await expect(errors).toEqual([]);
    await userEvent.click(control);
    await expectOn(within(host).getByRole('switch'), false);
    root.unmount();
  },
};
