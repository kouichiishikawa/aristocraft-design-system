import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from 'lucide-react';
import { createRef } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { Tag } from '../Tag/Tag';
import { boxOf, descriptionOf, expectStates, tokenColor } from '../TextField/field.testing';
import { TextArea } from './TextArea';

const grid = { display: 'grid', gap: 'var(--ac-dimension-space-600)' } as const;
const frame: Decorator = (Story) => (
  <div style={{ maxWidth: 'var(--ac-layout-container-prose)', padding: 'var(--ac-dimension-space-400)' }}><Story /></div>
);
const canGrow = CSS.supports('field-sizing', 'content');

const meta = {
  title: 'Components/TextArea',
  component: TextArea,
  args: { label: 'ご相談の内容', description: '決まっていることだけで構いません。', placeholder: '目的、時期、予算など', onValueChange: fn() },
  decorators: [frame],
  argTypes: {
    shape: { control: 'radio', options: ['rounded', 'pill'] },
    top: { control: false },
    bottom: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '複数行の入力欄。3行から始まり、書いた分だけ伸びる。フォームはrounded、チャットの入力欄はpillで `minRows={1}` にする。上下に、添付のカードや送信ボタンを置ける。',
      },
    },
  },
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 3 lines: 6 + 28 × 3 + 6 = 96px. It grows with the text and keeps the same line height. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByRole('textbox', { name: 'ご相談の内容' });
    await expect(area.tagName).toBe('TEXTAREA');
    await expect(descriptionOf(area)).toBe(args.description);
    const height = () => boxOf(area).getBoundingClientRect().height;
    await expect(height()).toBe(96);
    await userEvent.click(canvas.getByText('ご相談の内容'));
    await userEvent.keyboard('1{Enter}2{Enter}3');
    await expect(height()).toBe(96);
    await userEvent.keyboard('{Enter}4{Enter}5');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('1\n2\n3\n4\n5');
    await expect(height()).toBe(canGrow ? 152 : 96);
  },
};

export const States: Story = {
  render: () => (
    <div style={grid}>
      <TextArea label="Default" defaultValue="サイトを作り直したいです。" description="決まっていることだけで構いません。" />
      <TextArea label="Invalid" defaultValue="サイト" error="目的を1行だけでも書いてください。" required />
      <TextArea label="Disabled" defaultValue="サイトを作り直したいです。" disabled />
      <TextArea label="Read only" defaultValue="サイトを作り直したいです。" readOnly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const names = ['Default', 'Invalid', 'Disabled', 'Read only'];
    await expectStates(canvasElement, Object.fromEntries(names.map((name) => [name, canvas.getByRole('textbox', { name })])));
    const invalid = canvas.getByRole('textbox', { name: 'Invalid' });
    await expect(invalid).toBeRequired();
    await expect(invalid).toHaveAttribute('aria-invalid', 'true');
    await expect(descriptionOf(invalid)).toBe('目的を1行だけでも書いてください。');
  },
};

export const StatesDark: Story = { ...States, globals: { theme: 'dark' } };

const chatButtons = (
  <>
    <IconButton icon={Plus} label="ファイルを添付" size="sm" shape="circle" />
    <Button size="sm" shape="pill" variant="primary">送信</Button>
  </>
);

/** The input of a chat: one line at first. The corners stay 24px however tall it gets, and run along those of the Button. */
export const Chat: Story = {
  render: () => (
    <div style={grid}>
      <TextArea label="empty" hideLabel shape="pill" minRows={1} placeholder="作品や進め方について質問できます。" bottom={chatButtons} />
      <TextArea
        label="attached" hideLabel shape="pill" minRows={1} defaultValue={'この資料に近い作品を\n教えてください。'} bottom={chatButtons}
        top={<><Tag onRemove={() => {}}>提案依頼書.pdf</Tag><Tag onRemove={() => {}}>参考資料.pdf</Tag></>}
      />
      <TextArea label="one line" hideLabel shape="pill" minRows={1} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [empty, attached, one] = ['empty', 'attached', 'one line'].map((name) => canvas.getByRole('textbox', { name }));
    await expect(boxOf(one!).getBoundingClientRect().height).toBe(40);
    await expect(boxOf(empty!).getBoundingClientRect().height).toBe(88); // 40 + 8 + 32 + 8
    if (canGrow) await expect(attached!.getBoundingClientRect().height).toBe(68);
    for (const area of [empty!, attached!]) {
      const box = boxOf(area);
      const edge = box.getBoundingClientRect();
      const send = within(box).getByRole('button', { name: '送信' }).getBoundingClientRect();
      await expect([edge.right - send.right, edge.bottom - send.bottom]).toEqual([8, 8]);
      await expect(getComputedStyle(box).borderTopLeftRadius).toBe('24px');
    }
    await expect(canvasElement.querySelector('.undefined')).toBeNull(); // a class that the CSS does not have
    // An empty part of the slot between the two buttons goes to the text.
    await userEvent.click(within(boxOf(empty!)).getByRole('button', { name: '送信' }).parentElement!);
    await expect(empty).toHaveFocus();
  },
};

export const ChatDark: Story = { ...Chat, globals: { theme: 'dark' } };

const ref = createRef<HTMLTextAreaElement>();

/** The count and the props that go to the `<textarea>`. */
export const CountAndPassedProps: Story = {
  render: () => (
    <TextArea
      label="本文" className="mine" ref={ref} id="own" name="body" aria-describedby="note" defaultValue="abc" maxLength={1000} showCount
      description={<span id="note">上限は1000文字です。</span>}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByRole('textbox', { name: '本文' });
    await expect(ref.current).toBe(area);
    await expect(area).toHaveAttribute('id', 'own');
    await expect(area).toHaveAttribute('name', 'body');
    await expect(area).toHaveAttribute('maxlength', '1000');
    await expect(area.closest('.mine')).toBeInTheDocument();
    await userEvent.type(area, 'd{Enter}');
    await expect(canvas.getByText('5 / 1000')).toBeVisible();
    await expect(getComputedStyle(canvas.getByText('5 / 1000')).color).toBe(tokenColor(canvasElement, '--ac-color-text-subtle'));
  },
};

/** As wide as the parent even when the parent aligns its items to the start. Only `fullWidth={false}` is as wide as its content. */
export const FullWidth: Story = {
  render: () => (
    <div data-testid="parent" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      <TextArea label="full" />
      <TextArea label="content" fullWidth={false} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const width = (name: string) => boxOf(canvas.getByRole('textbox', { name })).getBoundingClientRect().width;
    const parent = canvas.getByTestId('parent').getBoundingClientRect().width;
    await expect(width('full')).toBe(parent);
    await expect(width('content')).toBeLessThan(parent);
  },
};
