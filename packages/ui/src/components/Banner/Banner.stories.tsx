import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { expect, fn, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { Link } from '../Link/Link';
import { bannersIn, gaps, partsOf } from './banner.testing';
import { Banner, type BannerProps, type BannerStatus } from './Banner';

const statuses: BannerStatus[] = ['info', 'success', 'warning', 'error', 'neutral'];
const names: Record<BannerStatus, string> = { info: 'お知らせ', success: '完了', warning: '注意', error: 'エラー', neutral: '案内' };
const onClose = fn();
const button = (label: string, second = false) => <Button size="sm" variant={second ? 'tertiary' : 'default'}>{label}</Button>;
const at = (width: number, children: ReactNode) => <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: `min(100%, ${width}px)` }}>{children}</div>;
const J = (props: BannerProps) => <Banner statusLabel={names[props.status ?? 'info']} closeLabel="閉じる" {...props} />;

const meta = {
  title: 'Components/Banner',
  component: Banner,
  args: { status: 'info', statusLabel: 'お知らせ', closeLabel: '閉じる', children: '明日の2:00〜4:00は、メンテナンスのため使えません。' },
  argTypes: {
    status: { control: 'radio', options: statuses },
    headingLevel: { control: 'radio', options: [undefined, 2, 3, 4, 5, 6] },
    actions: { control: false },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          '消すか、直るまで残るお知らせの箱。中身の中に置く。アイコンは種類で決まる。ボタンは、箱の幅が480px以上なら右、狭ければ文の下に出る。閉じるボタンは `onClose` を渡したときだけ出て、閉じ終わってから `onClose` を呼ぶ。数秒で消える通知はToast、答えるまで進めない確認はDialog、1つの欄の間違いは欄の下のエラーを使う。',
      },
    },
  },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

const wide = (Story: ComponentType) => at(640, <Story />);

/** One line: 56px high, with the icon, the text and the close button on one line. */
export const Default: Story = {
  args: { onClose },
  decorators: [wide],
  play: async ({ canvasElement }) => {
    const [banner] = bannersIn(canvasElement);
    const { box, icon, close } = partsOf(banner!);
    await expect(banner!.getBoundingClientRect().height).toBe(56);
    for (const text of ['32px / 3 serif', '12px / 1 monospace']) { // the text of the page around it adds nothing
      canvasElement.style.font = text;
      await expect(banner!.getBoundingClientRect().height).toBe(56);
    }
    canvasElement.style.font = '';
    await expect(gaps(icon, box)).toEqual([18, 604, 18, 16]);
    await expect(gaps(close!.querySelector('svg')!, box)).toEqual([20, 16, 20, 608]);
    await expect(within(canvasElement).getAllByRole('button', { name: '閉じる' })).toHaveLength(1);
    await expect(banner!.querySelector('[role]')).toBeNull(); // read in its turn, like any other text
  },
};

/** The icon and the ground belong to the status. Its name is read before the text. */
export const Statuses: Story = {
  render: () => at(640, statuses.map((status) => <J key={status} status={status}>この知らせの種類は「{names[status]}」です。</J>)),
  play: async ({ canvasElement }) => {
    const banners = bannersIn(canvasElement);
    await expect(banners.map((one) => one.textContent)).toEqual(statuses.map((status) => `${names[status]}: この知らせの種類は「${names[status]}」です。`));
    const looks = banners.map((one) => partsOf(one));
    await expect(new Set(looks.map(({ box }) => getComputedStyle(box).backgroundColor)).size).toBe(5);
    await expect(new Set(looks.map(({ icon }) => icon.innerHTML)).size).toBe(4); // info and neutral share one
    for (const { icon } of looks) await expect(icon).toHaveAttribute('aria-hidden', 'true');
  },
};

export const WithTitle: Story = {
  render: () => at(640, <>
    <J status="error" title="支払いを確認できませんでした" actions={button('カードを変える')}>カードの有効期限が切れています。別のカードを登録してください。</J>
    <J title="PDFで書き出せるようになりました" headingLevel={2} onClose={onClose} actions={<>{button('PDFで書き出す')}{button('形式を比べる', true)}</>}>設定の「書き出し」から選べます。これまでの形式も、そのまま使えます。</J>
  </>),
  play: async ({ canvasElement }) => {
    const [first, second] = bannersIn(canvasElement);
    await expect(first!.getBoundingClientRect().height).toBe(80);
    // Text unless a level is given.
    await expect(within(canvasElement).getAllByRole('heading').map((one) => one.textContent)).toEqual(['PDFで書き出せるようになりました']);
    await expect(within(second!).getByRole('heading', { level: 2 }).getBoundingClientRect().height).toBe(24);
    // The button has the same 12 above and at the right, and the icon stands where it does without a title.
    const { box, icon, actions } = partsOf(first!);
    await expect(gaps(actions!.firstElementChild!, box).slice(0, 2)).toEqual([12, 12]);
    await expect(actions!.firstElementChild!.getBoundingClientRect().height).toBe(32);
    await expect(gaps(icon, box)[0]).toBe(18);
  },
};

/** The box looks at its own width: 480 has the buttons at the right, 479 below the text. */
export const Widths: Story = {
  render: () => <>{[480, 479, 343].map((width) => <div key={width} style={{ width, marginBlockEnd: 12 }}>
    <J status="warning" onClose={onClose} actions={<>{button('容量を増やす')}{button('あとで', true)}</>}>保存できる容量は、残り1GBです。</J>
  </div>)}</>,
  play: async ({ canvasElement }) => {
    const sides = bannersIn(canvasElement).map((banner) => {
      const { box, words, actions } = partsOf(banner);
      const [text, buttons] = [words.getBoundingClientRect(), actions!.getBoundingClientRect()];
      return [buttons.top >= text.bottom, buttons.left >= text.right, gaps(actions!, box)[buttons.left >= text.right ? 0 : 2]];
    });
    await expect(sides).toEqual([[false, true, 12], [true, false, 16], [true, false, 16]]);
  },
};

/** Nothing is cut: long texts, long names of buttons, long words. */
export const LongText: Story = {
  render: () => {
    const all = (width: number) => at(width, <>
      <J status="warning" title="Safari 15より前のブラウザでは、2027年4月1日から、作品の編集と公開ができなくなります" onClose={onClose} actions={button('対応するブラウザを見る')}>
        見るだけなら、これまでのブラウザでも使えます。Your existing works stay online. くわしくは<Link href="#news">お知らせ</Link>を読んでください。
      </J>
      <J status="error" actions={<>{button('別の支払い方法を登録する')}{button('Contact the support team', true)}</>}>Pneumonoultramicroscopicsilicovolcanoconiosis_and_an_address_without_any_space</J>
    </>);
    return <div style={{ display: 'grid', gap: 24 }}>{all(640)}{all(480)}{all(280)}</div>;
  },
  play: async ({ canvasElement }) => {
    for (const banner of bannersIn(canvasElement)) {
      const { box, words, actions } = partsOf(banner);
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
      await expect(words.scrollWidth).toBeLessThanOrEqual(words.clientWidth);
      for (const one of actions!.children) await expect(Math.min(...gaps(one, box))).toBeGreaterThanOrEqual(12);
      const [text, buttons] = [words.getBoundingClientRect(), actions!.getBoundingClientRect()];
      await expect(buttons.left >= text.right || buttons.top >= text.bottom).toBe(true);
      for (const one of actions!.children) {
        await expect(one.getBoundingClientRect().height).toBe(32); // not stretched to the height of the text
        for (const part of one.querySelectorAll('span')) await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth || part.scrollWidth); // no …
      }
    }
  },
};

export const InDialog: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Dialog title="連絡先を編集" defaultOpen closeLabel="閉じる">
      {at(520, statuses.map((status) => <J key={status} status={status}>保存すると、公開中のページにもすぐ反映されます。</J>))}
    </Dialog>
  ),
};
