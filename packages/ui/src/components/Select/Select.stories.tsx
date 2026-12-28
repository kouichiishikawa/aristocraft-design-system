import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { closed, highlighted, list, open, option, options, StorySelect } from './select.testing';
import { Select } from './Select';
import { realMotion } from '../../motion.testing';
import { canPress } from '../Button/press.testing';
import { formValues, pressReally } from '../Checkbox/choice.testing';
import { boxOf, descriptionOf, doubledText, expectStates, tokenColor } from '../TextField/field.testing';

const kinds = [
  { value: 'site', label: 'Webサイトの制作' },
  { value: 'system', label: 'デザインシステム' },
  { value: 'music', label: '音楽の制作' },
  { value: 'other', label: 'そのほか' },
];
const orders = [{ value: 'new', label: '新しい順' }, { value: 'old', label: '古い順' }, { value: 'name', label: '名前の五十音順' }];

const meta = {
  title: 'Components/Select',
  component: StorySelect,
  args: { label: 'ご相談の種類', placeholder: '選んでください', options: kinds, onValueChange: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 320, padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    shape: { control: 'radio', options: ['rounded', 'pill'] },
    options: { control: false },
  },
  parameters: {
    docs: {
      description: { component: '一覧から選ぶ欄。`multiple` でいくつも選べる。項目が少なく場所があるときは、全部が見えるRadioかCheckboxを使う。' },
    },
  },
} satisfies Meta<typeof StorySelect>;

export default meta;
type Story = StoryObj<typeof meta>;

const fieldOf = (canvasElement: HTMLElement, name: string | RegExp = 'ご相談の種類') => within(canvasElement).getByRole('combobox', { name });
const column = { display: 'grid', gap: 'var(--ac-dimension-space-600)' };

/** Only the keyboard: open, arrows, the first letters, choose, Escape. */
export const Default: Story = {
  args: { description: '内容に近いものを選んでください。' },
  play: async ({ args, canvasElement }) => {
    const field = fieldOf(canvasElement);
    await expect(field).toHaveTextContent('選んでください');
    await expect(descriptionOf(field)).toBe('内容に近いものを選んでください。');
    await userEvent.tab();
    await expect(field).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(await list()).toHaveAccessibleName('ご相談の種類');
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(highlighted()).toBe('Webサイトの制作'));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await waitFor(() => expect(highlighted()).toBe('音楽の制作'));
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(field).toHaveFocus();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    await list();
    await userEvent.keyboard('デ');
    await waitFor(() => expect(highlighted()).toBe('デザインシステム'));
    await userEvent.keyboard('{Enter}');
    await closed();
    await expect(args.onValueChange).toHaveBeenCalledOnce();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('system');
    await expect(field).toHaveTextContent('デザインシステム');
    await expect(field).toHaveFocus();
  },
};

/** The label focuses the field and does not open it, like the one of a native select. */
export const LabelPress: Story = {
  play: async ({ canvasElement }) => {
    await pressReally(within(canvasElement).getByText('ご相談の種類'));
    await expect(fieldOf(canvasElement)).toHaveFocus();
    await expect(screen.queryByRole('listbox')).toBeNull();
  },
};

const onBlur = fn();
/** `onBlur` says that the user left the field. Opening the list, and Escape, are not leaving. Tab in the list is. */
export const Leaving: Story = {
  args: { onBlur },
  render: (args) => <><StorySelect {...args} /><button type="button">次</button></>,
  play: async ({ canvasElement }) => {
    onBlur.mockClear();
    const field = fieldOf(canvasElement);
    await open(field);
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(field).toHaveFocus();
    await expect(onBlur).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(onBlur).toHaveBeenCalledOnce();
    if (!canPress) return;
    // Tab in the list goes on to the next field, and Shift+Tab back to this one. Only a real key does.
    const { userEvent: real } = await import('vitest/browser');
    await open(field);
    await real.keyboard('{Shift>}{Tab}{/Shift}');
    await closed();
    await expect(field).toHaveFocus();
    await expect(onBlur).toHaveBeenCalledOnce();
    await open(field);
    await real.keyboard('{Tab}');
    await closed();
    await expect(within(canvasElement).getByRole('button', { name: '次' })).toHaveFocus();
    await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(2));
    // While the list closes, the user can already go on to the next field.
    realMotion();
    const popup = (await open(field)).parentElement!;
    await waitFor(() => expect(getComputedStyle(popup).opacity).toBe('1')); // before that, the list closes at once, with no motion
    popup.style.transitionDuration = '0.5s'; // time enough on a slow machine
    await userEvent.keyboard('{Escape}');
    await expect(popup).toHaveAttribute('data-ending-style');
    within(canvasElement).getByRole('button', { name: '次' }).focus();
    await closed();
    await waitFor(() => expect(onBlur).toHaveBeenCalledTimes(3));
  },
};

/** Only `error` says that the value is wrong: a required field that was left empty is not marked without a reason to read. */
export const NotCheckedHere: Story = {
  args: { required: true },
  render: (args) => <form onSubmit={(event) => event.preventDefault()}><StorySelect {...args} /><button>送信</button></form>,
  play: async ({ canvasElement }) => {
    const field = fieldOf(canvasElement);
    await open(field);
    await userEvent.keyboard('{Escape}');
    await closed();
    await userEvent.tab();
    await userEvent.click(within(canvasElement).getByRole('button', { name: '送信' }));
    await expect(field).not.toHaveAttribute('aria-invalid', 'true');
  },
};

export const RequiredAndError: Story = {
  args: { required: true, description: '内容に近いものを選んでください。', error: 'ご相談の種類を選んでください。' },
  play: async ({ canvasElement }) => {
    const field = fieldOf(canvasElement);
    await expect(field).toHaveAttribute('aria-required', 'true');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await expect(descriptionOf(field)).toBe('ご相談の種類を選んでください。');
    await expect(within(canvasElement).queryByText('内容に近いものを選んでください。')).toBeNull();
  },
};

/** The names are in the order of the list. What does not fit ends in …, and the width stays. */
export const Multiple: Story = {
  args: { label: 'お手伝いできること', multiple: true, defaultValue: ['music'], description: 'いくつでも選べます。' },
  play: async ({ args, canvasElement }) => {
    const field = fieldOf(canvasElement, 'お手伝いできること'), { width } = field.getBoundingClientRect();
    await expect(await open(field)).toHaveAttribute('aria-multiselectable', 'true');
    await userEvent.click(option('Webサイトの制作'));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(['music', 'site']);
    await expect(field).toHaveTextContent('Webサイトの制作、音楽の制作');
    await userEvent.click(option('デザインシステム'));
    const text = field.querySelector('[class*="value"]')!;
    await expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
    await expect(getComputedStyle(text).textOverflow).toBe('ellipsis');
    await expect(field.getBoundingClientRect().width).toBe(width);
    // The list is still open. A second press takes it back.
    await userEvent.click(option('音楽の制作'));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(['site', 'system']);
    await userEvent.keyboard('{Escape}');
    await closed();
  },
};

export const States: Story = {
  render: () => (
    <div style={column}>
      <Select label="Default" options={kinds} defaultValue="system" />
      <Select label="Empty" options={kinds} placeholder="選んでください" />
      <Select label="Invalid" options={kinds} defaultValue="system" error="選び直してください。" />
      <Select label="Disabled" options={kinds} defaultValue="system" disabled />
      <Select label="Read only" options={kinds} defaultValue="system" readOnly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const names = ['Default', 'Empty', 'Invalid', 'Disabled', 'Read only'];
    const fields = Object.fromEntries(names.map((name) => [name, fieldOf(canvasElement, name)]));
    await expectStates(canvasElement, fields);
    const placeholder = within(fields.Empty!).getByText('選んでください');
    await expect(getComputedStyle(placeholder).color).toBe(tokenColor(canvasElement, '--ac-color-text-subtlest'));
    // Open looks like focused, and the text does not move.
    const text = within(fields.Default!).getByText('デザインシステム'), before = text.getBoundingClientRect();
    await open(fields.Default!);
    await expect(getComputedStyle(boxOf(fields.Default!), '::before').borderTopWidth).toBe('2px');
    await expect(getComputedStyle(boxOf(fields.Default!), '::before').borderTopColor).toBe(tokenColor(canvasElement, '--ac-color-border-focused'));
    await expect(text.getBoundingClientRect()).toEqual(before);
    await userEvent.keyboard('{Escape}');
    await closed();
  },
};
export const StatesDark: Story = { ...States, globals: { theme: 'dark' } };

/** Takes the focus and is read, but nothing opens it or changes it. No arrow. */
export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: 'system' },
  play: async ({ args, canvasElement }) => {
    const field = fieldOf(canvasElement);
    await expect(field).toHaveAttribute('aria-readonly', 'true');
    await expect(field.querySelector('svg')).toBeNull();
    const staysClosed = async () => {
      await new Promise((done) => setTimeout(done, 50)); // an opening list needs a moment
      await expect(field).toHaveAttribute('aria-expanded', 'false');
      await expect(screen.queryByRole('listbox')).toBeNull();
    };
    await userEvent.click(field);
    await expect(field).toHaveFocus();
    await staysClosed();
    for (const key of ['{ArrowDown}', '{Enter}', ' ', '音']) {
      await userEvent.keyboard(key);
      await staysClosed();
    }
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** The height and the inset are those of TextField, and the names in the list start where the name in the field does. */
export const Sizes: Story = {
  render: () => (
    <div style={{ ...column, justifyItems: 'start' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => <Select key={size} label={size} options={kinds} size={size} defaultValue="site" />)}
      <Select label="pill" options={orders} shape="pill" defaultValue="new" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [size, height, inset] of [['sm', 32, 12], ['md', 40, 12], ['lg', 48, 16]] as const) {
      const field = fieldOf(canvasElement, size), box = field.getBoundingClientRect(), text = within(field).getByText('Webサイトの制作').getBoundingClientRect();
      // As wide as the parent, although the parent aligns to the start.
      await expect([size, box.height, text.left - box.left, box.width]).toEqual([size, height, inset, 320]);
      const popup = (await open(field)).parentElement!.getBoundingClientRect(), name = within(option('Webサイトの制作')).getByText('Webサイトの制作').getBoundingClientRect();
      await expect([popup.left, popup.width, Math.round(popup.top - box.bottom)]).toEqual([box.left, box.width, 4]);
      await expect(name.left).toBe(text.left);
      await expect(options().map((item) => item.getBoundingClientRect().height)).toEqual([height, height, height, height]);
      await userEvent.keyboard('{Escape}');
      await closed();
    }
  },
};

/** With the text alone at 200%, the field grows with the line instead of cutting it. */
export const TextOnlyZoom: Story = {
  render: () => (
    <div style={{ ...column, ...doubledText }}>
      {(['sm', 'md', 'lg'] as const).map((size) => <Select key={size} label={size} options={kinds} size={size} defaultValue="site" />)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const size of ['sm', 'md', 'lg']) {
      const field = fieldOf(canvasElement, size), text = within(field).getByText('Webサイトの制作');
      await expect([size, text.getBoundingClientRect().height, field.getBoundingClientRect().height]).toEqual([size, 56, 56]);
    }
  },
};

/** `fullWidth={false}`: as wide as the longest option, whichever is chosen. */
export const FitWidth: Story = {
  args: { label: '並べ替え', options: orders, shape: 'pill', fullWidth: false, defaultValue: 'new' },
  play: async ({ canvasElement }) => {
    const field = fieldOf(canvasElement, '並べ替え'), { width } = field.getBoundingClientRect();
    await open(field);
    await userEvent.click(option('名前の五十音順'));
    await closed();
    await expect(field.getBoundingClientRect().width).toBe(width);
    const text = within(field).getAllByText('名前の五十音順')[0]!;
    await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
    await expect(width).toBeLessThan(260);
  },
};

/** What the form sends, and a reset: also a canceled one, and one of a Select that the caller controls. */
export const InForm: Story = {
  render: function InForm() {
    const [cancel, setCancel] = useState(false), [kept, setKept] = useState('site');
    return (
      <form style={column} onReset={(event) => { if (cancel) event.preventDefault(); }}>
        <Select label="1つ" name="one" options={kinds} defaultValue="system" />
        <Select label="いくつも" name="many" multiple options={kinds} defaultValue={['site', 'music']} />
        <Select label="使う側が持つ" name="kept" options={kinds} value={kept} onValueChange={setKept} />
        <Select label="空" name="none" options={kinds} />
        <fieldset disabled><Select label="囲みが無効" name="off" options={kinds} defaultValue="site" /></fieldset>
        <label><input type="checkbox" onChange={(event) => setCancel(event.target.checked)} />取り消す</label>
        <button type="reset">戻す</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), form = canvasElement.querySelector('form')!, reset = canvas.getByRole('button', { name: '戻す' });
    const choose = async (field: string, name: string) => {
      await open(fieldOf(canvasElement, field));
      await userEvent.click(option(name));
      await userEvent.keyboard('{Escape}');
      await closed();
    };
    const first = ['one=system', 'many=site', 'many=music', 'kept=site', 'none='];
    await expect(formValues(form)).toEqual(first);
    await choose('1つ', 'そのほか');
    await choose('いくつも', 'Webサイトの制作');
    await choose('使う側が持つ', '音楽の制作');
    const changed = ['one=other', 'many=music', 'kept=music', 'none='];
    await expect(formValues(form)).toEqual(changed);
    await userEvent.click(canvas.getByRole('checkbox', { name: '取り消す' }));
    await pressReally(reset);
    await expect(formValues(form)).toEqual(changed);
    await expect(fieldOf(canvasElement, '1つ')).toHaveTextContent('そのほか');
    await userEvent.click(canvas.getByRole('checkbox', { name: '取り消す' }));
    await pressReally(reset);
    await waitFor(() => expect(fieldOf(canvasElement, '1つ')).toHaveTextContent('デザインシステム'));
    await expect(fieldOf(canvasElement, 'いくつも')).toHaveTextContent('Webサイトの制作、音楽の制作');
    await expect(fieldOf(canvasElement, '使う側が持つ')).toHaveTextContent('音楽の制作');
    await expect(formValues(form)).toEqual(['one=system', 'many=site', 'many=music', 'kept=music', 'none=']);
    const off = fieldOf(canvasElement, '囲みが無効');
    await expect(getComputedStyle(off).backgroundColor).toBe(tokenColor(canvasElement, '--ac-color-background-disabled'));
    await userEvent.click(off);
    await expect(off).toHaveAttribute('aria-expanded', 'false');
  },
};
