import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag as TagIcon } from 'lucide-react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Tag, type TagColor } from './Tag';

const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--ac-dimension-space-200)', alignItems: 'center' } as const;
const colors: TagColor[] = [
  'neutral', 'blue', 'sky', 'cyan', 'teal', 'green', 'lime', 'amber', 'orange', 'red', 'pink', 'purple', 'violet',
];

/** Resolves a color token to the computed rgb() string, so a play function can compare it with an element. */
function tokenColor(canvasElement: HTMLElement, token: string) {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  canvasElement.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** The outer <span> (the surface) of the tag with this label. */
const tagOf = (canvasElement: HTMLElement, label: string) =>
  within(canvasElement).getByText(label).closest<HTMLElement>('[data-color]')!;

const meta = {
  title: 'Components/Tag',
  component: Tag,
  args: { children: 'Branding' },
  argTypes: {
    color: { control: 'select', options: colors },
    size: { control: 'radio', options: ['sm', 'md'] },
    iconBefore: { control: false },
    onRemove: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '作品の分野や記事のカテゴリを示す部品。色は分類を見分けるために使い、意味は持たせない。状態にはBadgeを使う。選んで絞り込む用途には使わない。',
      },
    },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Text only: nothing to focus or press. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Branding')).toBeVisible();
    await expect(canvas.queryByRole('link')).toBeNull();
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};

/** 13 colors. The a11y check of this story and of ColorsDark covers the label contrast (4.5:1) in both modes. */
export const Colors: Story = {
  render: (args) => (
    <div style={row}>
      {colors.map((color) => <Tag key={color} {...args} color={color}>{color}</Tag>)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const color of colors) {
      const style = getComputedStyle(tagOf(canvasElement, color));
      const [background, text] =
        color === 'neutral'
          ? ['--ac-color-background-neutral-default-hovered', '--ac-color-text-default']
          : [`--ac-color-background-accent-${color}-default`, `--ac-color-text-accent-${color}-bold`];
      await expect(style.backgroundColor).toBe(tokenColor(canvasElement, background));
      await expect(style.color).toBe(tokenColor(canvasElement, text));
    }
    // An unknown token would make both sides fall back to the same color, so the colors must also differ.
    const backgrounds = colors.map((color) => getComputedStyle(tagOf(canvasElement, color)).backgroundColor);
    await expect(new Set(backgrounds).size).toBe(colors.length);
  },
};

export const ColorsDark: Story = { ...Colors, globals: { theme: 'dark' } };

/** sm 24px / md 32px, with 12px / 16px icons. */
export const Sizes: Story = {
  render: (args) => (
    <div style={row}>
      <Tag {...args} size="sm" iconBefore={TagIcon}>Small</Tag>
      <Tag {...args} size="md" iconBefore={TagIcon}>Medium</Tag>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [label, height, icon, inset] of [['Small', 24, 12, 12], ['Medium', 32, 16, 16]] as const) {
      const tag = tagOf(canvasElement, label);
      await expect(tag.getBoundingClientRect().height).toBe(height);
      await expect(tag.querySelector('svg')!.getBoundingClientRect().width).toBe(icon);
      // The label has the whole inset, the icon 4px less.
      await expect(getComputedStyle(tag.firstElementChild!).paddingRight).toBe(`${inset}px`);
      await expect(tag.querySelector('svg')!.getBoundingClientRect().left - tag.getBoundingClientRect().left).toBe(inset - 4);
    }
  },
};

/** The link fills the pill, and its focus ring goes around the whole tag. */
export const AsLink: Story = {
  args: { href: '#branding', color: 'teal' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Branding' });
    const tag = tagOf(canvasElement, 'Branding');
    await expect(link).toHaveAttribute('href', '#branding');
    await expect(link.getBoundingClientRect().width).toBe(tag.getBoundingClientRect().width);
    await expect(link.getBoundingClientRect().height).toBe(32);
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(tag).outlineWidth).toBe('2px');
    await expect(getComputedStyle(tag).outlineStyle).toBe('solid');
    await expect(getComputedStyle(tag).transitionDuration).toBe('0.1s'); // transition.feedback, like Button and Link
  },
};

/** The × button is named after what it removes, and its target is at least 24 × 24px. */
export const Removable: Story = {
  args: { onRemove: fn() },
  render: (args) => (
    <div style={row}>
      <Tag {...args} size="sm" color="purple" removeLabel="「写真」を外す">写真</Tag>
      <Tag {...args} size="md" removeLabel="「音楽」を外す">音楽</Tag>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const small = canvas.getByRole('button', { name: '「写真」を外す' });
    const medium = canvas.getByRole('button', { name: '「音楽」を外す' });
    for (const [button, side] of [[small, 24], [medium, 32]] as const) {
      const { width, height } = button.getBoundingClientRect();
      await expect([width, height]).toEqual([side, side]);
      await expect(button.getBoundingClientRect().right - button.querySelector('svg')!.getBoundingClientRect().right).toBe(side === 24 ? 8 : 12);
    }
    await userEvent.click(small);
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
  },
};

/** The × button's focus ring: 2px around the icon, centered on the ×, 2px away from the label. */
export const RemoveFocus: Story = {
  ...Removable,
  play: async ({ canvasElement }) => {
    for (const [index, label, icon] of [[0, '写真', 12], [1, '音楽', 16]] as const) {
      await userEvent.tab();
      const button = within(canvasElement).getAllByRole('button')[index]!;
      await expect(button).toHaveFocus();
      await expect(getComputedStyle(button).outlineStyle).toBe('none');

      const ringed = button.firstElementChild!;
      const style = getComputedStyle(ringed);
      await expect([style.outlineStyle, style.outlineWidth, style.outlineOffset]).toEqual(['solid', '2px', '0px']);
      await expect(style.outlineColor).toBe(tokenColor(canvasElement, '--ac-color-border-focused'));

      const box = ringed.getBoundingClientRect();
      const glyph = ringed.querySelector('svg')!.getBoundingClientRect();
      await expect([box.width, box.height]).toEqual([icon, icon]);
      await expect(box.left + box.width / 2).toBeCloseTo(glyph.left + glyph.width / 2, 1);
      await expect(box.top + box.height / 2).toBeCloseTo(glyph.top + glyph.height / 2, 1);

      const text = document.createRange();
      text.selectNodeContents(within(canvasElement).getByText(label));
      await expect(box.left - 2 - text.getBoundingClientRect().right).toBeCloseTo(2, 1);
    }
  },
};

export const RemoveFocusDark: Story = { ...RemoveFocus, globals: { theme: 'dark' } };

/** Link and × together: siblings, so the button is not inside the link and does not follow it. */
export const RemovableLink: Story = {
  args: { href: '#web', onRemove: fn(), iconBefore: TagIcon, children: 'Web' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'Web' });
    const button = canvas.getByRole('button', { name: 'Remove Web' });
    await expect(link).not.toContainElement(button);
    const before = window.location.hash;
    await userEvent.click(button);
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    await expect(window.location.hash).toBe(before);
  },
};

const LONG_LABEL = '映像と音楽を組み合わせた、とても長い名前の作品の分類';

/** A label that does not fit ends in "…". The icon and the × stay whole and inside the tag. */
export const LongLabel: Story = {
  args: { children: LONG_LABEL },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-200)', justifyItems: 'start', width: 160 }}>
      {(['sm', 'md'] as const).flatMap((size) => [
        <Tag key={size} {...args} size={size} />,
        <Tag key={`${size}-icon`} {...args} size={size} iconBefore={TagIcon} href="#branding" />,
        <Tag key={`${size}-remove`} {...args} size={size} onRemove={fn()} />,
      ])}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const labels = within(canvasElement).getAllByText(LONG_LABEL);
    await expect(labels).toHaveLength(6);
    for (const label of labels) {
      const tag = label.closest<HTMLElement>('[data-color]')!, box = tag.getBoundingClientRect(), small = tag.dataset.size === 'sm';
      await expect([box.width, box.height]).toEqual([160, small ? 24 : 32]);
      await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      await expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
      const icon = tag.querySelector('svg')?.getBoundingClientRect(), remove = tag.querySelector('button')?.getBoundingClientRect();
      if (icon) await expect(icon.width).toBe(small ? 12 : 16);
      if (remove) await expect([remove.width, remove.right]).toEqual([small ? 24 : 32, box.right]);
      else await expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(box.right - (small ? 8 : 12) + 0.01);
    }
  },
};
