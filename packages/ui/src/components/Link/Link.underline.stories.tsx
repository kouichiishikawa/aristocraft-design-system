import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { canPress, withReducedMotion } from '../Button/press.testing';
import { Link } from './Link';
import { overlaps, parts, penOf, withMedia } from './underline.testing';

/** The line under the text. underline.ts says where it goes, pen.ts keeps it there. */
const meta = {
  title: 'Components/Link/Underline',
  component: Link,
  args: { children: 'Typography', href: '#typography' },
  parameters: {
    docs: { description: { component: 'gやyの足をよける、端の丸い下線。JavaScriptが動く前、印刷、強制カラーでは、ブラウザの下線が出る。' } },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

const large = { fontSize: 40, lineHeight: 1.2, fontWeight: 600, letterSpacing: '-0.02em' } as const;
const linkIn = (canvasElement: HTMLElement) => within(canvasElement).getByRole('link');

/** The room and the short pieces: no line under y, p and g, and none between y and p. */
export const Latin: Story = {
  render: (args) => <div style={large}><Link {...args} /></div>,
  play: async ({ canvasElement }) => {
    const { label, svg, path } = penOf(linkIn(canvasElement));
    await expect(label).toHaveAttribute('data-drawn');
    // Everything at once: the font may still arrive, and the line is then drawn again.
    await waitFor(() => {
      const thickness = Number(path.getAttribute('stroke-width'));
      expect(parts(path)).toHaveLength(4); // T, o, ra, h
      expect(overlaps(label, path, 'ypg')).toEqual([]);
      for (const { from, to } of parts(path)) expect(to - from).toBeGreaterThanOrEqual(thickness * 3 - 0.01);
    });
    await expect(getComputedStyle(path).strokeLinecap).toBe('round');
    await expect(getComputedStyle(svg).visibility).toBe('visible');
    await expect(getComputedStyle(label).textDecorationColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(path).stroke).toBe(getComputedStyle(label).color);
  },
};

/** Straight under Japanese, as wide as the text, and at the height of the English line. */
export const Japanese: Story = {
  render: (args) => (
    <div style={{ display: 'grid', justifyItems: 'start' }}>
      <Link {...args}>制作の過程を読む</Link>
      <Link {...args}>Works</Link>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [japanese, latin] = within(canvasElement).getAllByRole('link').map(penOf);
    await waitFor(() => {
      expect(parts(japanese!.path)).toHaveLength(1);
      const [part] = parts(japanese!.path);
      expect(part!.to - part!.from).toBeCloseTo(japanese!.label.getBoundingClientRect().width, 1);
      expect(part!.y).toBeCloseTo(parts(latin!.path)[0]!.y, 1);
    });
  },
};

/** The line follows the text to another width and another size, and stays out of the way of the arrow. */
export const Wrapped: Story = {
  args: { children: 'Read about typography and joy, then more on layout', external: true },
  render: (args) => <p style={{ margin: 0, width: 200 }}><Link {...args} /></p>,
  play: async ({ canvasElement }) => {
    const paragraph = canvasElement.querySelector('p')!;
    const { label, svg, path } = penOf(linkIn(canvasElement));
    const inPlace = () => {
      const origin = svg.getBoundingClientRect();
      const rows = [...label.getClientRects()];
      const all = parts(path);
      const lines = [...new Set(all.map(({ y }) => y))].map((y) => all.filter((part) => part.y === y));
      expect(lines).toHaveLength(rows.length);
      lines.forEach((line, i) => {
        expect(origin.left + line[0]!.from).toBeGreaterThanOrEqual(rows[i]!.left - 0.1);
        expect(origin.left + line.at(-1)!.to).toBeLessThanOrEqual(rows[i]!.right + 0.1);
        expect(origin.top + line[0]!.y).toBeGreaterThan(rows[i]!.top);
        expect(origin.top + line[0]!.y).toBeLessThan(rows[i]!.bottom);
      });
    };
    for (const [width, fontSize] of [[200, 16], [320, 16], [320, 32], [900, 16]] as const) {
      paragraph.style.width = `${width}px`;
      paragraph.style.fontSize = `${fontSize}px`;
      await waitFor(inPlace);
    }
    const thin = Number(path.getAttribute('stroke-width'));
    paragraph.style.fontSize = '48px';
    await waitFor(() => expect(Number(path.getAttribute('stroke-width'))).toBeGreaterThan(thin));
    // New words, without a new width or size.
    label.firstChild!.nodeValue = 'ooo';
    await waitFor(() => expect(parts(path)).toHaveLength(1));
  },
};

/** `subtle` and `standalone` show the line only under the pointer. Paper and forced colors get the browser's underline. */
export const WhereItShows: Story = {
  render: (args) => (
    <div style={{ display: 'grid', justifyItems: 'start' }}>
      <Link {...args}>default</Link>
      <Link {...args} variant="subtle">subtle</Link>
      <Link {...args} variant="standalone">standalone</Link>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const pens = within(canvasElement).getAllByRole('link').map(penOf);
    const seen = () => pens.map(({ label, svg }) => ({
      drawn: getComputedStyle(svg).visibility === 'visible',
      own: getComputedStyle(label).textDecorationLine === 'underline' && getComputedStyle(label).textDecorationColor !== 'rgba(0, 0, 0, 0)',
    }));
    const none = { drawn: false, own: false };
    await expect(seen()).toEqual([{ drawn: true, own: false }, none, none]);
    if (!canPress) return;
    for (const media of [{ media: 'print' }, { features: [{ name: 'forced-colors', value: 'active' }] }]) {
      await withMedia(media, async () => {
        await expect(seen()).toEqual([{ drawn: false, own: true }, none, none]);
      });
    }
    pens[0]!.label.removeAttribute('data-drawn'); // as before JavaScript runs
    await expect(seen()[0]).toEqual({ drawn: false, own: true });
  },
};

/** The mouse writes the line again. The keyboard, a finger and reduced motion do not. */
export const WrittenAgain: Story = {
  render: (args) => <div style={large}><Link {...args} /></div>,
  play: async ({ canvasElement }) => {
    const link = linkIn(canvasElement);
    const { svg, path } = penOf(link);
    await document.fonts.ready;
    await waitFor(() => expect(parts(path)).toHaveLength(4));
    const whole = path.getAttribute('d');
    const enter = (pointerType: string) => link.dispatchEvent(new PointerEvent('pointerenter', { pointerType }));
    const frame = () => new Promise(requestAnimationFrame);

    link.focus();
    enter('touch');
    await expect(svg.getAnimations()).toHaveLength(0);
    if (canPress) {
      await withReducedMotion(async () => {
        enter('mouse');
        await expect(svg.getAnimations()).toHaveLength(0);
      });
    }

    enter('mouse');
    const [clock] = svg.getAnimations();
    clock!.pause();
    clock!.currentTime = Number(clock!.effect!.getComputedTiming().duration) * 0.3;
    await waitFor(() => expect(path.getAttribute('d')).not.toBe(whole));
    link.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    clock!.finish();
    await frame();
    await waitFor(() => expect(svg.getAnimations()).toHaveLength(0));
    await expect(path.getAttribute('d')).toBe(whole);
  },
};
