import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { expectSharedGap, formValues, inputOf, pressReally, ringOf } from './choice.testing';
import { descriptionOf } from '../TextField/field.testing';
import { Checkbox } from './Checkbox';
import { CheckboxGroup } from './CheckboxGroup';

const options = [
  <Checkbox key="logo" value="logo" label="ロゴ" />,
  <Checkbox key="site" value="site" label="サイト" />,
  <Checkbox key="photo" value="photo" label="写真" />,
];

const meta = {
  title: 'Components/CheckboxGroup',
  component: CheckboxGroup,
  args: { label: 'お手伝いできること', description: 'いくつでも選べます。', onValueChange: fn(), children: options },
  decorators: [(Story) => <div style={{ padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md'] },
    orientation: { control: 'radio', options: ['vertical', 'horizontal'] },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: { component: 'いくつでも選べる項目をまとめる。まとまりの名前は必須。中にはCheckboxだけを入れる。1つだけ選ぶ項目にはRadioGroupを使う。' },
    },
  },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const boxesOf = (canvasElement: HTMLElement) => within(canvasElement).getAllByRole('checkbox');
const shown = (canvasElement: HTMLElement) => boxesOf(canvasElement).map((box) => box.getAttribute('aria-checked'));

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('group', { name: 'お手伝いできること' });
    await expect(descriptionOf(group)).toBe('いくつでも選べます。');
    const [logo, site, photo] = ['ロゴ', 'サイト', '写真'].map((name) => canvas.getByRole('checkbox', { name })) as [HTMLElement, HTMLElement, HTMLElement];
    // The keyboard: Tab goes to every box, Space chooses.
    await userEvent.tab();
    await expect(logo).toHaveFocus();
    await userEvent.keyboard(' ');
    await userEvent.tab();
    await expect(site).toHaveFocus();
    await userEvent.tab();
    await expect(photo).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(args.onValueChange).toHaveBeenLastCalledWith(['logo', 'photo']);
    await expect(shown(canvasElement)).toEqual(['true', 'false', 'true']);
    await userEvent.click(canvas.getByText('ロゴ'));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(['photo']);
    await expectSharedGap([logo, site, photo]);
  },
};

/** The error takes the place of the help, and every box gets the red line. A screen reader hears `required` in the name. */
export const RequiredAndError: Story = {
  args: { required: true, requiredLabel: '必須', error: '1つ以上選んでください。', defaultValue: ['site'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('group', { name: 'お手伝いできること 必須' });
    await expect(descriptionOf(group)).toBe('1つ以上選んでください。');
    await expect(canvas.queryByText('いくつでも選べます。')).toBeNull();
    for (const box of boxesOf(canvasElement)) {
      await expect(box).toHaveAttribute('aria-invalid', 'true');
      await expect(descriptionOf(box)).toBe('1つ以上選んでください。');
      // Not every box is required, only one of them.
      await expect(box).not.toHaveAttribute('aria-required');
      await expect(inputOf(box)).not.toBeRequired();
    }
    await expect(boxesOf(canvasElement).map((box) => ringOf(box) !== null)).toEqual([false, true, false]);
  },
};

/** One Checkbox with `parent` chooses all. It shows a line when only some are chosen. */
export const SelectAll: Story = {
  render: function SelectAll(args) {
    const [value, setValue] = useState(['logo']);
    return (
      <CheckboxGroup {...args} value={value} onValueChange={setValue} allValues={['logo', 'site', 'photo']}>
        <Checkbox parent label="すべて選ぶ" />
        {options}
      </CheckboxGroup>
    );
  },
  play: async ({ canvasElement }) => {
    const all = within(canvasElement).getByRole('checkbox', { name: 'すべて選ぶ' });
    await expect(shown(canvasElement)).toEqual(['mixed', 'true', 'false', 'false']);
    await userEvent.click(all);
    await expect(shown(canvasElement)).toEqual(['true', 'true', 'true', 'true']);
    await userEvent.click(all);
    await expect(shown(canvasElement)).toEqual(['false', 'false', 'false', 'false']);
    for (const box of boxesOf(canvasElement).slice(1)) await userEvent.click(box);
    await expect(all).toBeChecked();
  },
};

/** Short options in a row. They wrap, and the gap between the lines is the one of a column. */
export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  decorators: [(Story) => <div style={{ width: 'var(--ac-dimension-size-6000)' }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const [logo, site, photo] = boxesOf(canvasElement).map((box) => box.closest('label')!.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
    await expect(site.left - logo.right).toBe(24);
    await expect(site.top).toBe(logo.top);
    await expect(photo.top - logo.bottom).toBe(12);
    await expect(photo.left).toBe(logo.left);
  },
};

/** `size`, `disabled` and `readOnly` of the group reach every option. As wide as the parent, even when it aligns to the start. */
export const SizesAndStates: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--ac-dimension-space-600)', width: 'var(--ac-dimension-size-6000)' }}>
      <CheckboxGroup label="Small" size="sm">{options}</CheckboxGroup>
      <CheckboxGroup label="Disabled" disabled defaultValue={['logo']}>{options}</CheckboxGroup>
      <CheckboxGroup label="Read only" readOnly defaultValue={['logo']}>{options}</CheckboxGroup>
      <CheckboxGroup label="One disabled">
        <Checkbox value="a" label="選べる" description="説明の2行目" />
        <Checkbox value="b" label="選べない" disabled />
      </CheckboxGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = (name: string) => within(canvasElement).getByRole('group', { name });
    const boxes = (name: string) => within(group(name)).getAllByRole('checkbox');
    for (const name of ['Small', 'Disabled', 'Read only', 'One disabled']) await expect(group(name).getBoundingClientRect().width).toBe(240);
    await expect(boxes('Small').map((box) => box.getBoundingClientRect().width)).toEqual([16, 16, 16]);
    for (const box of boxes('Disabled')) await expect(box).toHaveAttribute('aria-disabled', 'true');
    for (const box of boxes('Read only')) await expect(box).toHaveAttribute('aria-readonly', 'true');
    await userEvent.click(boxes('Read only')[1]!);
    await expect(boxes('Read only').map((box) => box.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false']);
    await expect(boxes('One disabled').map((box) => box.getAttribute('aria-disabled'))).toEqual([null, 'true']);
    await expect(descriptionOf(boxes('One disabled')[0]!)).toBe('説明の2行目');
  },
};

/** What the form sends follows what is shown, after a reset too, and for an option that went away and came back. */
export const FormReset: Story = {
  render: function FormReset(args) {
    const [more, setMore] = useState(true);
    const [controlled, setControlled] = useState<string[]>([]);
    return (
      <form>
        <CheckboxGroup {...args} name="help" defaultValue={['site', 'video']}>
          {options}
          {more && <Checkbox value="video" label="動画" />}
        </CheckboxGroup>
        <CheckboxGroup label="使う側が持つ" name="mine" value={controlled} onValueChange={setControlled}>
          <Checkbox value="a" label="甲" />
        </CheckboxGroup>
        <button type="button" onClick={() => setMore(!more)}>more</button>
        <button type="reset">reset</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), form = canvasElement.querySelector('form')!;
    const box = (name: string) => canvas.getByRole('checkbox', { name });
    const same = () => expect(boxesOf(canvasElement).map((each) => String(inputOf(each).checked))).toEqual(shown(canvasElement));
    await userEvent.click(box('ロゴ'));
    await userEvent.click(box('サイト'));
    await userEvent.click(box('甲'));
    await userEvent.click(box('動画'));
    for (let i = 0; i < 2; i++) await userEvent.click(canvas.getByRole('button', { name: 'more' }));
    await expect(formValues(form)).toEqual(['help=logo', 'mine=a']);
    await pressReally(canvas.getByRole('button', { name: 'reset' }));
    await expect(shown(canvasElement)).toEqual(['false', 'true', 'false', 'true', 'true']);
    await same();
    await expect(formValues(form)).toEqual(['help=site', 'help=video', 'mine=a']);
    await userEvent.click(box('ロゴ'));
    await userEvent.click(box('甲'));
    await expect(shown(canvasElement)).toEqual(['true', 'true', 'false', 'true', 'false']);
    await same();
  },
};
