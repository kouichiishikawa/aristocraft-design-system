import type { Meta, StoryObj } from '@storybook/react-vite';
import { Mail } from 'lucide-react';
import { expect, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { BadgeCount } from './BadgeCount';

const meta = {
  title: 'Components/BadgeCount',
  component: BadgeCount,
  args: { count: 3, label: 'Unread messages' },
  parameters: {
    docs: {
      description: {
        component:
          '未読数などの件数を示す部品。99を超えたら「99+」と表示し、読み上げでは何の件数か（label）と実際の数を伝える。',
      },
    },
  },
} satisfies Meta<typeof BadgeCount>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 20px high and at least 20px wide. 99 is shown as is, 100 becomes "99+". */
export const Counts: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--ac-dimension-space-200)' }}>
      {[3, 12, 99, 100].map((count) => <BadgeCount key={count} {...args} count={count} data-testid={`count-${count}`} />)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [count, shown] of [[3, '3'], [12, '12'], [99, '99'], [100, '99+']] as const) {
      const badge = within(canvasElement).getByTestId(`count-${count}`);
      const { width, height } = badge.getBoundingClientRect();
      await expect(height).toBe(20);
      await expect(width).toBeGreaterThanOrEqual(20);
      await expect(badge.querySelector('[aria-hidden="true"]')).toHaveTextContent(new RegExp(`^${shown.replace('+', '\\+')}$`));
    }
  },
};

export const CountsDark: Story = { ...Counts, globals: { theme: 'dark' } };

/** Inside a button, the count becomes part of the button's name, with the exact number. */
export const InButton: Story = {
  args: { count: 120 },
  render: (args) => <Button iconBefore={Mail}>Inbox <BadgeCount {...args} /></Button>,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Inbox Unread messages 120' })).toBeVisible();
  },
};
