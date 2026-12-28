import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { AvatarGroup } from './AvatarGroup';
import { people } from './avatar.testing';

const stack = { display: 'grid', gap: 'var(--ac-dimension-space-400)', justifyItems: 'start' } as const;
const sizes = [['xs', 24, 4], ['sm', 32, 4], ['md', 40, 6], ['lg', 48, 8]] as const;

const meta = {
  title: 'Components/AvatarGroup',
  component: AvatarGroup,
  args: { label: '参加者', people, moreLabel: 'ほか{count}人' },
  argTypes: { size: { control: 'radio', options: sizes.map(([size]) => size) }, people: { control: false } },
  parameters: {
    docs: {
      description: {
        component: '複数の人をまとめて見せる部品。左の人が手前で、4人（変更できる）を超えた分は「+3」のようにまとめる。押せない。1人だけならAvatarを使う。',
      },
    },
  },
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const read = (list: HTMLElement) => within(list).getAllByRole('img').map((avatar) => avatar.getAttribute('aria-label'));

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', { name: '参加者' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(5);
    await expect(read(list)).toEqual(['青木 陽', 'Mina Sato', 'Mei Suzuki', '林 春', 'ほか3人']);
    await expect(within(list).getByText('+3')).toBeVisible();
  },
};

export const Dark: Story = { ...Default, globals: { theme: 'dark' } };

/** They overlap by 4, 4, 6 and 8px, and the edge of the one before is cut out of the next one. */
export const Sizes: Story = {
  render: (args) => <div style={stack}>{sizes.map(([size]) => <AvatarGroup key={size} {...args} size={size} data-testid={size} />)}</div>,
  play: async ({ canvasElement }) => {
    for (const [size, px, overlap] of sizes) {
      const avatars = within(within(canvasElement).getByTestId(size)).getAllByRole('img');
      const boxes = avatars.map((avatar) => avatar.getBoundingClientRect());
      for (const [index, box] of boxes.entries()) {
        await expect([box.width, box.height]).toEqual([px, px]);
        if (index > 0) await expect(boxes[index - 1]!.right - box.left).toBeCloseTo(overlap, 2);
      }
      const cut = avatars.map((avatar) => getComputedStyle(avatar.firstElementChild!).maskImage !== 'none');
      await expect(cut).toEqual([false, true, true, true, true]);
    }
  },
};

/** As many as `max` are all shown, one more starts the "+1". Nobody = nothing. */
export const HowMany: Story = {
  render: (args) => (
    <div style={stack}>
      {[0, 1, 4, 5].map((count) => <AvatarGroup key={count} {...args} label={`${count}人`} people={people.slice(0, count)} />)}
      <AvatarGroup {...args} label="2人まで" max={2} />
      <AvatarGroup {...args} label="多い" size="lg" people={Array.from({ length: 250 }, (_, index) => ({ name: `Member ${index + 1}` }))} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('list', { name: '0人' })).toBeNull();
    await expect(read(canvas.getByRole('list', { name: '1人' }))).toEqual(['青木 陽']);
    await expect(read(canvas.getByRole('list', { name: '4人' }))).toHaveLength(4);
    await expect(canvas.getByRole('list', { name: '4人' })).not.toHaveTextContent('+');
    await expect(read(canvas.getByRole('list', { name: '5人' })).at(-1)).toBe('ほか1人');
    await expect(read(canvas.getByRole('list', { name: '2人まで' }))).toEqual(['青木 陽', 'Mina Sato', 'ほか5人']);
    const many = canvas.getByRole('list', { name: '多い' });
    await expect(within(many).getByText('+99')).toBeVisible();
    await expect(read(many).at(-1)).toBe('ほか246人');
  },
};
