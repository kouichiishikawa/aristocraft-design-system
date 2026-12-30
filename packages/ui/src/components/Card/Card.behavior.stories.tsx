import type { Meta, StoryObj } from '@storybook/react-vite';
import { Play } from 'lucide-react';
import { expect, fn, within } from 'storybook/test';
import { realMotion } from '../../motion.testing';
import { canPress, press, settled } from '../Button/press.testing';
import { withMedia } from '../Dialog/overlay.testing';
import { IconButton } from '../IconButton/IconButton';
import { Tag } from '../Tag/Tag';
import { gaps, partsOf, pictures } from './card.testing';
import { Card } from './Card';

const meta = {
  title: 'Components/Card/Behavior',
  parameters: { layout: 'padded', docs: { description: { component: '動き・フォーカス・幅・長い文字の例。' } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const onPress = fn();
const picture = (name: keyof typeof pictures) => <img src={pictures[name]} alt="" />;
const columns = { display: 'grid', gridTemplateColumns: 'repeat(4, 220px)', gap: 24, alignItems: 'start' } as const;
const cardsIn = (canvasElement: HTMLElement) => [...canvasElement.querySelectorAll<HTMLElement>('[data-variant][data-orientation]')];
const footer = <><Tag size="sm">音楽</Tag><IconButton icon={Play} label="再生する" size="sm" shape="circle" onClick={onPress} /></>;
const four = (props: { href?: string }) => (
  <div style={columns}>
    <Card title="夕方の街" media={picture('dusk')} footer={footer} {...props}>空の色を残した。</Card>
    <Card variant="outlined" title="夕方の街" media={picture('dusk')} footer={footer} {...props}>空の色を残した。</Card>
    <Card variant="elevated" title="夕方の街" media={picture('dusk')} footer={footer} {...props}>空の色を残した。</Card>
    <Card variant="cover" title="夕方の街" media={picture('dusk')} footer={footer} {...props}>空の色を残した。</Card>
  </div>
);

/** The real pointer, over the picture of a card. */
async function hover(element: Element, position = { x: 60, y: 60 }) {
  const { userEvent } = await import('vitest/browser');
  await userEvent.hover(element, { position, force: true });
}
async function leave() {
  const { commands } = await import('vitest/browser');
  await commands.movePointerOut();
}
const look = (card: HTMLElement) => {
  const { surface, picture: image, title } = partsOf(card);
  const [s, link] = [getComputedStyle(surface), title.querySelector('a')];
  return { scale: s.scale, lift: s.translate, zoom: getComputedStyle(image).scale, line: link ? getComputedStyle(link).textDecorationLine : 'none' };
};
const REST = { scale: 'none', lift: 'none', zoom: 'none', line: 'none' };

/** Pointing at a card moves the picture and underlines the title; only `elevated` rises. Pressing shrinks the whole card. */
export const Motion: Story = {
  render: () => four({ href: '#card' }),
  play: async ({ canvasElement }) => {
    onPress.mockClear();
    const { transitionDuration, transitionProperty } = getComputedStyle(partsOf(cardsIn(canvasElement)[0]!).surface);
    await expect([transitionProperty, transitionDuration]).toEqual(['scale, translate, box-shadow', '0.1s, 0.1s, 0.1s']);
    if (!canPress) return;
    const clicked = fn((event: Event) => event.preventDefault());
    for (const card of cardsIn(canvasElement)) {
      const { surface, title } = partsOf(card);
      const link = title.querySelector('a')!;
      link.addEventListener('click', clicked);
      const elevated = card.dataset.variant === 'elevated';
      const shadow = getComputedStyle(surface).boxShadow;
      await expect(look(card)).toEqual(REST);
      await hover(surface);
      await expect(link.matches(':hover')).toBe(true);
      await expect(look(card)).toEqual({ scale: 'none', lift: elevated ? '0px -2px' : 'none', zoom: '1.02', line: 'underline' });
      await expect(getComputedStyle(surface).boxShadow === shadow).toBe(!elevated);

      // The button in the card: the card neither reacts nor shrinks.
      const button = within(card).getByRole('button').getBoundingClientRect();
      const letGo = await press(button.left + button.width / 2, button.top + button.height / 2);
      await expect(look(card)).toEqual(REST);
      await letGo();

      // Pressed on the very edge: the card shrinks away from the pointer, and the click still counts.
      const box = card.getBoundingClientRect();
      const release = await press(box.left + 0.5, box.top + box.height / 2);
      await expect(getComputedStyle(surface).scale).toBe('0.98');
      await expect(surface.getBoundingClientRect().width).toBeCloseTo(box.width * 0.98, 1);
      await release();
      await leave();
    }
    await expect(onPress).toHaveBeenCalledTimes(4);
    await expect(clicked).toHaveBeenCalledTimes(4);
  },
};

/** The lifted card keeps the pointer at its lower edge: it does not fall and rise again. */
export const LowerEdge: Story = {
  render: () => four({ href: '#card' }),
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    realMotion();
    const card = cardsIn(canvasElement)[2]!;
    const { surface } = partsOf(card);
    const box = card.getBoundingClientRect();
    await hover(card, { x: 100, y: box.height - 0.5 });
    await settled(surface);
    await expect(getComputedStyle(surface).translate).toBe('0px -2px');
    await expect(document.elementFromPoint(box.left + 100, box.bottom - 0.5)?.tagName).toBe('A');
    await leave();
  },
};

export const LessMotion: Story = {
  render: () => four({ href: '#card' }),
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withMedia('prefers-reduced-motion', 'reduce', async () => {
      for (const card of cardsIn(canvasElement)) {
        const { surface, title } = partsOf(card);
        title.querySelector('a')!.addEventListener('click', (event) => event.preventDefault());
        const box = card.getBoundingClientRect();
        await hover(surface);
        await expect(getComputedStyle(title.querySelector('a')!).textDecorationLine).toBe('underline');
        await expect(partsOf(card).picture.getBoundingClientRect().width).toBe(partsOf(card).media.clientWidth);
        const release = await press(box.left + 60, box.top + 60);
        await expect(surface.getBoundingClientRect().toJSON()).toEqual(box.toJSON());
        await release();
      }
      await leave();
    });
  },
};

/** Without a link nothing happens under the pointer. */
export const StillWithoutLink: Story = {
  render: () => four({}),
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    for (const card of cardsIn(canvasElement)) {
      const box = card.getBoundingClientRect();
      const release = await press(box.left + 60, box.top + 60);
      await expect(look(card)).toEqual(REST);
      await release();
    }
  },
};

/** The ring is around the card, outside it: 2px, and 8px where the text starts at the edge. The buttons keep their own. */
export const Focus: Story = {
  render: () => four({ href: '#card' }),
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    const { userEvent } = await import('vitest/browser');
    for (const card of cardsIn(canvasElement)) {
      const { surface, title } = partsOf(card);
      await userEvent.keyboard('{Tab}');
      await expect(document.activeElement).toBe(title.querySelector('a'));
      const ring = getComputedStyle(surface);
      await expect([ring.outlineStyle, ring.outlineWidth, ring.outlineOffset]).toEqual(['solid', '2px', card.dataset.variant === 'plain' ? '8px' : '2px']);
      await userEvent.keyboard('{Tab}');
      await expect(document.activeElement).toBe(within(card).getByRole('button'));
      await expect(getComputedStyle(surface).outlineStyle).toBe('none');
    }
  },
};

/** The card looks at its own width, not at the screen: 479 is a column, 480 is a row. */
export const Widths: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {(['plain', 'outlined', 'elevated', 'cover'] as const).flatMap((variant) => (
        ([[479, 'auto'], [480, 'auto'], [640, 'vertical'], [320, 'horizontal']] as const).map(([width, orientation]) => (
          <div key={variant + width} style={{ width }}>
            <Card variant={variant} orientation={orientation} title="夕方の街" href="#card" media={picture('dusk')} footer={<Tag size="sm">イラスト</Tag>}>空の色を残した。</Card>
          </div>
        ))
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const cards = cardsIn(canvasElement);
    const ratio = (element: Element) => element.getBoundingClientRect().width / element.getBoundingClientRect().height;
    for (const [i, card] of cards.entries()) {
      const { surface, media, text } = partsOf(card);
      const row = i % 4 === 1 || i % 4 === 3;
      if (card.dataset.variant === 'cover') {
        // At 320 the 16:9 is 180 high, and the text needs less than that.
        await expect(ratio(surface)).toBeCloseTo(row ? 16 / 9 : 3 / 4, 1);
        continue;
      }
      const [picture, words] = [media.getBoundingClientRect(), text.getBoundingClientRect()];
      await expect(words.left >= picture.right).toBe(row);
      await expect(words.top >= picture.bottom).toBe(!row);
      if (!row) continue;
      await expect(picture.width / (picture.width + words.width)).toBeCloseTo(0.4, 2);
      await expect(gaps(media, surface).filter((_, side) => side !== 1)).toEqual(card.dataset.variant === 'plain' ? [0, 0, 0] : [8, 8, 8]);
    }
  },
};

const LONG = '3日間の出演者と時間割を、スマホで見やすくまとめた。出演者の名前、時間、会場のどれからでも探せて、気になる出演を保存しておける。電波が弱い場所でも、一度開いた時間割は見られる。';

/** Long text makes the card taller. Nothing is cut, and nothing runs out at the side, even with letters twice as large. */
export const LongText: Story = {
  render: () => (
    <div style={{ ...columns, gridTemplateColumns: 'repeat(4, 240px)' }}>
      {(['plain', 'outlined', 'elevated', 'cover'] as const).map((variant) => (
        <Card key={variant} variant={variant} title="ThreeDayMusicFestivalTimetableWebsite 出演者と時間割のサイト" href="#card" media={picture('festival')} footer={<><span>2026年</span><Tag size="sm">Webサイト</Tag><Tag size="sm">音楽</Tag><Tag size="sm">アプリ</Tag></>}>{LONG}{LONG}</Card>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [root, sizes] = [document.documentElement, ['heading-sm', 'body-sm', 'label-sm'].flatMap((name) => [`--ac-font-${name}-font-size`, `--ac-font-${name}-line-height`])];
    const normal = sizes.map((name) => parseFloat(getComputedStyle(root).getPropertyValue(name)));
    const heights: number[] = [];
    try {
      for (const times of [1, 2]) {
        sizes.forEach((name, i) => root.style.setProperty(name, `${normal[i]! * times}px`)); // the tokens are in px
        for (const card of cardsIn(canvasElement)) {
          const { surface, text } = partsOf(card);
          await expect(surface.scrollWidth).toBeLessThanOrEqual(surface.offsetWidth);
          await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
          await expect(text.scrollHeight).toBeLessThanOrEqual(text.clientHeight);
          await expect(gaps(text, card).every((gap) => gap >= 0)).toBe(true);
          heights.push(text.clientHeight);
        }
      }
      await expect(heights.slice(4).every((height, i) => height > heights[i]! * 2)).toBe(true); // it did grow
    } finally {
      sizes.forEach((name) => root.style.removeProperty(name));
    }
  },
};

/** Cards of one row are as tall as the tallest. */
export const EqualHeights: Story = {
  render: () => (
    <div style={{ ...columns, alignItems: 'stretch' }}>
      <Card variant="outlined" title="夕方の街" href="#a" media={picture('dusk')} />
      <Card variant="outlined" title="夕方の街" href="#b" media={picture('dusk')}>{LONG}</Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [short, long] = cardsIn(canvasElement).map((card) => partsOf(card));
    await expect(short!.surface.getBoundingClientRect().height).toBe(long!.surface.getBoundingClientRect().height);
    await expect(short!.media.getBoundingClientRect().height).toBe(long!.media.getBoundingClientRect().height);
  },
};

export const ForcedColors: Story = {
  render: () => four({ href: '#card' }),
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    await withMedia('forced-colors', 'active', async () => {
      const [, outlined, elevated, cover] = cardsIn(canvasElement).map((card) => partsOf(card));
      for (const { surface } of [outlined!, elevated!, cover!]) {
        const { borderTopStyle, borderTopWidth, borderTopColor } = getComputedStyle(surface);
        await expect([borderTopStyle, borderTopWidth]).toEqual(['solid', '1px']);
        await expect(borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
      }
      // The text on the picture stands on a plain ground.
      const ground = cover!.veils[0]!;
      const [of, behind] = [cover!.text.getBoundingClientRect(), ground.getBoundingClientRect()];
      await expect([behind.top, behind.bottom, behind.left, behind.right]).toEqual([of.top, of.bottom, of.left, of.right]);
      await expect(getComputedStyle(ground).backgroundColor).toMatch(/^rgb\(/);
      await expect(getComputedStyle(ground).maskImage).toBe('none');
      // It is cut to the corners, or it would cover those of the border.
      await expect(getComputedStyle(cover!.text).backgroundColor).toMatch(/, 0\)$/);
      await expect(getComputedStyle(cover!.blurs[0]!).display).toBe('none');
      await expect(getComputedStyle(cover!.text).textShadow).toBe('none');
    });
  },
};
