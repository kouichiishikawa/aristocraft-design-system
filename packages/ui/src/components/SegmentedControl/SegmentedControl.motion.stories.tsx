import type { Meta, StoryObj } from '@storybook/react-vite';
import { Monitor, Moon, Sun } from 'lucide-react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { canPress, press, withReducedMotion } from '../Button/press.testing';
import { gone, shown, tab } from '../Tooltip/tooltip.testing';
import { expectAtRest, expectChosen, radiosOf, slideAt, surfaceOf } from './segmented.testing';
import { SegmentedControl } from './SegmentedControl';

const themes = [
  { value: 'light', label: 'ライト', icon: Sun },
  { value: 'dark', label: 'ダーク', icon: Moon },
  { value: 'system', label: '自動', icon: Monitor },
];

const meta = {
  title: 'Components/SegmentedControl (Motion and names)',
  component: SegmentedControl,
  args: { label: 'テーマ', options: themes },
  decorators: [(Story) => <div style={{ padding: '64px 96px' }}><Story /></div>],
  parameters: { docs: { description: { component: '切り替えると、白い面が前の項目から横に滑る。動きを減らす設定では滑らない。アイコンだけの項目は、名前がTooltipに出る。' } } },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof SegmentedControl>; // not of meta: the options are a union

/** From the old option to the new one. A change in the middle goes on from where the surface is. */
export const Slide: Story = {
  play: async ({ canvasElement }) => {
    const [light, dark, system] = radiosOf(canvasElement) as [HTMLElement, HTMLElement, HTMLElement];
    const edges = ({ left, right }: DOMRect) => [Math.round(left), Math.round(right)];
    await expect(surfaceOf(light).getAnimations()).toEqual([]); // nothing slides in when it appears
    await userEvent.click(system);
    await expect(edges(slideAt(system, 0))).toEqual(edges(light.getBoundingClientRect()));
    const middle = edges(slideAt(system, 0.5));
    await expect(middle[0]).toBeGreaterThan(light.getBoundingClientRect().left);
    await expect(middle[0]).toBeLessThan(system.getBoundingClientRect().left);
    await userEvent.click(dark);
    await expect(edges(slideAt(dark, 0))).toEqual(middle);
    surfaceOf(dark).getAnimations()[0]!.play();
    await expectAtRest(dark);
    // Later changes of width: the surface needs no measuring.
    canvasElement.style.fontSize = '200%';
    dark.querySelector('span:last-child')!.textContent = 'とても暗い画面';
    await expectAtRest(dark);
  },
};

/** From right to left: the arrows follow the eye. */
export const RightToLeft: Story = {
  render: (args) => <div dir="rtl"><SegmentedControl {...args} /></div>,
  play: async ({ canvasElement }) => {
    const [light, dark] = radiosOf(canvasElement) as [HTMLElement, HTMLElement];
    await expect(dark.getBoundingClientRect().right).toBeLessThanOrEqual(light.getBoundingClientRect().left);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(dark).toHaveFocus();
    await expect(Math.round(slideAt(dark, 0).left)).toBe(Math.round(light.getBoundingClientRect().left));
    surfaceOf(dark).getAnimations()[0]!.play();
    await expectAtRest(dark);
  },
};

export const ReducedMotion: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withReducedMotion(async () => {
      const [, dark] = radiosOf(canvasElement) as [HTMLElement, HTMLElement];
      await userEvent.click(dark);
      await expectChosen(canvasElement, 'ダーク');
      await expect(surfaceOf(dark).getAnimations()).toEqual([]);
    });
  },
};

/** The HTML of a server shows what is chosen before any script runs, and React takes it over without a change. */
export const ServerHtml: Story = {
  render: () => <div data-testid="server" />,
  play: async ({ canvasElement }) => {
    const host = within(canvasElement).getByTestId('server');
    const element = <SegmentedControl label="テーマ" options={themes} defaultValue="dark" iconOnly />;
    host.innerHTML = renderToString(element);
    await expectChosen(host, 'ダーク');
    const before = host.querySelector('[role=radiogroup]')!.getBoundingClientRect().toJSON();
    const errors: unknown[] = [];
    const root: ReturnType<typeof createRoot> = hydrateRoot(host, element, { onRecoverableError: (error) => errors.push(error) });
    await waitFor(() => expect(Object.keys(host.querySelector('[role=radio]')!).some((key) => key.startsWith('__reactFiber'))).toBe(true));
    await expect(errors).toEqual([]);
    await expect(host.querySelector('[role=radiogroup]')!.getBoundingClientRect().toJSON()).toEqual(before);
    await userEvent.click(within(host).getByRole('radio', { name: '自動' }));
    await expectChosen(host, '自動');
    root.unmount();
  },
};

/** The name of an icon is its aria-label and is shown in a tooltip. It is not a description too, so it is read once. */
export const IconNames: Story = {
  args: { options: themes, iconOnly: true },
  play: async ({ canvasElement }) => {
    const [light, dark] = radiosOf(canvasElement) as [HTMLElement, HTMLElement];
    await tab();
    await expect(light).toHaveFocus();
    await expect(await shown('ライト')).toHaveAttribute('aria-hidden', 'true');
    await expect(light).toHaveAccessibleName('ライト');
    await expect(light).not.toHaveAttribute('aria-describedby');
    await userEvent.keyboard('{ArrowRight}');
    await shown('ダーク');
    await gone('ライト');
    await expect(dark).toHaveFocus();
    await expectChosen(canvasElement, 'ダーク');
  },
};

/** The edge of the groove, above an option, belongs to the option too. */
export const PressOnEdge: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    const [, dark] = radiosOf(canvasElement) as [HTMLElement, HTMLElement];
    const { left, width, top } = dark.getBoundingClientRect();
    await (await press(left + width / 2, top - 3))();
    await expectChosen(canvasElement, 'ダーク');
  },
};
