import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Link, type LinkVariant } from './Link';

const variants: LinkVariant[] = ['default', 'subtle', 'standalone'];
const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--ac-dimension-space-600)', alignItems: 'center' } as const;

/** Resolves a color token to the computed rgb() string, so a play function can compare it with an element. */
function tokenColor(canvasElement: HTMLElement, token: string) {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  canvasElement.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

const underlineOf = (link: HTMLElement) => getComputedStyle(link.querySelector('span')!).textDecorationLine;

const meta = {
  title: 'Components/Link',
  component: Link,
  args: { children: 'Design tokens', href: '#design-tokens' },
  argTypes: {
    variant: { control: 'radio', options: variants },
    render: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '別のページや外のサイトへ移るためのテキストリンク。本文の途中はdefault、フッターや日付のまわりはsubtle、段落の外に1つだけ置くときはstandalone。文字の大きさと太さは、まわりの文字に合わせる。操作のきっかけにはButtonを使う。',
      },
    },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Design tokens' });
    await expect(link.tagName).toBe('A');
    await expect(link).toHaveAttribute('href', '#design-tokens');
    await expect(link).not.toHaveAttribute('target');
    await userEvent.tab();
    await expect(link).toHaveFocus();
    const style = getComputedStyle(link);
    await expect([style.outlineStyle, style.outlineWidth, style.outlineOffset]).toEqual(['solid', '2px', '2px']);
    await expect(style.outlineColor).toBe(tokenColor(canvasElement, '--ac-color-border-focused'));
    await expect(style.borderRadius).toBe('2px');
  },
};

/** The a11y check of this story and of VariantsDark covers the contrast (4.5:1) in both modes. */
export const Variants: Story = {
  render: (args) => (
    <div style={row}>
      {variants.map((variant) => <Link key={variant} {...args} variant={variant}>{variant}</Link>)}
      {variants.map((variant) => <Link key={variant} {...args} variant={variant} external>{`${variant} external`}</Link>)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const [name, token, underline, icon] of [
      ['default', '--ac-color-link-default', 'underline', null],
      ['subtle', '--ac-color-text-subtle', 'none', null],
      ['standalone', '--ac-color-link-default', 'none', 'lucide-arrow-right'],
      ['default external (opens in a new tab)', '--ac-color-link-default', 'underline', 'lucide-arrow-up-right'],
      ['subtle external (opens in a new tab)', '--ac-color-text-subtle', 'none', 'lucide-arrow-up-right'],
      ['standalone external (opens in a new tab)', '--ac-color-link-default', 'none', 'lucide-arrow-up-right'],
    ] as const) {
      const link = canvas.getByRole('link', { name });
      await expect(getComputedStyle(link).color).toBe(tokenColor(canvasElement, token));
      await expect(underlineOf(link)).toBe(underline);
      const icons = [...link.querySelectorAll('.lucide')];
      await expect(icons).toHaveLength(icon ? 1 : 0);
      if (icon) await expect(icons[0]).toHaveClass(icon);
    }
  },
};

export const VariantsDark: Story = { ...Variants, globals: { theme: 'dark' } };

/** In a paragraph: the font is inherited, the lines keep their height, and the arrow never starts a line. */
export const InText: Story = {
  render: (args) => (
    <p style={{ maxWidth: 400, margin: 0, font: 'inherit' }}>
      色と余白の決め方は、<Link {...args}>デザイントークンの記事</Link>
      にまとめました。基準には<Link {...args} external externalLabel="（新しいタブで開く）">WCAG 2.2の達成基準1.4.3</Link>を使います。
    </p>
  ),
  play: async ({ canvasElement }) => {
    const paragraph = canvasElement.querySelector('p')!;
    const [plain, external] = within(paragraph).getAllByRole('link');
    const [text, own] = [getComputedStyle(paragraph), getComputedStyle(plain!)];
    await expect([own.fontSize, own.fontWeight]).toEqual([text.fontSize, text.fontWeight]);
    const icon = external!.querySelector('svg')!;
    await expect(icon.getBoundingClientRect().width).toBe(parseFloat(text.fontSize));

    // Steps smaller than the arrow, so that at some widths the line ends between the text and the arrow.
    const wrong: string[] = [];
    for (let width = 200; width <= 400; width += 4) {
      paragraph.style.width = `${width}px`;
      const lines = paragraph.getBoundingClientRect().height / parseFloat(text.lineHeight);
      if (Math.abs(lines - Math.round(lines)) > 0.01) wrong.push(`${width}: line height`);
      const gap = icon.getBoundingClientRect().left - [...external!.querySelector('span')!.getClientRects()].at(-1)!.right;
      if (Math.abs(gap - 4) > 0.1) wrong.push(`${width}: arrow ${gap}px from the text`);
    }
    paragraph.style.removeProperty('width');
    await expect(wrong).toEqual([]);
  },
};

/** The size follows the surrounding text, and a standalone link is at least 24px high even in small text. */
export const Sizes: Story = {
  args: { variant: 'standalone' },
  render: (args) => (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--ac-dimension-space-400)' }}>
      {[12, 16, 28].map((size) => (
        <div key={size} style={{ fontSize: size, lineHeight: 1.4 }}><Link {...args}>{`${size}px`}</Link></div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [name, size, height] of [['12px', 12, 24], ['16px', 16, 24], ['28px', 28, 39.2]] as const) {
      const link = within(canvasElement).getByRole('link', { name });
      await expect(link.getBoundingClientRect().height).toBeCloseTo(height, 1);
      await expect(link.querySelector('svg')!.getBoundingClientRect().width).toBe(size);
    }
  },
};

/** Another site in a new tab. The Japanese page passes its own externalLabel. */
export const External: Story = {
  args: { external: true, externalLabel: '（新しいタブで開く）', href: 'https://www.w3.org/TR/WCAG22/', children: 'WCAG 2.2' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'WCAG 2.2 （新しいタブで開く）' });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

const routerRef = createRef<HTMLAnchorElement>();

/** `render` swaps the element for a router's link: its props, className and ref are merged, and it stays one <a>. */
export const WithRender: Story = {
  args: { href: undefined, className: 'mine', ref: routerRef, render: <a href="#works" data-router="true" />, children: 'Works' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Works' });
    await expect(canvasElement.querySelectorAll('a')).toHaveLength(1);
    await expect(link).toHaveAttribute('href', '#works');
    await expect(link).toHaveAttribute('data-router', 'true');
    await expect(link).toHaveAttribute('data-variant', 'default');
    await expect(link).toHaveClass('mine');
    await expect(getComputedStyle(link).color).toBe(tokenColor(canvasElement, '--ac-color-link-default'));
    await expect(routerRef.current).toBe(link);
  },
};
