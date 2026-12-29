import type { Meta, StoryObj } from '@storybook/react-vite';
import { CircleAlert, CircleCheck, Clock, Info, TriangleAlert } from 'lucide-react';
import { expect, within } from 'storybook/test';
import { Badge } from './Badge';

const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--ac-dimension-space-200)', alignItems: 'center' } as const;
const stack = { display: 'grid', gap: 'var(--ac-dimension-space-400)' } as const;
const statuses = [
  { status: 'neutral', label: 'Draft', icon: Clock },
  { status: 'success', label: 'Published', icon: CircleCheck },
  { status: 'warning', label: 'Pending', icon: TriangleAlert },
  { status: 'error', label: 'Failed', icon: CircleAlert },
  { status: 'info', label: 'Updated', icon: Info },
] as const;
const emphases = ['subtle', 'bold'] as const;

/** Resolves a color token to the computed rgb() string, so a play function can compare it with an element. */
function tokenColor(canvasElement: HTMLElement, token: string) {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  canvasElement.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: 'Published' },
  argTypes: {
    status: { control: 'radio', options: statuses.map(({ status }) => status) },
    emphasis: { control: 'radio', options: emphases },
    size: { control: 'radio', options: ['sm', 'md'] },
    iconBefore: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '公開中や失敗などの状態を示す部品。押せない。色だけに頼らず、必ず文字を入れる。分類にはTag、件数にはBadgeCountを使う。',
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 5 statuses × 2 emphases. The a11y check of this story and of StatusesDark covers the contrast in both modes. */
export const Statuses: Story = {
  render: (args) => (
    <div style={stack}>
      {emphases.map((emphasis) => (
        <div key={emphasis} style={row} data-testid={emphasis}>
          {statuses.map(({ status, label }) => (
            <Badge key={status} {...args} status={status} emphasis={emphasis}>{label}</Badge>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const seen = new Set<string>();
    for (const emphasis of emphases) {
      for (const { status, label } of statuses) {
        const style = getComputedStyle(within(within(canvasElement).getByTestId(emphasis)).getByText(label));
        const step = status === 'neutral' && emphasis === 'subtle' ? 'default-hovered' : emphasis;
        const background = `--ac-color-background-${status === 'neutral' ? 'neutral' : `status-${status}`}-${step}`;
        const boldText = status === 'warning' ? '--ac-color-text-static-black' : '--ac-color-text-inverse';
        const subtleText = status === 'neutral' ? '--ac-color-text-default' : `--ac-color-text-status-${status}-bold`;
        await expect(style.backgroundColor).toBe(tokenColor(canvasElement, background));
        await expect(style.color).toBe(tokenColor(canvasElement, emphasis === 'bold' ? boldText : subtleText));
        seen.add(style.backgroundColor);
      }
    }
    // An unknown token would make both sides fall back to the same color, so the colors must also differ.
    await expect(seen.size).toBe(10);
  },
};

export const StatusesDark: Story = { ...Statuses, globals: { theme: 'dark' } };

/** sm 20px / md 24px, both with radius.100 (4px), drawn 1.6 times larger with corner-shape. */
export const Sizes: Story = {
  render: (args) => (
    <div style={row}>
      <Badge {...args} size="sm">Small</Badge>
      <Badge {...args} size="md">Medium</Badge>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const smooth = CSS.supports('corner-shape', 'superellipse(1.8)');
    for (const [label, height, inset] of [['Small', 20, '6px'], ['Medium', 24, '8px']] as const) {
      const badge = within(canvasElement).getByText(label);
      const style = getComputedStyle(badge);
      await expect(badge.getBoundingClientRect().height).toBe(height);
      await expect(style.paddingLeft).toBe(inset);
      await expect([style.borderTopLeftRadius, style.getPropertyValue('corner-top-left-shape')]).toEqual(smooth ? ['6.4px', 'superellipse(1.8)'] : ['4px', '']);
    }
  },
};

/** 12px icon in the text color. It is decorative: the word carries the status. */
export const WithIcons: Story = {
  render: (args) => (
    <div style={row}>
      {statuses.map(({ status, label, icon }) => (
        <Badge key={status} {...args} status={status} iconBefore={icon}>{label}</Badge>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const icon = within(canvasElement).getByText('Published').querySelector('svg')!;
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon.getBoundingClientRect().width).toBe(12);
  },
};
