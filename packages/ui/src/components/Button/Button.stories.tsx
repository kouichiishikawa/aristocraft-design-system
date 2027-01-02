import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from './Button';
import { realMotion } from '../../motion.testing';
import { canPress, press, settled, withReducedMotion } from './press.testing';

const row = { display: 'flex', gap: 'var(--ac-dimension-space-400)', alignItems: 'center' } as const;
const variants = ['default', 'primary', 'secondary', 'tertiary', 'danger'] as const;

/** Resolves a color token to the computed rgb() string, so a play function can compare it with an element. */
function tokenColor(canvasElement: HTMLElement, token: string) {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  canvasElement.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** The disabled look (DEV-110): background.disabled + text.disabled + icon.disabled, no visible border, no opacity.
    The border keeps its width as a transparent border, so the width does not change (DEV-167, DEV-226). */
async function expectDisabledLook(canvasElement: HTMLElement, button: HTMLElement) {
  const style = getComputedStyle(button);
  await expect(style.backgroundColor).toBe(tokenColor(canvasElement, '--ac-color-background-disabled'));
  await expect(style.color).toBe(tokenColor(canvasElement, '--ac-color-text-disabled'));
  if (style.borderTopWidth !== '0px') await expect(style.borderTopColor).toBe('rgba(0, 0, 0, 0)');
  await expect(style.opacity).toBe('1');
  const glyph = button.querySelector(glyphSelector);
  if (glyph) await expect(getComputedStyle(glyph).color).toBe(tokenColor(canvasElement, '--ac-color-icon-disabled'));
}

/** Icon (svg) or Spinner (span role="status"), whichever sits in the glyph slot. */
const glyphSelector = 'svg, [role="status"]';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Get in touch', onClick: fn() },
  argTypes: {
    variant: { control: 'radio', options: ['default', 'primary', 'secondary', 'tertiary', 'danger'] },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    shape: { control: 'radio', options: ['rounded', 'pill'] },
    iconBefore: { control: false },
    iconAfter: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Base UI の Button に CSS Modules で @aristocraft/tokens を当てた部品。色は color.background.neutral / brand / status.error、寸法は dimension.size と space、文字は font.label。',
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Get in touch' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const Primary: Story = { args: { variant: 'primary' } };

export const Secondary: Story = { args: { variant: 'secondary' } };

export const Tertiary: Story = { args: { variant: 'tertiary' } };

export const Danger: Story = { args: { variant: 'danger', children: 'Delete work' } };

export const Variants: Story = {
  render: (args) => (
    <div style={row}>
      <Button {...args} variant="default">Default</Button>
      <Button {...args} variant="primary">Primary</Button>
      <Button {...args} variant="secondary">Secondary</Button>
      <Button {...args} variant="tertiary">Tertiary</Button>
      <Button {...args} variant="danger">Danger</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={row}>
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
    </div>
  ),
};

/** Every variant shares one disabled look (Figma 39:426); hover and pressed do not change it. */
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div style={row}>
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant} iconBefore={ArrowLeft}>{variant}</Button>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole('button')) {
      await expect(button).toBeDisabled();
      await expectDisabledLook(canvasElement, button);
    }
    const primary = within(canvasElement).getByRole('button', { name: 'primary' });
    await userEvent.hover(primary);
    await expectDisabledLook(canvasElement, primary);
  },
};

/** secondary's border sits inside its width like Figma's inside stroke (DEV-167): the same label gives the same width
    as default, and disabling it (border made transparent) does not shift it. */
export const SecondaryWidths: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={row} data-testid={`widths-${size}`}>
          <Button {...args} size={size} variant="default">Label</Button>
          <Button {...args} size={size} variant="secondary">Label</Button>
          <Button {...args} size={size} variant="secondary" disabled>Label</Button>
          <Button {...args} size={size} variant="secondary" iconBefore={Plus}>Label</Button>
          <Button {...args} size={size} variant="default" iconBefore={Plus}>Label</Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const size of ['sm', 'md', 'lg']) {
      const buttons = within(within(canvasElement).getByTestId(`widths-${size}`)).getAllByRole('button');
      const [base, secondary, disabled, withIcon, defaultWithIcon] = buttons.map((b) => b.getBoundingClientRect());
      await expect(secondary!.width).toBe(base!.width);
      await expect(disabled!.width).toBe(base!.width);
      await expect(secondary!.height).toBe(base!.height);
      await expect(disabled!.height).toBe(base!.height);
      await expect(withIcon!.width).toBe(defaultWithIcon!.width);
      await expect(getComputedStyle(buttons[1]!).borderTopWidth).toBe('1px');
    }
  },
};

/** Every variant carries a real 1px border inside its width (DEV-226): transparent except on secondary, so forced-colors
    mode (where backgrounds drop out) paints it and every button keeps a visible edge. Widths match across variants. */
export const BorderEdges: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={row} data-testid={`edges-${size}`}>
          {variants.map((variant) => (
            <Button key={variant} {...args} size={size} variant={variant}>Label</Button>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const size of ['sm', 'md', 'lg']) {
      const buttons = within(within(canvasElement).getByTestId(`edges-${size}`)).getAllByRole('button');
      const width = buttons[0]!.getBoundingClientRect().width;
      for (const button of buttons) {
        const style = getComputedStyle(button);
        await expect(style.borderTopStyle).toBe('solid');
        await expect(style.borderTopWidth).toBe('1px');
        await expect(button.getBoundingClientRect().width).toBe(width);
        if (button.dataset.variant !== 'secondary') await expect(style.borderTopColor).toBe('rgba(0, 0, 0, 0)');
      }
    }
  },
};

/** Rendered as <a>: Base UI keeps button semantics (role="button", keyboard) while the element navigates. */
export const AsLink: Story = {
  args: { render: <a href="#contact" />, children: 'Get in touch' },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Get in touch' });
    await expect(button.tagName).toBe('A');
    await expect(button).toHaveAttribute('href', '#contact');
  },
};

/** rounded: sm radius.200 (8) / md・lg radius.300 (12), drawn 1.6 times larger with corner-shape. pill: radius.full. */
export const Shapes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)' }}>
      {(['rounded', 'pill'] as const).map((shape) => (
        <div key={shape} style={row}>
          <Button {...args} shape={shape} size="sm">Small</Button>
          <Button {...args} shape={shape} size="md">Medium</Button>
          <Button {...args} shape={shape} size="lg">Large</Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [sm, md, lg, pillSm] = within(canvasElement).getAllByRole('button');
    // 1.6 times the token in browsers with corner-shape (styles/corner.module.css), the token itself elsewhere.
    // superellipse(1) is how the browser reports `round`.
    const smooth = CSS.supports('corner-shape', 'superellipse(1.8)');
    const cornerOf = (button: HTMLElement) => {
      const style = getComputedStyle(button);
      return [style.borderTopLeftRadius, style.getPropertyValue('corner-top-left-shape')];
    };
    await expect(cornerOf(sm!)).toEqual(smooth ? ['12.8px', 'superellipse(1.8)'] : ['8px', '']);
    await expect(cornerOf(md!)).toEqual(smooth ? ['19.2px', 'superellipse(1.8)'] : ['12px', '']);
    await expect(cornerOf(lg!)).toEqual(smooth ? ['19.2px', 'superellipse(1.8)'] : ['12px', '']);
    await expect(cornerOf(pillSm!)).toEqual(['9999px', smooth ? 'superellipse(1)' : '']);
  },
};

export const Pill: Story = { args: { shape: 'pill', variant: 'primary' } };

/** The side of a pill where the label comes first is one step wider: 16 / 20 / 24. Next to an icon or the Spinner it is 12 / 16 / 20. */
export const PillInsets: Story = {
  args: { shape: 'pill', children: 'Send' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={{ ...row, flexWrap: 'wrap' }}>
          <Button {...args} size={size} />
          <Button {...args} size={size} iconBefore={ArrowLeft} />
          <Button {...args} size={size} iconAfter={ArrowRight} />
          <Button {...args} size={size} iconBefore={ArrowLeft} iconAfter={ArrowRight} />
          <Button {...args} size={size} loading />
          <Button {...args} size={size} loading iconBefore={ArrowLeft} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button', { name: 'Send' });
    await expect(buttons).toHaveLength(18);
    for (const [i, button] of buttons.entries()) {
      const box = button.getBoundingClientRect(), icon = { sm: 12, md: 16, lg: 20 }[button.dataset.size!]!, text = icon + 4;
      const left = button.firstElementChild!.getBoundingClientRect().left - box.left, right = box.right - button.lastElementChild!.getBoundingClientRect().right;
      const want = [[text, text], [icon, text], [text, icon], [icon, icon], [icon, text], [icon, text]][i % 6]!;
      await expect(Math.abs(left - want[0]!) + Math.abs(right - want[1]!)).toBeLessThan(0.05);
    }
    for (const at of [0, 6, 12]) await expect(buttons[at + 5]!.offsetWidth).toBe(buttons[at + 1]!.offsetWidth); // loading keeps the width
  },
};

/** Icons are 16px for sm / md and 20px for lg; icon.inverse on primary / danger, icon.default elsewhere. */
export const WithIcons: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)' }}>
      {(['default', 'primary', 'secondary', 'tertiary', 'danger'] as const).map((variant) => (
        <div key={variant} style={row}>
          <Button {...args} variant={variant} size="sm" iconBefore={Plus}>Add work</Button>
          <Button {...args} variant={variant} size="md" iconBefore={ArrowLeft}>Back</Button>
          <Button {...args} variant={variant} size="lg" iconAfter={ArrowRight}>Next</Button>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const back = within(canvasElement).getAllByRole('button', { name: 'Back' })[0]!;
    // Decorative: the label alone is the accessible name.
    await expect(back.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  },
};

/** The Spinner takes the iconBefore slot (Figma: width grows by icon + gap when there is no iconBefore). */
export const Loading: Story = {
  args: { loading: true, variant: 'primary', children: 'Saving' },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Saving' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).not.toBeDisabled(); // stays focusable
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    button.focus();
    await expect(button).toHaveFocus();
    // The surface is unchanged while loading (only an explicit disabled switches to the disabled look).
    await expect(getComputedStyle(button).backgroundColor).not.toBe(tokenColor(canvasElement, '--ac-color-background-disabled'));
    await expect(getComputedStyle(button.querySelector(glyphSelector)!).color).toBe(tokenColor(canvasElement, '--ac-color-icon-inverse'));
  },
};

export const LoadingStates: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)' }}>
      {(['default', 'primary', 'secondary', 'tertiary', 'danger'] as const).map((variant) => (
        <div key={variant} style={row}>
          <Button {...args} variant={variant} size="sm" loading>Saving</Button>
          <Button {...args} variant={variant} size="md" loading iconBefore={Plus}>Saving</Button>
          <Button {...args} variant={variant} size="lg" loading>Saving</Button>
        </div>
      ))}
      <div style={row} data-testid="growth">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <span key={size} style={row}>
            <Button {...args} variant="default" size={size}>Saving</Button>
            <Button {...args} variant="default" size={size} loading>Saving</Button>
          </span>
        ))}
      </div>
    </div>
  ),
  /* Figma 39:426 Loading vs Default widths: +20 / +22 / +28 (Spinner 16 + gap 4, 16 + 6, 20 + 8). */
  play: async ({ canvasElement }) => {
    const buttons = within(within(canvasElement).getByTestId('growth')).getAllByRole('button');
    const growth = [0, 2, 4].map((i) => buttons[i + 1]!.getBoundingClientRect().width - buttons[i]!.getBoundingClientRect().width);
    await expect(growth).toEqual([20, 22, 28]);
  },
};

export const FullWidth: Story = {
  args: { fullWidth: true, variant: 'primary', iconAfter: ArrowRight },
  render: (args) => (
    <div style={{ width: 320 }}>
      <Button {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button');
    await expect(button.getBoundingClientRect().width).toBe(320);
  },
};

/** An explicit disabled keeps its look while loading, whatever the element or focusability (Codex P2 on PR #4). */
export const DisabledWhileLoading: Story = {
  args: { disabled: true, loading: true, variant: 'primary' },
  render: (args) => (
    <div style={row}>
      <Button {...args}>Native</Button>
      <Button {...args} render={<a href="#save" />}>Link</Button>
      <Button {...args} focusableWhenDisabled>Focusable</Button>
    </div>
  ),
  /* The Spinner takes icon.disabled too (2026-10-28), not primary's icon.inverse. */
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ['Native', 'Link', 'Focusable']) {
      const button = canvas.getByRole('button', { name });
      await expect(button).toHaveAttribute('aria-busy', 'true');
      await expectDisabledLook(canvasElement, button);
    }
  },
};

/** On and off: `pressed` sets aria-pressed, and the label does not change. Without it there is no aria-pressed. */
export const Pressed: Story = {
  args: { children: 'Mute', iconBefore: Plus },
  render: function Render(args) {
    const [on, setOn] = useState(false);
    return (
      <div style={row}>
        <Button {...args} pressed={on} onClick={() => setOn(!on)} />
        <Button {...args}>Plain</Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Plain' })).not.toHaveAttribute('aria-pressed');
    const mute = canvas.getByRole('button', { name: 'Mute' });
    await expect(mute).toHaveAttribute('aria-pressed', 'false');
    await expect(getComputedStyle(mute).color).toBe(tokenColor(canvasElement, '--ac-color-text-default'));
    const width = mute.getBoundingClientRect().width;
    await userEvent.click(mute);
    await expect(mute).toHaveAttribute('aria-pressed', 'true');
    const selected = tokenColor(canvasElement, '--ac-color-text-selected');
    await waitFor(() => expect(getComputedStyle(mute).color).toBe(selected)); // after the transition
    await expect(mute.getBoundingClientRect().width).toBe(width);
  },
};

/** The selected look is one for every variant. Loading keeps it, disabled does not. The a11y check covers its contrast. */
export const PressedStates: Story = {
  args: { pressed: true, iconBefore: Plus },
  render: (args) => (
    <div style={row}>
      {variants.map((variant) => <Button key={variant} {...args} variant={variant}>{variant}</Button>)}
      <Button {...args} loading>loading</Button>
      <Button {...args} disabled>disabled</Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of [...variants, 'loading']) {
      const button = canvas.getByRole('button', { name });
      const style = getComputedStyle(button);
      await expect(style.backgroundColor).toBe(tokenColor(canvasElement, '--ac-color-background-selected-hovered'));
      await expect(style.color).toBe(tokenColor(canvasElement, '--ac-color-text-selected'));
      await expect(style.borderTopColor).toBe('rgba(0, 0, 0, 0)');
      await expect(getComputedStyle(button.querySelector(glyphSelector)!).color).toBe(style.color);
    }
    await expectDisabledLook(canvasElement, canvas.getByRole('button', { name: 'disabled' }));
  },
};

export const PressedStatesDark: Story = { ...PressedStates, globals: { theme: 'dark' } };

/** Hovered and pressed take 100ms (transition.feedback). While pressed the button shrinks to 0.98, except when it is
    disabled or loading, or the visitor asked for reduced motion. Nothing around it moves, and a press on the very edge
    still clicks. Hold a button down to see it. */
export const PressMotion: Story = {
  render: (args) => (
    // The link stays here: Storybook opens links in the parent page, which would close the test.
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)', width: 480 }} onClick={(event) => event.preventDefault()}>
      <div style={row}>
        <Button {...args}>Before</Button>
        <Button {...args} variant="primary" iconBefore={Plus}>Button</Button>
        <Button {...args} variant="secondary" shape="pill" render={<a href="#press" />}>Link</Button>
        <Button {...args}>After</Button>
      </div>
      <Button {...args} fullWidth size="lg">Wide</Button>
      <div style={row}>
        <Button {...args} disabled>Disabled</Button>
        <Button {...args} disabled focusableWhenDisabled>Focusable</Button>
        <Button {...args} loading>Loading</Button>
      </div>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const get = (name: string) => canvas.getByRole('button', { name });
    const style = getComputedStyle(get('Button'));
    await expect(style.transitionProperty).toBe('background-color, color, scale');
    await expect(style.transitionDuration).toBe('0.1s, 0.1s, 0.1s');
    if (!canPress) return;
    // Tests end every transition at once (endMotion): without that, this reads the first value of the transition.
    const probe = get('Before');
    probe.style.scale = '0.5';
    await expect(getComputedStyle(probe).scale).toBe('0.5');
    probe.style.scale = '';
    await expect(getComputedStyle(probe).scale).toBe('none'); // back at its size before the motion returns
    realMotion();
    await document.fonts.ready; // the widths below change with the font

    const boxes = () => ['Before', 'After'].map((name) => get(name).getBoundingClientRect().toJSON());
    const around = boxes();
    let clicks = 0;
    for (const name of ['Button', 'Link', 'Wide']) {
      const button = get(name);
      const { left, right, top, height, width } = button.getBoundingClientRect();
      for (const x of [left + 0.5, right - 0.5]) {
        const release = await press(x, top + height / 2);
        await settled(button);
        await expect(getComputedStyle(button).scale).toBe('0.98');
        await expect(button.getBoundingClientRect().width).toBeCloseTo(width * 0.98, 1);
        await expect(boxes()).toEqual(around);
        await release();
        await expect(args.onClick).toHaveBeenCalledTimes(++clicks);
        await settled(button);
        await expect(button.getBoundingClientRect().width).toBe(width);
      }
    }
    for (const name of ['Disabled', 'Focusable', 'Loading']) {
      const button = get(name);
      const { left, top, height, width } = button.getBoundingClientRect();
      const release = await press(left + width / 2, top + height / 2);
      await settled(button);
      await expect(button.getBoundingClientRect().width).toBe(width);
      await release();
    }
    await expect(args.onClick).toHaveBeenCalledTimes(clicks);
    await withReducedMotion(async () => {
      const button = get('Button');
      const { left, top, height, width } = button.getBoundingClientRect();
      const release = await press(left + width / 2, top + height / 2);
      await expect(button.matches(':active')).toBe(true);
      await expect(button.getBoundingClientRect().width).toBe(width);
      await expect(getComputedStyle(button).backgroundColor).toBe(tokenColor(canvasElement, '--ac-color-background-brand-bold-pressed'));
      await release();
    });
  },
};

const LONG_LABEL = '作品の制作の過程と、使った道具と、配色の決め方をまとめた資料を申し込む';

/** A label that does not fit ends in "…". The button stays inside its parent and one line high, and the name stays whole. */
export const LongLabel: Story = {
  args: { children: LONG_LABEL },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-400)', justifyItems: 'start', width: 200 }}>
      {(['sm', 'md', 'lg'] as const).map((size) => <Button key={size} {...args} size={size} />)}
      <Button {...args} iconBefore={ArrowLeft} />
      <Button {...args} iconAfter={ArrowRight} shape="pill" />
      <Button {...args} loading />
      <Button {...args} fullWidth />
      <Button {...args} render={<a href="#contact" />} />
      <div style={{ display: 'flex' }}>
        <span>資料は、申し込んだ人だけに送ります。届くまでに二日ほどかかります。</span>
        <Button {...args}>Short</Button>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button', { name: LONG_LABEL });
    await expect(buttons).toHaveLength(8);
    for (const button of buttons) {
      const box = button.getBoundingClientRect(), label = within(button).getByText(LONG_LABEL);
      await expect([box.width, box.height]).toEqual([200, { sm: 32, md: 40, lg: 48 }[button.dataset.size!]]);
      await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      await expect(getComputedStyle(label).textOverflow).toBe('ellipsis');
      // Nothing reaches into the inset, and the glyph keeps its size.
      const inset = parseFloat(getComputedStyle(button).paddingRight) + 1;
      for (const part of button.children) {
        const out = button.dataset.shape === 'pill' && part.matches('svg') ? 4 : 0; // the icon of a pill goes 4px into it
        await expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(box.right - inset + out + 0.01);
      }
      const glyph = button.querySelector(glyphSelector) ?? button.querySelector('[aria-hidden="true"]');
      if (glyph) await expect(glyph.getBoundingClientRect().width).toBe(16);
    }
    // Next to a text that can wrap, the text gives way.
    const short = within(canvasElement).getByText('Short');
    await expect(short.scrollWidth).toBeLessThanOrEqual(short.clientWidth);
  },
};
