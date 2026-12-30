import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { canPress, press, withReducedMotion } from '../Button/press.testing';
import { expectAtRest, slideAt, surfaceOf } from '../SegmentedControl/segmented.testing';
import { withForcedColors } from '../Select/select.testing';
import { expectClear, expectShown, fades, scrollerOf, tab, tabsOf } from './tabs.testing';
import { Tabs, type TabItem } from './Tabs';

const named = (...labels: string[]): TabItem[] => labels.map((label, i) => ({ value: String(i), label, content: `${label}の中身` }));
const items = named('概要', 'ファイル', 'メンバー', '設定');
const many = named('概要', '制作の過程', 'ファイル', 'Collaborators', '公開の設定', '履歴');

const meta = {
  title: 'Components/Tabs (Behavior)',
  component: Tabs,
  args: { label: '作品A', items },
  decorators: [(Story) => <div style={{ padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  parameters: { docs: { description: { component: '切り替えると、灰色の面が前の見出しから横に滑る。入りきらないときは横に動かせて、続きがある側の端が薄くなる。' } } },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const inWindow: Story['decorators'] = [(Story) => <div style={{ width: 343 }}><Story /></div>];

/** The row goes on where it fades. The chosen tab is always in sight, and its focus ring is not cut. */
export const Overflow: Story = {
  args: { items: many },
  decorators: inWindow,
  play: async ({ canvasElement }) => {
    const scroller = scrollerOf(canvasElement), all = tabsOf(canvasElement);
    await expect(fades(canvasElement)).toEqual([false, true]);
    await expect(all[0]!.getBoundingClientRect().left).toBe(within(canvasElement).getByRole('tabpanel').getBoundingClientRect().left);
    await expect(all[0]!.getBoundingClientRect().top - scroller.getBoundingClientRect().top).toBe(4); // the room of the ring
    await expect(scroller.scrollHeight).toBe(scroller.clientHeight);
    await userEvent.tab();
    for (const one of [...all.slice(1), all[0]!]) {
      await userEvent.keyboard('{ArrowRight}');
      await expect(one).toHaveFocus();
      await expectClear(canvasElement, one);
      if (one === all[3]) await waitFor(() => expect(fades(canvasElement)).toEqual([true, true]));
      if (one === all[5]) await waitFor(() => expect(fades(canvasElement)).toEqual([true, false]));
    }
    await waitFor(() => expect(fades(canvasElement)).toEqual([false, true]));
  },
};

/** At first, and after the room changed, the chosen tab is in sight without a movement. The page does not move. */
export const OverflowAtFirst: Story = {
  args: { items: many, defaultValue: '5' },
  decorators: [(Story) => <div data-testid="window" style={{ width: 343 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const last = tabsOf(canvasElement)[5]!, box = within(canvasElement).getByTestId('window');
    await expectClear(canvasElement, last);
    await expect(document.scrollingElement!.scrollTop).toBe(0);
    box.style.width = '900px';
    await waitFor(() => expect(fades(canvasElement)).toEqual([false, false]));
    box.style.width = '200px';
    await expectClear(canvasElement, last);
    await waitFor(() => expect(fades(canvasElement)).toEqual([true, false]));
  },
};

/** A parent that lets its children be as wide as they like: the row still scrolls, and `fullWidth` still fills it. */
export const FlexParent: Story = {
  args: { items: many },
  decorators: [(Story) => <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: 343 }}><Story /></div>],
  render: (args) => <><Tabs {...args} /><Tabs {...args} items={items.slice(0, 2)} fullWidth /></>,
  play: async ({ canvasElement }) => {
    const [row, full] = within(canvasElement).getAllByRole('tablist').map((list) => list.parentElement!.parentElement!) as [HTMLElement, HTMLElement];
    await expect(row.offsetWidth).toBe(343);
    await expect(fades(row)).toEqual([false, true]);
    await expect(full.offsetWidth).toBe(343);
  },
};

/** From right to left: the arrows, the fades and the first place follow the eye. */
export const RightToLeft: Story = {
  args: { items: many },
  decorators: [(Story) => <div dir="rtl" style={{ width: 343 }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const [first, second] = tabsOf(canvasElement) as [HTMLElement, HTMLElement];
    await expect(first.getBoundingClientRect().right).toBe(within(canvasElement).getByRole('tabpanel').getBoundingClientRect().right);
    await expect(fades(canvasElement)).toEqual([true, false]);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(second).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expectClear(canvasElement, tabsOf(canvasElement)[5]!);
    await waitFor(() => expect(fades(canvasElement)).toEqual([false, true]));
  },
};

/** From the old tab to the new one. A change in the middle goes on from where the surface is. */
export const Slide: Story = {
  play: async ({ canvasElement }) => {
    const [first, second, , last] = tabsOf(canvasElement) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    const edges = ({ left, right }: DOMRect) => [Math.round(left), Math.round(right)];
    await expect(surfaceOf(first).getAnimations()).toEqual([]); // nothing slides in when it appears
    await userEvent.click(last);
    await expect(edges(slideAt(last, 0))).toEqual(edges(first.getBoundingClientRect()));
    await expect(surfaceOf(last).getAnimations()[0]!.effect!.getComputedTiming().duration).toBe(250);
    const middle = edges(slideAt(last, 0.5));
    await expect(middle[0]).toBeGreaterThan(first.getBoundingClientRect().left);
    await expect(middle[0]).toBeLessThan(last.getBoundingClientRect().left);
    await userEvent.click(second);
    await expect(edges(slideAt(second, 0))).toEqual(middle);
    surfaceOf(second).getAnimations()[0]!.play();
    await expectAtRest(second);
  },
};

/** The row moves together with the face, also from the keyboard, where the browser jumps by itself. A reader who moves the row is not pulled back. */
export const RowSlides: Story = {
  args: { items: many },
  decorators: inWindow,
  play: async ({ canvasElement }) => {
    const scroller = scrollerOf(canvasElement), frame = () => new Promise(requestAnimationFrame);
    const end = scroller.scrollWidth - scroller.clientWidth;
    const places = async () => {
      const list: number[] = [];
      for (const start = performance.now(); performance.now() - start < 400; ) { await frame(); list.push(scroller.scrollLeft); }
      return list;
    };
    await userEvent.tab();
    await userEvent.keyboard('{End}');
    const there = await places();
    await expect(there[0]).toBeLessThan(end / 2);
    await expect(there.some((x) => x > 1 && x < end - 1)).toBe(true);
    await expect(Math.abs(there.at(-1)! - end)).toBeLessThanOrEqual(1);
    await userEvent.keyboard('{Home}');
    await frame();
    await frame();
    scroller.scrollLeft = 60;
    await places();
    await expect(Math.abs(scroller.scrollLeft - 60)).toBeLessThanOrEqual(1);
  },
};

/** `manual`, where the click chooses: a tab that is half in sight stays where it is while it is pressed, or the click would miss it. Then the row moves. */
export const PressHalfInSight: Story = {
  args: { items: many, activation: 'manual' },
  decorators: inWindow,
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    const scroller = scrollerOf(canvasElement), fourth = tabsOf(canvasElement)[3]!;
    scroller.scrollLeft = 10;
    const { left, top } = fourth.getBoundingClientRect();
    await expect(fourth.getBoundingClientRect().right).toBeGreaterThan(scroller.getBoundingClientRect().right);
    const release = await press(left + 10, top + 20);
    await new Promise((done) => setTimeout(done, 300));
    await expect(fourth).toHaveFocus();
    await expect(scroller.scrollLeft).toBe(10);
    await release();
    await expectShown(canvasElement, 'Collaborators', 'Collaboratorsの中身');
    await expectClear(canvasElement, fourth);
  },
};

export const ReducedMotion: Story = {
  args: { items: many },
  decorators: inWindow,
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withReducedMotion(async () => {
      const last = tabsOf(canvasElement)[5]!;
      await userEvent.click(last);
      const { scrollLeft, scrollWidth, clientWidth } = scrollerOf(canvasElement);
      await expect(scrollLeft).toBeGreaterThanOrEqual(scrollWidth - clientWidth - 1); // at once
      await expect(surfaceOf(last).getAnimations()).toEqual([]);
      await expectShown(canvasElement, '履歴', '履歴の中身');
    });
  },
};

/** `manual`: the arrows only move the focus. Enter and Space show the content. */
export const Manual: Story = {
  args: { activation: 'manual' },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(tab(canvasElement, 'ファイル')).toHaveFocus();
    await expectShown(canvasElement, '概要', '概要の中身');
    await userEvent.keyboard('{Enter}');
    await expectShown(canvasElement, 'ファイル', 'ファイルの中身');
    await userEvent.keyboard('{ArrowRight} ');
    await expectShown(canvasElement, 'メンバー', 'メンバーの中身');
  },
};

/** The content of the other tabs is not in the page, or with `keepMounted` it is hidden and keeps what was typed. */
export const KeepMounted: Story = {
  render: () => {
    const fields = (id: string): TabItem[] => ['A', 'B'].map((label) => ({ value: label, label, content: <input aria-label={id + label} /> }));
    return (
      <>
        <Tabs label="外す" items={fields('外す')} />
        <Tabs label="残す" items={fields('残す')} keepMounted />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const [name, kept] of [['外す', ''], ['残す', 'あ']] as const) {
      const list = canvas.getByRole('tablist', { name });
      await userEvent.type(canvas.getByRole('textbox', { name: `${name}A` }), 'あ');
      await userEvent.click(tab(list, 'B'));
      await expect(canvas.queryByRole('textbox', { name: `${name}A` })).toBeNull();
      // Out of sight at once, and out of the document a frame later.
      await waitFor(() => expect(canvas.queryAllByLabelText(`${name}A`)).toHaveLength(kept ? 1 : 0));
      await userEvent.click(tab(list, 'A'));
      await expect(canvas.getByRole('textbox', { name: `${name}A` })).toHaveValue(kept);
    }
  },
};

/** The old content leaves in the same frame in which the new one comes: the page below does not jump. */
export const OneContentAtATime: Story = {
  play: async ({ canvasElement }) => {
    const height = canvasElement.scrollHeight, seen = new Set<number>();
    let going = true;
    const look = () => { seen.add(canvasElement.scrollHeight); if (going) requestAnimationFrame(look); };
    look();
    for (const one of tabsOf(canvasElement).reverse()) {
      await userEvent.click(one);
      await new Promise((resolve) => { requestAnimationFrame(resolve); });
    }
    going = false;
    await expect([...seen]).toEqual([height]);
  },
};

/** The HTML of a server shows the chosen tab and its content before any script runs, and React takes it over as it is. */
export const ServerHtml: Story = {
  render: () => <div data-testid="server" />,
  play: async ({ canvasElement }) => {
    const host = within(canvasElement).getByTestId('server');
    const element = <Tabs label="作品A" items={items} defaultValue="1" />;
    host.innerHTML = renderToString(element);
    const chosen = tab(host, 'ファイル');
    await expect(getComputedStyle(surfaceOf(chosen)).visibility).toBe('visible');
    await expect(within(host).getByRole('tabpanel')).toHaveTextContent('ファイルの中身');
    const before = chosen.getBoundingClientRect().toJSON();
    const errors: unknown[] = [];
    const root: ReturnType<typeof createRoot> = hydrateRoot(host, element, { onRecoverableError: (error) => errors.push(error) });
    await waitFor(() => expect(Object.keys(chosen).some((key) => key.startsWith('__reactFiber'))).toBe(true));
    await expect(errors).toEqual([]);
    await expect(tab(host, 'ファイル').getBoundingClientRect().toJSON()).toEqual(before);
    await expect(surfaceOf(chosen).getAnimations()).toEqual([]);
    await userEvent.click(tab(host, '設定'));
    await expectShown(host, '設定', '設定の中身');
    root.unmount();
  },
};

/** Fills drop out in forced colors: the chosen tab has the selection colors of the system. */
export const ForcedColors: Story = {
  args: { items: [items[0]!, { ...items[1]!, count: 3, countLabel: '3件' }, { ...items[2]!, disabled: true }], defaultValue: '1' },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withForcedColors(async () => {
      const [other, chosen, off] = tabsOf(canvasElement) as [HTMLElement, HTMLElement, HTMLElement];
      const system = (name: string) => {
        const probe = document.createElement('i');
        probe.style.cssText = `forced-color-adjust: none; color: ${name}`;
        canvasElement.append(probe);
        const { color } = getComputedStyle(probe);
        probe.remove();
        return color;
      };
      await expect(getComputedStyle(surfaceOf(chosen)).backgroundColor).toBe(system('Highlight'));
      await expect([chosen, chosen.lastElementChild!].map((one) => getComputedStyle(one).color)).toEqual([system('HighlightText'), system('HighlightText')]);
      await expect(getComputedStyle(off).color).toBe(system('GrayText'));
      await expect(getComputedStyle(other).color).not.toBe(system('HighlightText'));
    });
  },
};
