import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { expectPressOnText, expectSharedGap, expectStates, formValues, inputOf, placeOf, pressReally } from '../Checkbox/choice.testing';
import { descriptionOf, tokenColor } from '../TextField/field.testing';
import { Radio } from './Radio';
import { RadioControl } from './RadioControl';
import { RadioGroup } from './RadioGroup';

const options = [
  <Radio key="mail" value="mail" label="メール" />,
  <Radio key="phone" value="phone" label="電話" />,
  <Radio key="any" value="any" label="どちらでも" />,
];
const column = { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--ac-dimension-space-600)', width: 'var(--ac-dimension-size-6000)' } as const;

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  args: { label: '連絡の方法', description: 'お返事に使います。', onValueChange: fn(), children: options },
  decorators: [(Story) => <div style={{ padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md'] },
    orientation: { control: 'radio', options: ['vertical', 'horizontal'] },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: { component: '1つだけ選ぶ項目をまとめる。まとまりの名前は必須。中にはRadioだけを入れる。初めの値は選んでおかない。いくつでも選べる項目にはCheckboxGroupを使う。' },
    },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

const radiosOf = (canvasElement: HTMLElement) => within(canvasElement).getAllByRole('radio');
const shown = (canvasElement: HTMLElement) => radiosOf(canvasElement).map((radio) => radio.getAttribute('aria-checked') === 'true');

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup', { name: '連絡の方法' });
    await expect(descriptionOf(group)).toBe('お返事に使います。');
    await expect(group).not.toHaveAttribute('aria-required');
    const [mail, phone, any] = ['メール', '電話', 'どちらでも'].map((name) => canvas.getByRole('radio', { name })) as [HTMLElement, HTMLElement, HTMLElement];
    await expect(shown(canvasElement)).toEqual([false, false, false]);
    // The keyboard: Tab goes to one place, the arrows move and choose.
    await userEvent.tab();
    await expect(mail).toHaveFocus();
    await expect(getComputedStyle(mail).outlineColor).toBe(tokenColor(canvasElement, '--ac-color-border-focused'));
    await expect(mail).not.toBeChecked();
    await userEvent.keyboard('{ArrowDown}');
    await expect(phone).toHaveFocus();
    await expect(phone).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('phone');
    await userEvent.tab();
    await expect(group).not.toContainElement(document.activeElement as HTMLElement);
    await userEvent.click(canvas.getByText('どちらでも'));
    await expect(shown(canvasElement)).toEqual([false, false, true]);
    await expect(args.onValueChange).toHaveBeenLastCalledWith('any');
    await expectSharedGap([mail, phone, any]);
  },
};

const states = { Default: {}, Invalid: { error: '1つ選んでください。' }, Disabled: { disabled: true }, 'Read only': { readOnly: true } };

/** Every state, not chosen and chosen. The text and the row stay where they are. */
export const States: Story = {
  render: () => (
    <div style={column}>
      {Object.entries(states).map(([state, props]) => (
        <RadioGroup key={state} label={state} defaultValue="on" {...props}>
          <Radio value="off" label="同じ文" />
          <Radio value="on" label="同じ文" />
        </RadioGroup>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const pick = (index: number) =>
      Object.fromEntries(Object.keys(states).map((state) => [state, within(within(canvasElement).getByRole('radiogroup', { name: state })).getAllByRole('radio')[index]!]));
    await expectStates(canvasElement, pick(0), false);
    await expectStates(canvasElement, pick(1), true);
    const places = radiosOf(canvasElement).map(placeOf);
    for (const place of places) await expect(place).toEqual(places[0]);
    await expect(places[0]![0]).toEqual([0, 4, 20, 20]);

    const [off, on] = [pick(0)['Read only']!, pick(1)['Read only']!];
    await userEvent.click(off);
    on.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(off).toHaveFocus();
    await expect(on).toBeChecked();
  },
};

export const StatesDark: Story = { ...States, globals: { theme: 'dark' } };

/** No first value: the user decides. After a failed send, the focus goes to the first radio. */
export const RequiredAndError: Story = {
  render: function RequiredAndError(args) {
    const form = useRef<HTMLFormElement>(null);
    const [error, setError] = useState<string>();
    return (
      <form
        ref={form} noValidate style={column}
        onSubmit={(event) => {
          event.preventDefault();
          if (new FormData(form.current!).has('contact')) return;
          setError('1つ選んでください。');
          form.current!.querySelector<HTMLElement>('[role=radio]')!.focus();
        }}
      >
        <RadioGroup {...args} name="contact" required error={error} onValueChange={() => setError(undefined)} />
        <Button type="submit">送信</Button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), group = canvas.getByRole('radiogroup', { name: '連絡の方法' });
    await expect(group).toHaveAttribute('aria-required', 'true');
    await expect(group).not.toHaveAttribute('aria-invalid');
    await userEvent.click(canvas.getByRole('button', { name: '送信' }));
    const [mail] = radiosOf(canvasElement);
    await expect(mail).toHaveFocus();
    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(mail).not.toHaveAttribute('aria-invalid');
    await expect(descriptionOf(group)).toBe('1つ選んでください。');
    await expect(descriptionOf(mail!)).toBe('1つ選んでください。');
    await userEvent.keyboard(' ');
    await expect(mail).toBeChecked();
    await expect(group).not.toHaveAttribute('aria-invalid');
  },
};

/** Sizes, the second line of an option, one disabled option, and a row that wraps. */
export const SizesAndLayout: Story = {
  render: () => (
    <div style={column}>
      <RadioGroup label="Small" size="sm">{options}</RadioGroup>
      <RadioGroup label="Horizontal" orientation="horizontal">{options}</RadioGroup>
      <RadioGroup label="Details">
        <Radio value="a" label="まず相談する" description="30分ほど、オンラインで話します。" />
        <Radio value="b" label="見積もりを頼む" description="受付は4月1日からです。" disabled />
        <Radio value="c" label="資料だけほしい" />
      </RadioGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const group = (name: string) => within(canvasElement).getByRole('radiogroup', { name });
    const radios = (name: string) => within(group(name)).getAllByRole('radio');
    for (const name of ['Small', 'Horizontal', 'Details']) await expect(group(name).getBoundingClientRect().width).toBe(240);
    await expect(placeOf(radios('Small')[0]!)[0]).toEqual([0, 4, 16, 16]);
    const [mail, phone, any] = radios('Horizontal').map((radio) => radio.closest('label')!.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
    await expect([phone.left - mail.right, any.top - mail.bottom]).toEqual([24, 12]);
    await expect(descriptionOf(radios('Details')[0]!)).toBe('30分ほど、オンラインで話します。');
    // The arrows skip the one that cannot be chosen.
    radios('Details')[0]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(radios('Details')[2]).toHaveFocus();
    await expect(radios('Details').map((radio) => radio.getAttribute('aria-checked'))).toEqual(['false', 'false', 'true']);
  },
};

/** The whole row can be pressed, and the circle shows it. */
export const PressOnText: Story = {
  play: async ({ canvasElement }) => expectPressOnText(canvasElement, radiosOf(canvasElement)[2]!, 'neutral-subtle'),
};

/** What the form sends follows what is shown, after a reset too: with its own value, controlled, and when the reset is canceled. */
export const FormReset: Story = {
  render: function FormReset(args) {
    const cancel = useRef(false);
    const [controlled, setControlled] = useState<string | null>(null);
    return (
      <form onReset={(event) => cancel.current && event.preventDefault()}>
        <RadioGroup {...args} name="none" />
        <RadioGroup {...args} label="初めの値あり" name="first" defaultValue="mail" />
        <RadioGroup {...args} label="使う側が持つ" name="mine" value={controlled} onValueChange={setControlled} />
        <label><input type="checkbox" onChange={(event) => { cancel.current = event.target.checked; }} />取り消す</label>
        <button type="reset">reset</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), form = canvasElement.querySelector('form')!;
    const choose = async (name: string) => {
      for (const group of canvas.getAllByRole('radiogroup')) await userEvent.click(within(group).getByRole('radio', { name }));
    };
    const same = () => expect(radiosOf(canvasElement).map((radio) => inputOf(radio).checked)).toEqual(shown(canvasElement));
    const reset = () => pressReally(canvas.getByRole('button', { name: 'reset' }));
    await choose('電話');
    await expect(formValues(form)).toEqual(['none=phone', 'first=phone', 'mine=phone']);
    await reset();
    await same();
    await expect(formValues(form)).toEqual(['first=mail', 'mine=phone']);
    await choose('電話'); // the same one again: it has to be chosen again
    await same();
    await expect(formValues(form)).toEqual(['none=phone', 'first=phone', 'mine=phone']);
    await userEvent.click(canvas.getByRole('checkbox', { name: '取り消す' }));
    await reset();
    await same();
    await expect(formValues(form)).toEqual(['none=phone', 'first=phone', 'mine=phone']);
  },
};

/** The circle alone, for a component that says itself what is chosen (an option of a Select). */
export const ControlOnly: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ac-dimension-space-300)' }} data-testid="row">
      <RadioControl /><RadioControl checked /><RadioControl checked disabled /><RadioControl size="sm" checked />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryAllByRole('radio')).toEqual([]);
    const sizes = [...within(canvasElement).getByTestId('row').children].map((circle) => [circle.getBoundingClientRect().width, circle.firstElementChild!.getBoundingClientRect().width]);
    await expect(sizes).toEqual([[20, 0], [20, 8], [20, 8], [16, 6]]);
  },
};
