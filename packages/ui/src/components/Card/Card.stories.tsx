import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heart, Play } from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Avatar } from '../Avatar/Avatar';
import { IconButton } from '../IconButton/IconButton';
import { Tag } from '../Tag/Tag';
import { gaps, partsOf, pictures } from './card.testing';
import { Card, type CardProps, type CardVariant } from './Card';

/** All looks in one type: Storybook cannot infer the args of a union. */
const StoryCard = Card as ComponentType<Omit<CardProps, 'variant' | 'ratio' | 'top'> & { variant?: CardVariant; ratio?: string; top?: ReactNode }>;
const variants: CardVariant[] = ['plain', 'outlined', 'elevated', 'cover'];
const LONG = '3日間の出演者と時間割を、スマホで見やすくまとめた。出演者の名前、時間、会場のどれからでも探せて、気になる出演を保存しておける。電波が弱い場所でも、一度開いた時間割は見られる。';

const picture = (name: keyof typeof pictures, alt = '') => <img src={pictures[name]} alt={alt} />;
const works = (year: string, ...tags: string[]) => <><span>{year}</span>{tags.map((tag) => <Tag key={tag} size="sm">{tag}</Tag>)}</>;
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--ac-dimension-space-600)', alignItems: 'start', width: 'min(100%, 1240px)' } as const;
const onPress = fn();
const play = <><span style={{ flex: 1 }}>3分42秒</span><IconButton icon={Play} label="「夜の散歩」を再生する" size="sm" shape="circle" onClick={onPress} /></>;
const who = <><Avatar name="Mika Sato" size="xs" skipName /><span style={{ flex: 1 }}>Mika Sato</span><IconButton icon={Heart} label="「夕方の街」をお気に入りに追加" size="sm" shape="circle" variant="tertiary" onClick={onPress} /></>;

const meta = {
  title: 'Components/Card',
  component: StoryCard,
  args: {
    title: '音楽フェスのサイト',
    href: '#festival',
    media: picture('festival'),
    children: '3日間の出演者と時間割を、スマホで見やすくまとめた。',
    footer: works('2026年', 'Web', '音楽'),
  },
  argTypes: {
    media: { control: false }, footer: { control: false }, top: { control: false },
    variant: { control: 'radio', options: variants },
    orientation: { control: 'radio', options: ['auto', 'vertical', 'horizontal'] },
    ratio: { control: 'radio', options: ['4/3', '16/9', '1/1'] },
  },
  beforeEach: () => { onPress.mockClear(); },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          '作品や音楽を並べるカード。画像（`media`）、中身（`children`）、下の段（`footer`）には何でも入れられる。`href` を渡すと、カード全体が題名のリンクになる。幅が480px以上のときは横に並ぶ。背景が画像のカード（`cover`）には、白に近い画像を使わない。使うなら暗めに直してから入れる。',
      },
    },
  },
} satisfies Meta<typeof StoryCard>;

export default meta;
type Story = StoryObj<typeof meta>;

const cardsIn = (canvasElement: HTMLElement) => [...canvasElement.querySelectorAll<HTMLElement>('[data-variant][data-orientation]')];
const firstCard = (canvasElement: HTMLElement) => cardsIn(canvasElement)[0]!;
const narrow = (Story: ComponentType) => <div style={{ width: 320 }}><Story /></div>;

/** One link, named by the title alone, over the whole card. */
export const Default: Story = {
  decorators: [narrow],
  play: async ({ canvasElement }) => {
    const card = firstCard(canvasElement);
    const { surface, media } = partsOf(card);
    await expect(card).toHaveAttribute('data-variant', 'plain');
    const links = within(canvasElement).getAllByRole('link');
    await expect(links).toHaveLength(1);
    await expect(links[0]).toHaveAccessibleName('音楽フェスのサイト');
    await expect(within(canvasElement).getByRole('heading', { level: 3 })).toHaveTextContent('音楽フェスのサイト');
    // The picture, the text and the last row all belong to the link. The target is the whole card.
    const box = surface.getBoundingClientRect();
    for (const [x, y] of [[4, 40], [160, 100], [316, 200], [20, box.height - 4], [300, box.height - 8]] as const) {
      await expect(document.elementFromPoint(box.left + x, box.top + y)).toBe(links[0]);
    }
    await expect(gaps(media, surface).filter((_, side) => side !== 2)).toEqual([0, 0, 0]);
    await expect(media.getBoundingClientRect().height).toBe(240); // 4:3
  },
};

export const Variants: Story = {
  render: () => (
    <div style={grid}>
      <Card title="音楽フェスのサイト" href="#a" media={picture('festival')} footer={works('2026年', 'Web', '音楽')}>3日間の出演者と時間割を、スマホで見やすくまとめた。</Card>
      <Card variant="outlined" title="植物図鑑のアプリ" href="#b" media={picture('plants')} footer={works('2025年', 'アプリ')}>写真から名前を調べて、育て方を記録できる。</Card>
      <Card variant="elevated" title="A small print shop" href="#c" media={picture('print')} footer={works('2025', 'Web', 'Branding')}>A shop for posters and zines, in two languages.</Card>
      <Card variant="cover" title="夕方の街" href="#d" media={picture('dusk')} top={who} footer={works('2026年', 'イラスト')}>仕事帰りに見た空の色を残した。</Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [plain, outlined, elevated, cover] = cardsIn(canvasElement).map(partsOf);
    for (const { surface, media, title } of [outlined!, elevated!]) {
      await expect(gaps(media, surface).filter((_, side) => side !== 2)).toEqual([8, 8, 8]);
      await expect(gaps(title, surface)[3]).toBe(16);
    }
    await expect(gaps(plain!.title, plain!.surface)[3]).toBe(0);
    await expect(gaps(cover!.title, cover!.surface)[3]).toBe(16);
    await expect(gaps(cover!.media, cover!.surface)).toEqual([0, 0, 0, 0]);
    await expect(getComputedStyle(cover!.media.parentElement!).overflow).toBe('hidden'); // the veil never leaves the card
    // The radius in Figma: 24 for the card, 16 for the picture. corner.module.css makes it 1.6 times as large.
    const radius = (element: Element) => Math.round((parseFloat(getComputedStyle(element).borderTopLeftRadius) * 10) / (CSS.supports('corner-shape', 'superellipse(1.8)') ? 1.6 : 1)) / 10;
    await expect([outlined!, elevated!, cover!].map(({ surface }) => radius(surface))).toEqual([24, 24, 24]);
    await expect([plain!.media, outlined!.media, elevated!.media, cover!.media.parentElement!].map(radius)).toEqual([16, 16, 16, 24]);
  },
};

export const VariantsDark: Story = { ...Variants, globals: { theme: 'dark' } };

/** Whatever is on the page: the picture has the veil and the blur, and the text is white. The top row is optional. */
export const Cover: Story = {
  render: () => (
    <div style={grid}>
      <Card variant="cover" title="夕方の街" href="#dusk" media={picture('dusk', '夕焼けの街並み')} top={who} footer={works('2026年', 'イラスト')} />
      <Card variant="cover" title="街の明かりの地図" href="#night" media={picture('night')} footer={works('2026年', 'Web')}>夜の街を、明るさで歩いてみる地図。</Card>
      <Card variant="cover" title="音楽フェスのサイト" href="#festival" media={picture('festival')} footer={works('2026年', 'Web', '音楽')}>{LONG}</Card>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [first, second] = cardsIn(canvasElement).map(partsOf);
    for (const { surface, blurs, text, title } of [first!, second!]) {
      const { width, height } = surface.getBoundingClientRect();
      await expect(height / width).toBeCloseTo(4 / 3, 2);
      // Four copies, each blurrier than the last. Each keeps the size and place of the picture, and its mask starts 96px above the text.
      await expect(blurs.map((blur) => getComputedStyle(blur.querySelector('img')!.parentElement!).filter)).toEqual(['blur(1px)', 'blur(2px)', 'blur(4px)', 'blur(6px)']);
      for (const blur of blurs) {
        await expect(gaps(blur.firstElementChild!, surface)).toEqual([0, 0, 0, 0]);
        await expect(gaps(blur, text)).toEqual([-96, 0, 0, 0]);
      }
      await expect(getComputedStyle(title).color).toBe('rgb(248, 246, 244)'); // text.default of the dark theme
      await expect(getComputedStyle(title).textShadow).toBe('rgba(0, 0, 0, 0.3) 0px 0px 2px, rgba(0, 0, 0, 0.4) 0px 0px 10px'); // elevation.shadow.text
    }
    await expect(gaps(first!.veils[0]!, first!.text)).toEqual([-88, 0, 0, 0]);
    await expect(gaps(first!.veils[1]!, first!.top!)).toEqual([0, 0, -48, 0]);
    await expect(second!.veils).toHaveLength(1); // no veil at the top without the top row
    // The copies are for the eye only: the picture is announced once.
    await expect(within(canvasElement).getAllByRole('img', { name: '夕焼けの街並み' })).toHaveLength(1);
    // The ground of a neutral Tag: 24% black.
    await expect(getComputedStyle(first!.text.querySelector('[data-color=neutral]')!).backgroundColor).toBe('rgba(0, 0, 0, 0.24)');
  },
};

/** Music: no link, so nothing of the card reacts, and the button is the only thing to press. */
export const WithoutLink: Story = {
  decorators: [narrow],
  args: { variant: 'elevated', title: '夜の散歩', href: undefined, media: picture('record'), children: 'ピアノと環境音の小さな曲。', footer: play },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('link')).toBeNull();
    await expect(within(canvasElement).getByRole('heading')).toHaveTextContent('夜の散歩');
    await userEvent.click(within(canvasElement).getByRole('button'));
    await expect(onPress).toHaveBeenCalledTimes(1);
  },
};

/** A card with a link and buttons: each button does its own thing, and the link does not open. */
export const WithButtons: Story = {
  render: () => (
    <div style={grid}>
      <Card variant="outlined" title="夜の散歩" href="#record" media={picture('record')} footer={play}>ピアノと環境音の小さな曲。</Card>
      <Card variant="cover" title="夕方の街" href="#dusk" media={picture('dusk')} top={who} footer={works('2026年', 'イラスト')} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const opened = fn((event: Event) => event.preventDefault());
    for (const link of within(canvasElement).getAllByRole('link')) link.addEventListener('click', opened);
    for (const button of within(canvasElement).getAllByRole('button')) {
      const box = button.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)!;
      await expect(button.contains(hit)).toBe(true);
      await expect(button.closest('a')).toBeNull();
      await userEvent.click(hit);
      // The text next to it still belongs to the link.
      const beside = document.elementFromPoint(box.left - 40, box.top + box.height / 2)!;
      await expect(beside.tagName).toBe('A');
    }
    await expect(onPress).toHaveBeenCalledTimes(2);
    await expect(opened).not.toHaveBeenCalled();
    await userEvent.click(within(canvasElement).getAllByRole('link')[0]!);
    await expect(opened).toHaveBeenCalledTimes(1);
  },
};

export const TitleOnly: Story = {
  decorators: [narrow],
  args: { variant: 'outlined', title: '植物図鑑のアプリ', media: picture('plants'), children: undefined, footer: undefined },
  play: async ({ canvasElement }) => {
    const { surface, title } = partsOf(firstCard(canvasElement));
    await expect(gaps(title, surface)[2]).toBe(16);
  },
};
