import type { Meta, StoryObj } from '@storybook/react-vite';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { canPress, press, settled, withReducedMotion } from '../Button/press.testing';
import { realMotion } from '../../motion.testing';
import { withForcedColors } from '../Select/select.testing';
import { tokenColor } from '../TextField/field.testing';
import { TextField } from '../TextField/TextField';
import { Accordion, type AccordionItem } from './Accordion';
import { chevronOf, expectOpen, headersOf, holdAt, panelOf, withPrint } from './accordion.testing';

const named = (count: number): AccordionItem[] => Array.from({ length: count }, (_, i) => ({ value: String(i), title: `項目${i + 1}`, content: <p>{`${i + 1}つ目の中身。`}</p> }));

const meta = {
  title: 'Components/Accordion (Behavior)',
  component: Accordion,
  args: { items: named(3), onValueChange: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 480, padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  parameters: { docs: { description: { component: '開け閉めは250ms。閉じた中身も、ブラウザのページ内検索で見つかって開き、印刷にも出る。' } } },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The content below moves down while it opens, in 250ms, and the chevron turns with it. */
export const Motion: Story = {
  play: async ({ canvasElement }) => {
    realMotion();
    const [first, second] = headersOf(canvasElement) as [HTMLElement, HTMLElement], panel = panelOf(first), chevron = chevronOf(first).firstElementChild!;
    const top = second.getBoundingClientRect().top;
    await userEvent.click(first);
    const opening = await holdAt(panel, 'height', 0.5), turning = await holdAt(chevron, 'rotate', 0.5);
    for (const one of [opening, turning]) await expect(one.effect!.getComputedTiming().duration).toBe(250);
    const { height } = panel.getBoundingClientRect(), part = height / 52; // 28 + 24
    await expect(part).toBeGreaterThan(0.1);
    await expect(part).toBeLessThan(0.9);
    await expect(second.getBoundingClientRect().top - top).toBeCloseTo(height, 1);
    await expect(parseFloat(getComputedStyle(chevron).rotate) / 180).toBeCloseTo(part, 1);
    opening.play();
    turning.play();
    await expectOpen(canvasElement, ['項目1']);
    await expect(panel.offsetHeight).toBe(52);
    await expect(getComputedStyle(chevron).rotate).toBe('180deg');
  },
};

/** Pressed again in the middle: it goes back from where it is. */
export const Interrupted: Story = {
  play: async ({ canvasElement }) => {
    realMotion();
    const [first] = headersOf(canvasElement) as [HTMLElement], panel = panelOf(first);
    await userEvent.click(first);
    const opening = await holdAt(panel, 'height', 0.3), { height } = panel.getBoundingClientRect();
    await expect(height).toBeLessThan(47);
    await userEvent.click(first);
    const closing = await holdAt(panel, 'height', 0, opening);
    await expect(panel.getBoundingClientRect().height).toBeCloseTo(height, 0);
    closing.play();
    await expectOpen(canvasElement, []);
  },
};

/** Content that gets longer after it was opened is not cut. */
export const ContentGrows: Story = {
  args: { defaultValue: ['0'] },
  play: async ({ canvasElement }) => {
    const panel = panelOf(headersOf(canvasElement)[0]!);
    await expectOpen(canvasElement, ['項目1']);
    panel.querySelector('p')!.style.height = '300px';
    await expect(panel.offsetHeight).toBe(324);
  },
};

/** The whole row can be pressed, from edge to edge. The face behind the chevron answers to the pointer. */
export const WholeRow: Story = {
  play: async ({ canvasElement }) => {
    const [first, second] = headersOf(canvasElement) as [HTMLElement, HTMLElement], { left, right, top, bottom } = second.getBoundingClientRect();
    for (const [x, y] of [[left + 2, top + 2], [right - 2, bottom - 2], [(left + right) / 2, top + 28]] as const) await expect(document.elementFromPoint(x, y)!.closest('button')).toBe(second);
    if (!canPress) return;
    const face = () => getComputedStyle(chevronOf(first)).backgroundColor, box = first.getBoundingClientRect();
    const release = await press(box.left + 40, box.top + 28);
    await settled(first);
    await expect(face()).toBe(tokenColor(canvasElement, '--ac-color-background-neutral-subtle-pressed'));
    await release();
    await expectOpen(canvasElement, ['項目1']);
  },
};

/** The focus ring stands inside the box: at the corners nothing cuts it. */
export const FocusRing: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await (await import('vitest/browser')).userEvent.keyboard('{Tab}');
    const [first] = headersOf(canvasElement) as [HTMLElement], style = getComputedStyle(first);
    await expect(first).toHaveFocus();
    await expect([style.outlineStyle, style.outlineWidth, style.outlineOffset]).toEqual(['solid', '2px', '-6px']);
    await expect(style.outlineColor).toBe(tokenColor(canvasElement, '--ac-color-border-focused'));
  },
};

/** The ring of a field at the very top of the content reaches 4 above it, and is not cut there. */
export const FieldRing: Story = {
  args: { items: [{ value: 'a', title: '検索', content: <TextField label="言葉" hideLabel /> }], defaultValue: ['a'] },
  play: async ({ canvasElement }) => {
    const panel = panelOf(headersOf(canvasElement)[0]!);
    within(canvasElement).getByRole('textbox').focus();
    await expect(getComputedStyle(panel).overflow).toBe('visible');
    await expect(getComputedStyle(panel).clipPath).toBe('inset(-4px 0px 0px)');
  },
};

/** A search of the browser finds closed content and opens it at once, without the movement. A disabled item stays closed. */
export const FoundBySearch: Story = {
  args: { items: named(3).map((item, i) => ({ ...item, disabled: i === 2 })) },
  play: async ({ args, canvasElement }) => {
    const panels = headersOf(canvasElement).map(panelOf) as [HTMLElement, HTMLElement, HTMLElement];
    await expect(panels.map((panel) => panel.getAttribute('hidden'))).toEqual(['until-found', 'until-found', '']);
    for (const panel of panels.slice(0, 2)) await expect(getComputedStyle(panel).contentVisibility).toBe('hidden');
    if (!('onbeforematch' in document.body)) return;
    location.hash = ''; // a jump to an id inside opens it the same way as the search does
    panels[1].querySelector('p')!.id = 'found';
    location.hash = 'found';
    await waitFor(() => expect(args.onValueChange).toHaveBeenLastCalledWith(['1'], expect.anything()));
    await expectOpen(canvasElement, ['項目2']);
    history.replaceState(null, '', location.pathname + location.search);
  },
};

/** On paper everything can be read, except what is disabled. */
export const Print: Story = {
  args: { items: named(3).map((item, i) => ({ ...item, disabled: i === 2 })), defaultValue: ['0'] },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withPrint(async () => {
      const panels = headersOf(canvasElement).map(panelOf);
      await expect(panels.map((panel) => panel.offsetHeight)).toEqual([52, 52, 0]);
      await expect(panels[1]!.querySelector('p')!.checkVisibility({ contentVisibilityAuto: true })).toBe(true);
    });
    await expectOpen(canvasElement, ['項目1']);
  },
};

/** More than six that can be open at once are no landmarks. With one at a time there is only ever one. */
export const ManyItems: Story = {
  args: { items: named(7), defaultValue: ['0', '1'] },
  render: (args) => <><Accordion {...args} data-testid="many" /><Accordion {...args} multiple={false} defaultValue={['0']} data-testid="one" /></>,
  play: async ({ canvasElement }) => {
    const many = within(canvasElement).getByTestId('many');
    await expect(within(many).queryAllByRole('region')).toEqual([]);
    await expect(panelOf(headersOf(many)[0]!)).not.toHaveAttribute('aria-labelledby');
    await expect(headersOf(many)[0]).toHaveAttribute('aria-controls', panelOf(headersOf(many)[0]!).id);
    await expect(within(within(canvasElement).getByTestId('one')).getAllByRole('region')).toHaveLength(1);
  },
};

/** The level follows the page. The look stays the same. */
export const HeadingLevel: Story = {
  args: { headingLevel: 2 },
  play: async ({ canvasElement }) => {
    const [heading] = within(canvasElement).getAllByRole('heading', { level: 2 }) as [HTMLElement];
    await expect(heading.offsetHeight).toBe(56);
  },
};

/** Reduced motion: open and closed at once. */
export const ReducedMotion: Story = {
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    realMotion();
    await withReducedMotion(async () => {
      const [first] = headersOf(canvasElement) as [HTMLElement];
      for (const height of [52, 0]) {
        await userEvent.click(first);
        await expect(first.closest('[class*="accordion"]')!.getAnimations({ subtree: true })).toEqual([]);
        await expect(panelOf(first).offsetHeight).toBe(height);
      }
    });
  },
};

/** Forced colors: the box keeps its line, and the chevron and the disabled text take the colors of the user. */
export const ForcedColors: Story = {
  args: { items: named(2).map((item, i) => ({ ...item, disabled: i === 1 })), defaultValue: ['0'] },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withForcedColors(async () => {
      const [first, second] = headersOf(canvasElement) as [HTMLElement, HTMLElement], color = (one: Element) => getComputedStyle(one).color;
      await expect(getComputedStyle(first.closest('[class*="accordion"]')!).borderTopWidth).toBe('1px');
      await expect(color(chevronOf(first).firstElementChild!)).toBe(color(first));
      await expect(color(second)).not.toBe(color(first));
      await expect(color(chevronOf(second).firstElementChild!)).toBe(color(second));
      await expect(getComputedStyle(chevronOf(first).firstElementChild!).rotate).toBe('180deg');
    });
  },
};

/** Made on the server: what is open is there from the start, and nothing changes when React takes over. */
export const ServerRendered: Story = {
  render: () => <div data-testid="server" />,
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByTestId('server'), app = <Accordion items={named(3)} defaultValue={['1']} />, errors: unknown[] = [];
    box.innerHTML = renderToString(app);
    const before = box.offsetHeight;
    await expect(before).toBe(220);
    const root = hydrateRoot(box, app, { onRecoverableError: (error) => errors.push(error) });
    await waitFor(() => expect(panelOf(headersOf(box)[0]!)).toHaveAttribute('hidden', 'until-found'));
    await expectOpen(box, ['項目2']);
    await expect(box.offsetHeight).toBe(before);
    await expect(errors).toEqual([]);
    root.unmount();
  },
};
