import type { Meta, StoryObj } from '@storybook/react-vite';
import { BadgeCheck, Building2, Star } from 'lucide-react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, waitFor, within } from 'storybook/test';
import { Link } from '../Link/Link';
import { Avatar, type AvatarSize } from './Avatar';
import { middleIn, people, photo } from './avatar.testing';

const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--ac-dimension-space-300)', alignItems: 'center' } as const;
const stack = { display: 'grid', gap: 'var(--ac-dimension-space-400)' } as const;
const sizes = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64, xxl: 96 } as const satisfies Record<AvatarSize, number>;
const names = Object.keys(sizes) as AvatarSize[];
const shapes = ['circle', 'rounded'] as const;
const colors = ['neutral', 'blue', 'sky', 'cyan', 'teal', 'green', 'lime', 'amber', 'orange', 'red', 'pink', 'purple', 'violet'] as const;
const statuses = ['online', 'away', 'busy', 'offline'] as const;

const faceOf = (avatar: Element) => avatar.firstElementChild!.firstElementChild!;

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  args: { name: '石川 光', src: photo },
  argTypes: {
    size: { control: 'radio', options: names },
    shape: { control: 'radio', options: shapes },
    color: { control: 'select', options: colors },
    status: { control: 'select', options: [undefined, ...statuses] },
    icon: { control: false },
    badgeIcon: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '人や会社、プロジェクト、作品を表す小さな画像。押せないので、リンクやボタンの中に置く。画像が無いときや読めないときは、文字かアイコンを出す。複数の人をまとめるときはAvatarGroupを使う。',
      },
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const avatar = within(canvasElement).getByRole('img', { name: '石川 光' });
    const image = avatar.querySelector('img')!;
    await waitFor(() => expect(image).toBeVisible());
    await expect(image).toHaveAttribute('alt', '');
    await expect(avatar).not.toHaveTextContent('石'); // the initials are gone once the image is there
    await expect(within(canvasElement).getAllByRole('img')).toHaveLength(1); // the name is read once
  },
};

/** 24, 32, 40, 48, 64 and 96px. The letters and the icon are in the middle. */
export const Sizes: Story = {
  render: () => (
    <div style={stack}>
      {shapes.map((shape) => (
        <div key={shape} style={row} data-testid={shape}>
          {names.map((size) => <Avatar key={size} name="Kai Ito" size={size} shape={shape} color="blue" />)}
          {names.map((size) => <Avatar key={size} name="" size={size} shape={shape} />)}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const shape of shapes) {
      const avatars = [...within(canvasElement).getByTestId(shape).children];
      for (const [index, avatar] of avatars.entries()) {
        const px = sizes[names[index % 6]!];
        const { width, height } = avatar.getBoundingClientRect();
        await expect([width, height]).toEqual([px, px]);
        const range = document.createRange();
        range.selectNodeContents(faceOf(avatar).firstElementChild!);
        const content = avatar.querySelector('svg')?.getBoundingClientRect() ?? range.getBoundingClientRect();
        const box = avatar.getBoundingClientRect();
        // The box of a text is rounded to whole pixels, so its middle can be half a pixel off.
        await expect(Math.abs(content.left + content.width / 2 - box.left - px / 2)).toBeLessThanOrEqual(0.5);
        await expect(Math.abs(content.top + content.height / 2 - box.top - px / 2)).toBeLessThanOrEqual(0.5);
      }
    }
    await expect(within(canvasElement).getAllByText('KI')).toHaveLength(10);
    await expect(within(canvasElement).getAllByText('K')).toHaveLength(2); // one letter at 24px
  },
};

/** The background behind the letters, 13 colors. The a11y check covers the contrast in both modes. */
export const Colors: Story = {
  render: () => <div style={row}>{colors.map((color) => <Avatar key={color} name={`Kai ${color}`} color={color} />)}</div>,
  play: async ({ canvasElement }) => {
    const seen = new Set(within(canvasElement).getAllByRole('img').map((avatar) => getComputedStyle(faceOf(avatar)).backgroundColor));
    await expect(seen.size).toBe(13);
  },
};

export const ColorsDark: Story = { ...Colors, globals: { theme: 'dark' } };

const initials = [
  ['Kouichi Ishikawa', 'KI'], ['mary jane watson', 'MW'], ['Madonna', 'M'], ['Élodie Ça', 'ÉÇ'],
  ['石川 光', '石'], ['石川　Hikaru', '石'], ['ゆき', 'ゆ'], ['（仮）青木', '仮'], ['김민준', '김'],
  ['👩‍💻 Dev', '👩‍💻'], ['🇯🇵', '🇯🇵'], ['3rd Floor', '3'],
] as const;

/** The first and the last word in an alphabet, otherwise the first character. Without a letter, an icon. */
export const Initials: Story = {
  render: () => (
    <div style={row}>
      {initials.map(([name]) => <Avatar key={name} name={name} />)}
      <Avatar name="青木 陽" initials="陽" />
      <Avatar name="青木 陽" initials="AOKI" />
      <Avatar name="Star Inc." shape="rounded" icon={Star} />
      <span data-testid="empty" style={row}>
        <Avatar name="" />
        <Avatar name="   " />
        <Avatar name="…" />
        <Avatar name="" shape="rounded" />
      </span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const avatars = canvas.getAllByRole('img').slice(0, initials.length);
    await expect(avatars.map((avatar) => [avatar.getAttribute('aria-label'), avatar.textContent])).toEqual(initials);
    await expect(canvas.getAllByRole('img', { name: '青木 陽' }).map((avatar) => avatar.textContent)).toEqual(['陽', 'AO']);
    await expect(canvas.getByRole('img', { name: 'Star Inc.' }).querySelector('.lucide-star')).toBeVisible();
    const empty = [...canvas.getByTestId('empty').children];
    for (const avatar of empty) await expect(avatar).toHaveTextContent(/^$/);
    await expect(empty.map((avatar) => avatar.querySelector('svg')!.classList.contains('lucide-briefcase'))).toEqual([false, false, false, true]);
    // Nothing to say, so nothing is announced. "…" is a name, though without a letter to show.
    await expect(empty.map((avatar) => avatar.getAttribute('aria-hidden'))).toEqual(['true', 'true', null, 'true']);
  },
};

/** An image that cannot be loaded gives way to the letters or the icon, in a box that does not move. */
export const BrokenImage: Story = {
  render: () => (
    <div style={row}>
      <Avatar name="Kai Ito" src="data:image/png;base64,broken" color="teal" />
      <Avatar name="Haru Studio" src="data:image/png;base64,broken" shape="rounded" icon={Building2} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [letters, icon] = within(canvasElement).getAllByRole('img') as [HTMLElement, HTMLElement];
    for (const avatar of [letters, icon]) {
      await waitFor(() => expect(avatar.querySelector('img')).toHaveAttribute('data-error'));
      await expect(avatar.querySelector('img')).not.toBeVisible();
      await expect(avatar.getBoundingClientRect().width).toBe(40);
    }
    await expect(within(letters).getByText('KI')).toBeVisible();
    await expect(icon.querySelector('svg')).toBeVisible();
  },
};

/** Each status has a shape of its own, so that it can be told without the color. */
export const Statuses: Story = {
  render: () => (
    <div style={stack}>
      {names.map((size) => (
        <div key={size} style={row}>
          {statuses.map((status, index) => <Avatar key={status} {...people[index]!} size={size} status={status} />)}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('img', { name: '青木 陽, Online' })).toHaveLength(6);
    await expect(canvas.getAllByRole('img', { name: 'Mei Suzuki, Busy' })).toHaveLength(6);
    const drawings = statuses.map((status) => canvasElement.querySelector(`svg[data-status='${status}']`)!.innerHTML);
    await expect(new Set(drawings).size).toBe(4);
    const px = names.map((_, index) => canvasElement.querySelectorAll('svg[data-status="online"]')[index]!.getBoundingClientRect().width);
    await expect(px).toEqual([8, 12, 12, 12, 16, 20]);
  },
};

export const StatusesDark: Story = { ...Statuses, globals: { theme: 'dark' } };

/** The middle of every mark is on the edge: status and icon at the lower right, the count at the upper right. */
export const Marks: Story = {
  render: () => (
    <div style={stack}>
      {shapes.map((shape) => (
        <div key={shape} style={{ ...row, gap: 'var(--ac-dimension-space-600)' }}>
          {names.map((size) => <Avatar key={size} data-testid={`${shape}-${size}-status`} name="Kai Ito" src={photo} size={size} shape={shape} status="online" count={3} countLabel="{count} unread" />)}
          {names.map((size) => <Avatar key={size} data-testid={`${shape}-${size}-icon`} name="Kai Ito" color="blue" size={size} shape={shape} badgeIcon={BadgeCheck} badgeLabel="Verified" count={120} countLabel="{count} unread" />)}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const corner = { xs: 4, sm: 8, md: 12, lg: 12, xl: 16, xxl: 24 };
    for (const shape of shapes) {
      for (const size of names) {
        const px = sizes[size];
        const radius = shape === 'circle' ? px / 2 : corner[size];
        const edge = px - radius + radius * Math.SQRT1_2;
        const withStatus = canvas.getByTestId(`${shape}-${size}-status`);
        const status = middleIn(withStatus.querySelector('svg[data-status]')!, withStatus);
        await expect(status.x).toBeCloseTo(edge, 1);
        await expect(status.y).toBeCloseTo(edge, 1);
        const withIcon = canvas.getByTestId(`${shape}-${size}-icon`);
        const small = size === 'xs' || size === 'sm';
        // Too small for the icon and the count: neither drawn nor read.
        await expect(withIcon).toHaveAccessibleName(small ? 'Kai Ito' : 'Kai Ito, Verified, 120 unread');
        await expect(withStatus).toHaveAccessibleName(small ? 'Kai Ito, Online' : 'Kai Ito, Online, 3 unread');
        if (small) continue;
        const icon = middleIn(withIcon.querySelector('.lucide-badge-check')!, withIcon);
        await expect(icon.x).toBeCloseTo(edge, 1);
        await expect(icon.y).toBeCloseTo(edge, 1);
        // "3" is a disc on the edge. "99+" starts at the same place and grows to the right.
        const one = within(withStatus).getByText('3').parentElement!;
        const wide = within(withIcon).getByText('99+').parentElement!;
        const left = (mark: Element, avatar: Element) => mark.getBoundingClientRect().left - avatar.getBoundingClientRect().left;
        // The middle of the left end, not of the box: a digit can be wider than 8px (on Linux), and the box then grows to the right.
        await expect(left(one, withStatus) + 10).toBeCloseTo(edge, 1);
        await expect(middleIn(one, withStatus).y).toBeCloseTo(px - edge, 1);
        await expect(left(wide, withIcon)).toBeCloseTo(left(one, withStatus), 1);
        await expect(wide.getBoundingClientRect().width).toBeGreaterThan(20);
      }
    }
  },
};

export const MarksDark: Story = { ...Marks, globals: { theme: 'dark' } };

/** 0 is nothing to count. */
export const Counts: Story = {
  render: () => (
    <div style={row}>
      {[0, 1, 9, 10, 99, 100].map((count) => <Avatar key={count} name="青木 陽" size="lg" count={count} countLabel="未読{count}件" />)}
      <Avatar name="青木 陽" size="lg" count={3} countLabel="未読メッセージ" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('img').map((avatar) => avatar.getAttribute('aria-label'))).toEqual([
      '青木 陽', '青木 陽, 未読1件', '青木 陽, 未読9件', '青木 陽, 未読10件', '青木 陽, 未読99件', '青木 陽, 未読100件', '青木 陽, 未読メッセージ 3',
    ]);
  },
};

/** The cut shows whatever is behind, not a white line. */
export const OnAnyBackground: Story = {
  render: () => (
    <div style={{ ...row, padding: 'var(--ac-dimension-space-600)', background: 'linear-gradient(90deg, var(--ac-color-background-accent-amber-default), var(--ac-color-background-accent-violet-bold))' }}>
      <Avatar {...people[0]} size="xl" status="online" count={3} countLabel="{count} unread" />
      <Avatar {...people[2]} size="xl" status="away" count={12} countLabel="{count} unread" />
      <Avatar {...people[5]} size="xl" shape="rounded" badgeIcon={BadgeCheck} count={120} countLabel="{count} unread" />
    </div>
  ),
};

/** Next to the same name, only what the text does not say is read. */
export const NextToName: Story = {
  render: () => (
    <div style={stack}>
      <span style={row}><Avatar {...people[0]} skipName /> 青木 陽</span>
      <span style={row}><Avatar {...people[1]} skipName status="busy" statusLabel="取り込み中" /> Mina Sato</span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('img').map((avatar) => avatar.getAttribute('aria-label'))).toEqual(['取り込み中']);
  },
};

/** The avatar names the link around it. */
export const InLink: Story = {
  render: () => <Link href="#aoki" variant="subtle"><Avatar {...people[0]} status="online" statusLabel="オンライン" /></Link>,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: '青木 陽, オンライン' })).toBeVisible();
  },
};

/** From the HTML of the server to the loaded image, the box and the marks stay where they are. */
export const ServerRendered: Story = {
  render: () => <div data-testid="server" />,
  play: async ({ canvasElement }) => {
    const host = within(canvasElement).getByTestId('server');
    const avatar = <Avatar {...people[0]} status="online" />;
    host.innerHTML = renderToString(avatar);
    const places = () => [...host.querySelectorAll('[role="img"], svg')].map((element) => JSON.stringify(element.getBoundingClientRect()));
    const before = places();
    await expect(host).toHaveTextContent('青');
    await expect(host.querySelector('img')).toHaveAttribute('src', photo);
    const errors: unknown[] = [];
    const root = hydrateRoot(host, avatar, { onRecoverableError: (error) => errors.push(error) });
    await waitFor(() => expect(host).not.toHaveTextContent('青'));
    await expect(places()).toEqual(before);
    await expect(errors).toEqual([]);
    root.unmount();
  },
};
