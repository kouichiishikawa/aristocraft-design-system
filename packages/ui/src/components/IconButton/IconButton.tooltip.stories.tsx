import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { ArrowLeft, Menu, Play, Send, Share2, X } from 'lucide-react';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { canPress } from '../Button/press.testing';
import { Tooltip } from '../Tooltip/Tooltip';
import { gone, hover, neverShown, shown, tab } from '../Tooltip/tooltip.testing';
import { IconButton } from './IconButton';

const row = { display: 'flex', gap: 'var(--ac-dimension-space-400)', alignItems: 'center' } as const;

/** Room for the box above. */
const room: Decorator = (Story) => <div style={{ padding: '64px 160px' }}><Story /></div>;

const meta = {
  title: 'Components/IconButton (Tooltip)',
  component: IconButton,
  args: { label: '閉じる', icon: X, onClick: fn() },
  decorators: [room],
  parameters: { docs: { description: { component: 'IconButtonの名前（label）は、マウスを乗せたときと、キーボードで選んだときに、自動でTooltipに出る。' } } },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Shown without any extra code. The name stays the aria-label and is not a description too, so it is read once. */
export const Name: Story = {
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: '閉じる' });
    await expect(button).toHaveAttribute('aria-label', '閉じる');
    const before = button.getBoundingClientRect().toJSON();
    await tab();
    const tip = await shown('閉じる');
    await expect(tip).toHaveAttribute('aria-hidden', 'true');
    await expect(button).toHaveAccessibleName('閉じる');
    await expect(button).not.toHaveAttribute('aria-describedby');
    await expect(button.getBoundingClientRect().toJSON()).toEqual(before);
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

export const NameDark: Story = { ...Name, globals: { theme: 'dark' } };

/** A link to another site shows what is read: the name, and that it opens in a new tab. */
export const ExternalLink: Story = {
  render: () => <IconButton label="GitHub" brand="github" href="https://github.com/" external externalLabel="（新しいタブで開く）" />,
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'GitHub （新しいタブで開く）' });
    await expect(link.getAttributeNames().filter((name) => name.toLowerCase() === 'externallabel')).toEqual([]);
    await tab();
    await shown('GitHub （新しいタブで開く）');
  },
};

/** Shown where the focus can go, so that the mouse and the keyboard get the same: not on a plain `disabled` button. */
export const DisabledAndLoading: Story = {
  render: () => (
    <div style={row}>
      <IconButton label="前へ" icon={ArrowLeft} disabled />
      <IconButton label="再生する" icon={Play} loading />
      <IconButton label="申し込む" icon={Send} disabled focusableWhenDisabled />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await tab();
    await shown('再生する');
    await tab();
    await shown('申し込む');
    if (!canPress) return;
    const [previous, play] = within(canvasElement).getAllByRole('button');
    await hover(previous!);
    await neverShown('前へ');
    await hover(play!);
    await shown('再生する');
  },
};

/** No name over the menu that the button opened. A button that only unfolds a part of the page keeps showing it. */
export const MenuOpen: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <div style={row}>
        <IconButton label="メニュー" icon={Menu} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} />
        <IconButton label="説明を開く" icon={Menu} aria-expanded />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'メニュー' });
    await tab();
    await shown('メニュー');
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(button).toHaveFocus(); // the same element: it was not made again
    await gone('メニュー');
    button.blur();
    button.focus();
    await neverShown('メニュー');
    await tab();
    await shown('説明を開く');
  },
};

/** `tooltip={false}` where the name is on the screen already. A Tooltip around it replaces its own, so only one is shown. */
export const OffAndReplaced: Story = {
  render: () => (
    <div style={row}>
      <IconButton label="名前" icon={Share2} tooltip={false} />
      <Tooltip content="このページのURLをコピーします" side="bottom"><IconButton label="共有する" icon={Share2} /></Tooltip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await tab();
    await expect(within(canvasElement).getByRole('button', { name: '名前' })).toHaveFocus();
    await neverShown('名前');
    await tab();
    await shown('このページのURLをコピーします');
    await neverShown('共有する');
    if (!canPress) return;
    within(canvasElement).getByRole('button', { name: '共有する' }).blur();
    await gone('このページのURLをコピーします');
    await hover(within(canvasElement).getByRole('button', { name: '共有する' }));
    await shown('このページのURLをコピーします');
    await neverShown('共有する');
    await expect(within(canvasElement).getByRole('button', { name: '共有する' })).toHaveAccessibleDescription('このページのURLをコピーします');
  },
};
