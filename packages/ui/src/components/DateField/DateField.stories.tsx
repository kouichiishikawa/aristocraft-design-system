import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { boxes, red, texts } from './date-field.testing';
import { DateField } from './DateField';
import { boxOf, descriptionOf, doubledText, expectStates, tokenColor } from '../TextField/field.testing';

const onValueChange = fn();
const BIRTHDAY = '1990-04-12';

const meta = {
  title: 'Components/DateField',
  component: DateField,
  args: { label: '生年月日', onValueChange },
  argTypes: { size: { control: 'radio', options: ['sm', 'md', 'lg'] }, words: { control: false } },
  beforeEach: () => { onValueChange.mockClear(); },
  parameters: {
    docs: {
      description: {
        component: '誕生日のような、覚えている遠い日付を、年・月・日の3つの欄で打つ。値は `"1990-04-12"`。近い日付や、曜日を見て選ぶ日付にはDatePickerを使う。',
      },
    },
  },
  decorators: [(Story) => <div style={{ width: 312, maxWidth: '100%' }}><Story /></div>],
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;
const rect = (element: Element) => element.getBoundingClientRect();
const widths = (canvas: HTMLElement, name?: string) => boxes(canvas, name).map((input) => rect(boxOf(input)).width);

/** The sizes of the approved drawing in Figma. */
export const Default: Story = {
  args: { defaultValue: BIRTHDAY, description: '例: 1990年4月12日' },
  play: async ({ canvasElement }) => {
    const inputs = boxes(canvasElement), [a, b] = inputs.map((input) => rect(boxOf(input)));
    await expect(texts(canvasElement)).toEqual(['1990', '4', '12']);
    await expect(widths(canvasElement)).toEqual([104, 80, 80]);
    await expect([b!.left - a!.right, b!.top - a!.top, a!.height, rect(within(canvasElement).getByRole('group')).height]).toEqual([8, 0, 40, 96]);
    await expect(within(canvasElement).getByRole('group')).toHaveAccessibleName('生年月日');
    for (const [i, name] of ['年', '月', '日'].entries()) await expect(inputs[i]!).toHaveAccessibleName(`生年月日 ${name}`);
    await expect(inputs.map(descriptionOf)).toEqual(Array(3).fill('例: 1990年4月12日'));
    await expect(inputs.map((input) => [input.inputMode, input.autocomplete])).toEqual(Array(3).fill(['numeric', 'off']));
    await expect(getComputedStyle(within(canvasElement).getByText('年')).color).toBe(tokenColor(canvasElement, '--ac-color-text-subtle'));
    await userEvent.click(within(canvasElement).getByText('生年月日')); // as a label does
    await expect(inputs[0]).toHaveFocus();
    await userEvent.click(within(canvasElement).getByText('日'));
    await expect(inputs[2]).toHaveFocus();
  },
};
export const Dark: Story = { ...Default, globals: { theme: 'dark' } };

export const Empty: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement)).toEqual(['', '', '']);
    for (const input of boxes(canvasElement)) await expect(input).toBeRequired();
  },
};

export const Sizes: Story = {
  render: (args) => <div style={{ display: 'grid', gap: 24 }}>{(['sm', 'md', 'lg'] as const).map((size) => <DateField key={size} {...args} label={size} size={size} defaultValue={BIRTHDAY} />)}</div>,
  play: async ({ canvasElement }) => {
    for (const [size, height] of [['sm', 32], ['md', 40], ['lg', 48]] as const) {
      await expect(boxes(canvasElement, size).map((input) => rect(boxOf(input)).height)).toEqual([height, height, height]);
      await expect(widths(canvasElement, size)).toEqual([104, 80, 80]);
      for (const input of boxes(canvasElement, size)) await expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth);
    }
  },
};

export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      <DateField {...args} label="Default" defaultValue={BIRTHDAY} />
      <DateField {...args} label="Invalid" error="生年月日を入力してください。" defaultValue={BIRTHDAY} required />
      <DateField {...args} label="Disabled" defaultValue={BIRTHDAY} disabled />
      <DateField {...args} label="Read only" defaultValue={BIRTHDAY} readOnly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const names = ['Default', 'Invalid', 'Disabled', 'Read only'];
    for (const i of [0, 1, 2]) await expectStates(canvasElement, Object.fromEntries(names.map((name) => [name, boxes(canvasElement, name)[i]!])));
    await expect(red(canvasElement, 'Invalid')).toEqual([true, true, true]);
    await expect(boxes(canvasElement, 'Invalid').map(descriptionOf)).toEqual(Array(3).fill('生年月日を入力してください。'));
    for (const input of boxes(canvasElement, 'Disabled')) await expect(input).toBeDisabled();
  },
};

/** American English: the month first, and the names above the boxes, 24px more. */
export const English: Story = {
  args: { label: 'Date of birth', locale: 'en-US', defaultValue: BIRTHDAY, description: 'Example: April 12, 1990', required: true },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement)).toEqual(['4', '12', '1990']);
    await expect(widths(canvasElement)).toEqual([80, 80, 104]);
    await expect(rect(within(canvasElement).getByRole('group')).height).toBe(120);
    await expect(boxes(canvasElement)[0]).toHaveAccessibleName('Date of birth Month');
    await userEvent.click(within(canvasElement).getByText('Year'));
    await expect(boxes(canvasElement)[2]).toHaveFocus();
  },
};
export const British: Story = {
  args: { label: 'Date of birth', locale: 'en-GB', defaultValue: BIRTHDAY, description: 'Example: 12 April 1990' },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement)).toEqual(['12', '4', '1990']);
    await expect(boxes(canvasElement)[0]).toHaveAccessibleName('Date of birth Day');
  },
};

/** The boxes stay as wide as they are, also in a wide place. */
export const Wide: Story = {
  args: { defaultValue: BIRTHDAY },
  decorators: [(Story) => <div style={{ width: 600 }}><Story /></div>],
  play: async ({ canvasElement }) => { await expect(widths(canvasElement)).toEqual([104, 80, 80]); },
};

/** 288px is what a phone of 320px leaves: one row. With text of 200% the boxes grow, and the last go to the next row. */
export const Narrow: Story = {
  render: (args) => (
    <div style={{ width: 288, display: 'grid', gap: 24 }}>
      <DateField {...args} label="ja" defaultValue={BIRTHDAY} />
      <DateField {...args} label="en" locale="en-US" defaultValue={BIRTHDAY} />
      <div style={doubledText}><DateField {...args} label="large" size="lg" defaultValue={BIRTHDAY} /></div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const rows = (name: string) => new Set(boxes(canvasElement, name).map((input) => rect(boxOf(input)).top)).size;
    await expect(['ja', 'en', 'large'].map(rows)).toEqual([1, 1, 2]);
    for (const input of boxes(canvasElement, 'large')) {
      await expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth);
      await expect(rect(boxOf(input)).right).toBeLessThanOrEqual(rect(canvasElement).left + 16 + 288);
    }
  },
};
