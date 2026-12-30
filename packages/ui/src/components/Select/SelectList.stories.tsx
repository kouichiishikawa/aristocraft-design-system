import type { Meta, StoryObj } from '@storybook/react-vite';
import { Layers, Mail, Monitor, Music } from 'lucide-react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { chosen, closed, highlighted, moveOnto, open, option, options, placeOf, ringOf, StorySelect, withForcedColors } from './select.testing';
import { realMotion } from '../../motion.testing';
import { canPress, settled, withReducedMotion } from '../Button/press.testing';
import { TRANSPARENT } from '../Checkbox/choice.testing';
import { descriptionOf, tokenColor } from '../TextField/field.testing';

const icons = [
  { value: 'site', label: 'Webサイトの制作', icon: Monitor },
  { value: 'system', label: 'デザインシステム', icon: Layers },
  { value: 'music', label: '音楽の制作', icon: Music, disabled: true },
  { value: 'other', label: 'そのほか', icon: Mail },
];
const years = Array.from({ length: 12 }, (_, i) => ({ value: String(2026 - i), label: `${2026 - i}年` }));
const groups = [
  { label: 'お仕事', options: [{ value: 'site', label: 'Webサイトの制作' }, { value: 'system', label: 'デザインシステム' }] },
  { label: 'そのほか', options: [{ value: 'talk', label: '取材・登壇' }, { value: 'work', label: '作品について', disabled: true }] },
];

const meta = {
  title: 'Components/Select/List',
  component: StorySelect,
  args: { label: 'ご相談の種類', options: icons, defaultValue: 'system', onValueChange: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 320, minHeight: 340, padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: { options: { control: false } },
  parameters: { docs: { description: { component: 'Selectの一覧。アイコン・説明・見出しは、使いたいときだけ付ける。' } } },
} satisfies Meta<typeof StorySelect>;

export default meta;
type Story = StoryObj<typeof meta>;

const field = (canvasElement: HTMLElement) => within(canvasElement).getByRole('combobox');
const ground = (item: HTMLElement) => getComputedStyle(item).backgroundColor;

/** The chosen one has a blue check, and only the highlighted one has a ground. The icon is also in the field. */
export const Icons: Story = {
  play: async ({ args, canvasElement }) => {
    const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);
    await expect(field(canvasElement).querySelectorAll('svg')).toHaveLength(2);
    await open(field(canvasElement));
    await waitFor(() => expect(highlighted()).toBe('デザインシステム'));
    await expect(chosen()).toEqual(['デザインシステム']);
    const system = option('デザインシステム'), site = option('Webサイトの制作'), music = option('音楽の制作');
    await expect(ground(system)).toBe(color('background-neutral-subtle-hovered'));
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(highlighted()).toBe('Webサイトの制作'));
    await expect([ground(site), ground(system)]).toEqual([color('background-neutral-subtle-hovered'), TRANSPARENT]);
    await expect(getComputedStyle(system).color).toBe(color('text-default'));
    await expect(getComputedStyle(system.querySelector('.lucide-check')!).color).toBe(color('text-selected'));
    await expect(site.querySelector('.lucide-check')).toBeNull();
    // Nothing moves with the choice or the highlight.
    await expect(placeOf(site)).toEqual(placeOf(system));
    await expect(placeOf(site)).toEqual(placeOf(option('そのほか')));
    // A disabled option is there and is read, but cannot be chosen.
    await expect(music).toHaveAttribute('aria-disabled', 'true');
    await expect(getComputedStyle(music).color).toBe(color('text-disabled'));
    await userEvent.click(music);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(option('そのほか'));
    await closed();
    await expect(args.onValueChange).toHaveBeenCalledOnce();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('other');
  },
};
export const IconsDark: Story = { ...Icons, globals: { theme: 'dark' } };

/** The ring is for the keyboard only, also when the keyboard and the mouse take turns in one open list. */
export const Ring: Story = {
  play: async ({ canvasElement }) => {
    const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);
    const ring = ['2px', color('border-focused')], hovered = color('background-neutral-subtle-hovered');
    const rings = () => options().map(ringOf);
    const popup = (await open(field(canvasElement))).parentElement!;
    await expect(getComputedStyle(popup, '::before').borderTopColor).toBe(color('border-subtle'));
    // Opened with the mouse: only the ground.
    await waitFor(() => expect(highlighted()).toBe('デザインシステム'));
    await expect(rings()).toEqual([null, null, null, null]);
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(rings()).toEqual([ring, null, null, null]));
    await expect(ground(option('Webサイトの制作'))).toBe(hovered);
    // The mouse takes over. The browser keeps :focus-visible here.
    await moveOnto(option('そのほか'));
    await waitFor(() => expect(highlighted()).toBe('そのほか'));
    await expect(rings()).toEqual([null, null, null, null]);
    await expect(ground(option('そのほか'))).toBe(hovered);
    // A disabled option: nothing for the mouse, the ground and the ring for the keyboard.
    await moveOnto(option('音楽の制作'));
    await expect([ground(option('音楽の制作')), ...rings()]).toEqual([TRANSPARENT, null, null, null, null]);
    await userEvent.keyboard('{Home}{ArrowDown}{ArrowDown}');
    await waitFor(() => expect(rings()).toEqual([null, null, ring, null]));
    await expect(ground(option('音楽の制作'))).toBe(hovered);
    await userEvent.keyboard('{Escape}');
    await closed();
    // Opened with the keyboard: the ring from the start. The next opening with the mouse does not keep it.
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(rings()).toEqual([null, ring, null, null]));
    await userEvent.keyboard('{Escape}');
    await closed();
    await open(field(canvasElement));
    await waitFor(() => expect(highlighted()).toBe('デザインシステム'));
    await expect(rings()).toEqual([null, null, null, null]);
  },
};
export const RingDark: Story = { ...Ring, globals: { theme: 'dark' } };

/** Forced colors: one line in the color of the system, for the keyboard and the mouse. */
export const ForcedColors: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withForcedColors(async () => {
      const probe = Object.assign(document.createElement('i'), { style: 'border: 1px solid Highlight' });
      canvasElement.append(probe);
      const line = ['2px', getComputedStyle(probe).borderTopColor];
      await open(field(canvasElement));
      await userEvent.keyboard('{Home}');
      await waitFor(() => expect(options().map(ringOf)).toEqual([line, null, null, null]));
      await moveOnto(option('そのほか'));
      await waitFor(() => expect(options().map(ringOf)).toEqual([null, null, null, line]));
      await moveOnto(option('音楽の制作')); // disabled
      await waitFor(() => expect(options().map(ringOf)).toEqual([null, null, null, null]));
    });
  },
};

/** The names line up with the text of the field in every size, and there are 4px around the options. */
export const Edges: Story = {
  render: (args) => <>{(['sm', 'md', 'lg'] as const).map((size) => <StorySelect key={size} {...args} label={size} size={size} />)}</>,
  args: { options: groups[0]!.options },
  play: async ({ canvasElement }) => {
    for (const box of within(canvasElement).getAllByRole('combobox')) {
      const popup = (await open(box)).parentElement!, item = option('デザインシステム');
      const left = (element: Element) => element.getBoundingClientRect().left;
      await waitFor(() => expect(getComputedStyle(popup).transform).toBe('none'));
      await expect(left(within(item).getByText('デザインシステム'))).toBeCloseTo(left(within(box).getByText('デザインシステム')), 1);
      await expect(left(item) - left(popup)).toBe(4);
      // 16 and 12 in Figma, times 1.6 where the browser has corner-shape.
      const ratio = CSS.supports('corner-shape: superellipse(1.8)') ? 1.6 : 1;
      await expect([popup, item].map((element) => parseFloat(getComputedStyle(element).borderTopLeftRadius) / ratio).map(Math.round)).toEqual([16, 12]);
      await userEvent.keyboard('{Escape}');
      await closed();
    }
  },
};

/** The second line is read as the description, not as a part of the name. The marks stay on the first line. */
export const Descriptions: Story = {
  args: {
    defaultValue: 'work',
    options: [
      { value: 'work', label: 'お仕事の依頼', description: 'サイト、アプリ、ブランドなど。まだ決まっていないことがあっても、そのままで大丈夫です' },
      { value: 'talk', label: '取材・登壇', description: 'インタビュー、イベントなど' },
    ],
  },
  play: async ({ canvasElement }) => {
    await open(field(canvasElement));
    const work = option('お仕事の依頼');
    await expect(descriptionOf(work)).toMatch(/^サイト、アプリ/);
    await expect(descriptionOf(option('取材・登壇'))).toBe('インタビュー、イベントなど');
    await expect(field(canvasElement)).toHaveTextContent(/^お仕事の依頼$/);
    const name = within(work).getByText('お仕事の依頼').getBoundingClientRect(), check = work.querySelector('svg')!.getBoundingClientRect();
    await expect(Math.abs((name.top + name.bottom) / 2 - (check.top + check.bottom) / 2)).toBeLessThan(1);
  },
};

/** Boxes instead of the check: 16px in `sm`, 20px in the others. No ground for the chosen ones. */
export const Boxes: Story = {
  args: { label: 'お手伝いできること', multiple: true, options: groups, defaultValue: ['site'], size: 'sm' },
  play: async ({ canvasElement }) => {
    await open(field(canvasElement));
    await expect(screen.getByRole('group', { name: 'お仕事' })).toContainElement(option('デザインシステム'));
    const boxOf = (item: HTMLElement) => item.querySelector<HTMLElement>('[data-size]')!;
    await expect(options().map((item) => boxOf(item).getBoundingClientRect().width)).toEqual([16, 16, 16, 16]);
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(highlighted()).toBe('デザインシステム'));
    await expect(ground(option('Webサイトの制作'))).toBe(TRANSPARENT);
    const before = placeOf(option('デザインシステム'));
    await userEvent.keyboard(' ');
    await expect(chosen()).toEqual(['Webサイトの制作', 'デザインシステム']);
    await expect(getComputedStyle(boxOf(option('デザインシステム'))).backgroundColor).toBe(tokenColor(canvasElement, '--ac-color-background-brand-bold-hovered'));
    await expect(placeOf(option('デザインシステム'))).toEqual(before);
    // The keyboard reaches the disabled one, with a ground, and cannot choose it.
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(highlighted()).toBe('作品について'));
    await userEvent.keyboard(' ');
    await expect(chosen()).toEqual(['Webサイトの制作', 'デザインシステム']);
  },
};

/** 240px at most. An arrow says that there is more, and never covers the highlighted option. */
export const Long: Story = {
  args: { label: '作品の年', options: years, defaultValue: '2026' },
  play: async ({ canvasElement }) => {
    const opened = await open(field(canvasElement)), popup = opened.parentElement!;
    const arrows = () => [...popup.querySelectorAll<HTMLElement>('[data-direction]')].map((arrow) => arrow.dataset.direction);
    await expect(popup.getBoundingClientRect().height).toBe(240);
    await waitFor(() => expect(arrows()).toEqual(['down']));
    for (let i = 0; i < 7; i++) await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(highlighted()).toBe('2019年'));
    await waitFor(() => expect(arrows()).toEqual(['up', 'down']));
    const item = option('2019年').getBoundingClientRect(), box = popup.getBoundingClientRect();
    await expect(item.bottom).toBeLessThanOrEqual(box.bottom - 32);
    await userEvent.keyboard('{End}');
    await waitFor(() => expect(arrows()).toEqual(['up']));
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(arrows()).toEqual(['down']));
  },
};

/** 250ms in, 150ms out. With less motion, only a fade of 100ms. */
export const Motion: Story = {
  play: async ({ canvasElement }) => {
    realMotion();
    const popup = (await open(field(canvasElement))).parentElement!;
    await expect(getComputedStyle(popup).transitionDuration).toBe('0.25s');
    await settled(popup);
    if (canPress) await withReducedMotion(async () => expect(getComputedStyle(popup).transitionDuration).toBe('0.1s'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(popup).toHaveAttribute('data-ending-style'));
    await expect(getComputedStyle(popup).transitionDuration).toBe('0.15s');
    await closed();
  },
};
