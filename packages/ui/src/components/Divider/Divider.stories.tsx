import type { Meta, StoryObj } from '@storybook/react-vite';
import { Download, Share2, Volume2 } from 'lucide-react';
import { expect, within } from 'storybook/test';
import { IconButton } from '../IconButton/IconButton';
import { Divider } from './Divider';

const column = { display: 'grid', gap: 'var(--ac-dimension-space-400)' } as const;
const row = { display: 'flex', alignItems: 'center', gap: 'var(--ac-dimension-space-200)' } as const;
const text = { margin: 0, font: 'var(--ac-font-body-md-font-weight) var(--ac-font-body-md-font-size) / var(--ac-font-body-md-line-height) var(--ac-font-body-md-font-family)', color: 'var(--ac-color-text-default)' } as const;

const meta = {
  title: 'Components/Divider',
  component: Divider,
  argTypes: { orientation: { control: 'radio', options: ['horizontal', 'vertical'] }, role: { control: 'radio', options: [undefined, 'separator'] } },
  parameters: {
    docs: {
      description: {
        component: '内容を分ける線。余白は持たないので、置く側のgapで空ける。余白だけで分かれて見えるときは使わない。ふだんは飾りで、読み上げない。',
      },
    },
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** As wide as its place, 1px, no space of its own, and nothing for screen readers. */
export const Default: Story = {
  render: (args) => (
    <div style={column}>
      <p style={text}>Webサイトの制作</p>
      <Divider {...args} data-testid="line" />
      <p style={text}>デザインシステム</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const line = canvas.getByTestId('line');
    const [box, place] = [line.getBoundingClientRect(), line.parentElement!.getBoundingClientRect()];
    await expect([box.width, box.height]).toEqual([place.width, 1]);
    await expect(getComputedStyle(line).margin).toBe('0px');
    await expect(canvas.queryByRole('separator')).toBeNull();
    await expect(line).toHaveAttribute('aria-hidden', 'true');
    const probe = document.createElement('i');
    probe.style.color = 'var(--ac-color-border-subtle)';
    line.parentElement!.append(probe);
    await expect(getComputedStyle(line).borderTopColor).toBe(getComputedStyle(probe).color);
    probe.remove();
  },
};

export const Dark: Story = { ...Default, globals: { theme: 'dark' } };

/** As high as the row, whatever the row does with its other items. */
export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <div style={row}>
      <IconButton label="音量" icon={Volume2} />
      <Divider {...args} data-testid="line" />
      <IconButton label="共有する" icon={Share2} />
      <IconButton label="ダウンロード" icon={Download} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { width, height } = within(canvasElement).getByTestId('line').getBoundingClientRect();
    await expect([width, height]).toEqual([1, 40]);
  },
};

/** In a column that centers its items, the line still has a length. */
export const InCenteredColumn: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 320, gap: 'var(--ac-dimension-space-400)' }}>
      <p style={text}>前半</p>
      <Divider data-testid="line" />
      <p style={text}>後半</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { width, height } = within(canvasElement).getByTestId('line').getBoundingClientRect();
    await expect([width, height]).toEqual([320, 1]);
  },
};

/** `role="separator"` where the subject changes: screen readers announce it, with its direction. */
export const Separator: Story = {
  args: { role: 'separator' },
  render: (args) => (
    <div style={column}>
      <p style={text}>ここまでが、制作の話です。</p>
      <Divider {...args} />
      <p style={text}>ここからは、音楽の話です。</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const line = within(canvasElement).getByRole('separator');
    await expect(line).toHaveAttribute('aria-orientation', 'horizontal');
    await expect(line).not.toHaveAttribute('aria-hidden');
  },
};
