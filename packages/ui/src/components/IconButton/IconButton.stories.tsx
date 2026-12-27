import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { Headphones, Menu, Play, Sun, X } from 'lucide-react';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { realMotion } from '../../motion.testing';
import { canPress, press, settled, withReducedMotion } from '../Button/press.testing';
import { IconButton } from './IconButton';

const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--ac-dimension-space-400)', alignItems: 'center' } as const;
const variants = ['tertiary', 'default', 'primary', 'secondary', 'danger'] as const;
const sizes = [['sm', 32], ['md', 40], ['lg', 48]] as const;

/** Resolves a color token to the computed rgb() string, so a play function can compare it with an element. */
function tokenColor(canvasElement: HTMLElement, token: string) {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  canvasElement.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** Off the corner: the 48px target would cover (0, 0), where the browser's pointer can rest, and count as hovered. */
const offCorner: Decorator = (Story) => <div style={{ padding: 'var(--ac-dimension-space-400)' }}><Story /></div>;

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  args: { label: 'Close', icon: X, onClick: fn() },
  decorators: [offCorner],
  argTypes: {
    variant: { control: 'radio', options: variants },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    shape: { control: 'radio', options: ['rounded', 'circle'] },
    icon: { control: false },
    render: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'アイコンだけのボタン。メニュー、テーマ切替、閉じる、再生、SNSへのリンクに使う。画面に文字が出ないので、読み上げ用の名前（label）が必須。色と状態はButtonと同じ。',
      },
    },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Close' });
    await expect(button).toHaveAttribute('type', 'button');
    await expect(button).toHaveAttribute('data-variant', 'tertiary');
    await expect(button).not.toHaveAttribute('aria-pressed');
    await expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    const style = getComputedStyle(button);
    await expect([style.outlineStyle, style.outlineWidth, style.outlineOffset]).toEqual(['solid', '2px', '2px']);
    await userEvent.keyboard('{Enter}');
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

export const Variants: Story = {
  render: (args) => (
    <div style={row}>
      {variants.map((variant) => <IconButton key={variant} label={variant} icon={Sun} variant={variant} onClick={args.onClick as () => void} />)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const variant of variants) {
      const button = within(canvasElement).getByRole('button', { name: variant });
      const token = variant === 'primary' || variant === 'danger' ? '--ac-color-icon-inverse' : '--ac-color-icon-default';
      await expect(getComputedStyle(button.querySelector('svg')!).color).toBe(tokenColor(canvasElement, token));
    }
  },
};

export const VariantsDark: Story = { ...Variants, globals: { theme: 'dark' } };

/** Squares of 32 / 40 / 48px with Button's corners, or circles. Loading does not change the size. */
export const SizesAndShapes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)' }}>
      {(['rounded', 'circle'] as const).map((shape) => (
        <div key={shape} style={row}>
          {sizes.map(([size]) => (
            <IconButton key={size} label={`${shape} ${size}`} icon={Play} variant="default" shape={shape} size={size} />
          ))}
          {sizes.map(([size]) => (
            <IconButton key={size} label={`${shape} ${size} loading`} icon={Play} variant="default" shape={shape} size={size} loading />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const shape of ['rounded', 'circle']) {
      for (const [size, side] of sizes) {
        for (const suffix of ['', ' loading']) {
          const button = within(canvasElement).getByRole('button', { name: `${shape} ${size}${suffix}` });
          const { width, height } = button.getBoundingClientRect();
          await expect([width, height]).toEqual([side, side]);
          // The rounded corners are Button's: 1.6 times the token in browsers with corner-shape.
          const rounded = (size === 'sm' ? 8 : 12) * (CSS.supports('corner-shape', 'superellipse(1.8)') ? 1.6 : 1);
          const radius = shape === 'circle' ? '9999px' : `${Number(rounded.toFixed(1))}px`;
          await expect(getComputedStyle(button).borderTopLeftRadius).toBe(radius);
          // The glyph (or the Spinner) is 16 / 16 / 20 and stays in the center.
          const glyph = button.querySelector('svg, [role="status"]')!.getBoundingClientRect();
          await expect([glyph.width, glyph.height]).toEqual(size === 'lg' ? [20, 20] : [16, 16]);
          const box = button.getBoundingClientRect();
          await expect(glyph.left + glyph.width / 2).toBeCloseTo(box.left + side / 2, 1);
          await expect(glyph.top + glyph.height / 2).toBeCloseTo(box.top + side / 2, 1);
        }
        const [icon, spinner] = ['', ' loading'].map((suffix) =>
          within(canvasElement).getByRole('button', { name: `${shape} ${size}${suffix}` }).querySelector('svg, [role="status"]')!,
        );
        await expect(spinner!.getBoundingClientRect().width).toBe(icon!.getBoundingClientRect().width);
      }
    }
  },
};

/** The target is 48 × 48px in every size, whatever is drawn: 1px inside its corners hits, 1px outside its sides does not. */
export const Target: Story = {
  render: (args) => (
    <div style={{ ...row, gap: 48, padding: 48 }}>
      {sizes.map(([size]) => <IconButton key={size} label={size} icon={X} size={size} onClick={args.onClick as () => void} />)}
      <IconButton label="link" icon={X} size="sm" href="#link" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const element of canvasElement.querySelectorAll<HTMLElement>('button, a')) {
      const box = element.getBoundingClientRect();
      const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
      const hits = (dx: number, dy: number) => element.contains(document.elementFromPoint(x + dx, y + dy));
      await expect([hits(23, 0), hits(-23, 0), hits(0, 23), hits(0, -23)]).toEqual([true, true, true, true]);
      await expect([hits(25, 0), hits(-25, 0), hits(0, 25), hits(0, -25)]).toEqual([false, false, false, false]);
    }
  },
};

/** Shrinks to 0.98 while pressed, like Button, also as a link. The 48px target does not shrink: a press 0.5px inside its
    edge still clicks. */
export const PressMotion: Story = {
  render: (args) => (
    // The link stays here: Storybook opens links in the parent page, which would close the test.
    <div style={{ ...row, gap: 48, padding: 48 }} onClick={(event) => event.preventDefault()}>
      {sizes.map(([size]) => <IconButton key={size} label={size} icon={X} size={size} variant="default" onClick={args.onClick as () => void} />)}
      <IconButton label="link" icon={X} size="sm" shape="circle" href="#press" onClick={args.onClick as () => void} />
      <IconButton label="disabled" icon={X} disabled onClick={args.onClick as () => void} />
      <IconButton label="loading" icon={X} loading onClick={args.onClick as () => void} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const elements = [...canvasElement.querySelectorAll<HTMLElement>('button, a')];
    for (const element of elements) await expect(getComputedStyle(element).transitionDuration).toBe('0.1s, 0.1s, 0.1s');
    if (!canPress) return;
    realMotion();
    await document.fonts.ready; // the widths below change with the font

    let clicks = 0;
    for (const element of elements) {
      const still = element.hasAttribute('data-disabled');
      const { left, top, width, height } = element.getBoundingClientRect();
      for (const dx of [-23.5, 23.5]) {
        const release = await press(left + width / 2 + dx, top + height / 2);
        await settled(element);
        await expect(element.getBoundingClientRect().width).toBeCloseTo(still ? width : width * 0.98, 1);
        await release();
        if (!still) clicks += 1;
        await expect(args.onClick).toHaveBeenCalledTimes(clicks);
        await settled(element);
      }
    }
    await withReducedMotion(async () => {
      for (const element of elements.slice(0, 4)) {
        const { left, top, width, height } = element.getBoundingClientRect();
        const release = await press(left + width / 2, top + height / 2);
        await expect(element.matches(':active')).toBe(true);
        await expect(element.getBoundingClientRect().width).toBe(width);
        await release();
      }
    });
  },
};

/** On and off. The label names the thing, and aria-pressed says whether it is on, so the label does not change. */
export const Pressed: Story = {
  render: function Render() {
    const [on, setOn] = useState(false);
    return <IconButton label="Background music" icon={Headphones} pressed={on} onClick={() => setOn(!on)} />;
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Background music', pressed: false });
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    const color = tokenColor(canvasElement, '--ac-color-text-selected');
    await expect(getComputedStyle(button.querySelector('svg')!).color).toBe(color);
  },
};

export const PressedStates: Story = {
  render: () => (
    <div style={row}>
      {variants.map((variant) => <IconButton key={variant} label={variant} icon={Headphones} variant={variant} pressed />)}
      <IconButton label="loading" icon={Headphones} pressed loading />
      <IconButton label="disabled" icon={Headphones} pressed disabled />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const selected = tokenColor(canvasElement, '--ac-color-background-selected-hovered');
    for (const name of [...variants, 'loading']) {
      await expect(getComputedStyle(canvas.getByRole('button', { name })).backgroundColor).toBe(selected);
    }
    const disabled = getComputedStyle(canvas.getByRole('button', { name: 'disabled' })).backgroundColor;
    await expect(disabled).toBe(tokenColor(canvasElement, '--ac-color-background-disabled'));
  },
};

export const PressedStatesDark: Story = { ...PressedStates, globals: { theme: 'dark' } };

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Close' });
    await expect(button).toBeDisabled();
    await expect(getComputedStyle(button.querySelector('svg')!).color).toBe(tokenColor(canvasElement, '--ac-color-icon-disabled'));
  },
};

/** The Spinner replaces the icon. The name stays, clicks are blocked and the button keeps its focus. */
export const Loading: Story = {
  args: { loading: true, label: 'Play background music', icon: Play },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Play background music' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button.querySelector('svg')).toBeNull();
    await expect(button.querySelectorAll('[role="status"]')).toHaveLength(1);
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    button.focus();
    await expect(button).toHaveFocus();
  },
};

const routerRef = createRef<HTMLAnchorElement>();

/** With `href` it is an <a> with the role of a link, also through a router's link. */
export const AsLink: Story = {
  render: () => (
    <div style={row}>
      <IconButton label="Menu" icon={Menu} href="#menu" />
      <IconButton label="GitHub" brand="github" href="https://github.com/" external />
      <IconButton label="Router" icon={Menu} href="#works" className="mine" ref={routerRef} render={<a data-router="true" />} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryAllByRole('button')).toHaveLength(0);
    const menu = canvas.getByRole('link', { name: 'Menu' });
    await expect(menu.tagName).toBe('A');
    await expect(menu).toHaveAttribute('href', '#menu');
    await expect(menu).not.toHaveAttribute('target');
    await expect(getComputedStyle(menu).color).toBe(tokenColor(canvasElement, '--ac-color-text-default'));
    const github = canvas.getByRole('link', { name: 'GitHub (opens in a new tab)' });
    await expect(github).toHaveAttribute('target', '_blank');
    await expect(github).toHaveAttribute('rel', 'noopener noreferrer');
    // The logo is decorative: the name is not read twice.
    await expect(github.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    const router = canvas.getByRole('link', { name: 'Router' });
    await expect(router).toHaveAttribute('data-router', 'true');
    await expect(router).toHaveClass('mine');
    await expect(routerRef.current).toBe(router);
    await expect(router.getBoundingClientRect().width).toBe(40);
  },
};
