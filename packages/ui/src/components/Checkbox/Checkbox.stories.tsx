import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useRef, useState, type FormEvent } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { expectPressOnText, expectStates, formValues, inputOf, placeOf, pressReally, ringOf, textOf } from './choice.testing';
import { Link } from '../Link/Link';
import { descriptionOf, tokenColor } from '../TextField/field.testing';
import { Checkbox } from './Checkbox';

const grid = { display: 'grid', gap: 'var(--ac-dimension-space-600)', justifyItems: 'start' } as const;

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { label: 'お知らせを受け取る', onCheckedChange: fn() },
  decorators: [(Story) => <div style={{ padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: { size: { control: 'radio', options: ['sm', 'md'] } },
  parameters: {
    docs: {
      description: {
        component:
          'オンとオフを選ぶ。同意のように1つだけで使うか、CheckboxGroupに入れていくつでも選べる項目にする。1つだけ選ぶ項目にはRadioを使う。',
      },
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'お知らせを受け取る' });
    await expect(box).not.toBeChecked();
    await expect(box).not.toHaveAttribute('aria-invalid');
    await expect(box).not.toHaveAttribute('aria-required');
    await userEvent.click(within(canvasElement).getByText('お知らせを受け取る'));
    await expect(box).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
    await userEvent.click(box);
    await expect(box).not.toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2);
  },
};

const values = { Off: {}, On: { defaultChecked: true }, Mixed: { indeterminate: true } };
const states = { Default: {}, Invalid: { error: '続けるには同意が必要です。' }, Disabled: { disabled: true }, 'Read only': { readOnly: true } };

/** Every value in every state. */
export const States: Story = {
  render: () => (
    <div style={{ ...grid, gridTemplateColumns: 'repeat(3, auto)' }}>
      {Object.entries(states).map(([state, stateProps]) =>
        Object.entries(values).map(([value, valueProps]) => (
          <Checkbox key={state + value} label={`${state} ${value}`} {...stateProps} {...valueProps} />
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const value of Object.keys(values)) {
      const controls = Object.fromEntries(Object.keys(states).map((state) => [state, canvas.getByRole('checkbox', { name: `${state} ${value}` })]));
      await expectStates(canvasElement, controls, value !== 'Off');
      for (const control of Object.values(controls)) {
        await expect(control).toHaveAttribute('aria-checked', { Off: 'false', On: 'true', Mixed: 'mixed' }[value]);
      }
    }
    await expect(canvas.getByRole('checkbox', { name: 'Invalid On' })).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getByRole('checkbox', { name: 'Read only On' })).toHaveAttribute('aria-readonly', 'true');

    const fixed = canvas.getByRole('checkbox', { name: 'Read only On' }), off = canvas.getByRole('checkbox', { name: 'Disabled Off' });
    await userEvent.click(fixed);
    await expect(fixed).toBeChecked();
    fixed.focus();
    await expect(fixed).toHaveFocus();
    await userEvent.click(textOf(off), { pointerEventsCheck: 0 });
    await expect(off).not.toBeChecked();
    await expect(off).toHaveAttribute('aria-disabled', 'true');
  },
};

export const StatesDark: Story = { ...States, globals: { theme: 'dark' } };

/** The text and the row stay where they are, whatever the value and the state. */
export const Sizes: Story = {
  render: () => (
    <div style={{ ...grid, width: 'var(--ac-dimension-size-6000)' }}>
      {(['md', 'sm'] as const).map((size) =>
        Object.entries(values).map(([value, props]) => <Checkbox key={size + value} size={size} label="同意する" {...props} className={size} />),
      )}
      <Checkbox label="同意する" disabled defaultChecked className="md" />
      <Checkbox label="同意する" readOnly defaultChecked className="md" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const boxes = (size: string) => [...canvasElement.querySelectorAll<HTMLElement>(`.${size} [role='checkbox']`)];
    for (const [size, look] of Object.entries({ md: [20, 28, '16px'], sm: [16, 24, '14px'] } as const)) {
      const [side, line, font] = look;
      const places = boxes(size).map(placeOf);
      for (const place of places) await expect(place).toEqual(places[0]);
      const [[boxX, boxY, boxW, boxH], [textX, textY, , textH], [, rowH]] = places[0]! as [number[], number[], number[]];
      await expect([boxX, boxY, boxW, boxH]).toEqual([0, 4, side, side]);
      await expect([textX, textY, textH, rowH]).toEqual([side + 8, 0, line, line]);
      await expect(getComputedStyle(textOf(boxes(size)[0]!)).fontSize).toBe(font);
    }
    // Focus, and a press, do not move anything either.
    const [box] = boxes('md'), before = placeOf(box!);
    await userEvent.tab();
    await expect(box).toHaveFocus();
    const { outlineWidth, outlineOffset, outlineColor } = getComputedStyle(box!);
    await expect([outlineWidth, outlineOffset, outlineColor]).toEqual(['2px', '2px', tokenColor(canvasElement, '--ac-color-border-focused')]);
    await expect(placeOf(box!)).toEqual(before);
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked();
    await expect(placeOf(box!)).toEqual(before);
  },
};

/** The whole row can be pressed, and the box shows it. */
export const PressOnText: Story = {
  args: { label: '制作の過程を、実績として紹介してもよい' },
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox');
    await expectPressOnText(canvasElement, box, 'neutral-subtle');
    await expectPressOnText(canvasElement, box, 'brand-bold');
  },
};

/** One consent: a link in the text, a required mark and an error, without a group. */
export const Consent: Story = {
  args: {
    label: <><Link href="#privacy">プライバシーポリシー</Link>に同意する</>,
    description: '次へ進む前に読んでください。',
    required: true,
  },
  render: function Consent(args) {
    const [checked, setChecked] = useState(false);
    const [error, setError] = useState<string>();
    return (
      <div style={{ ...grid, width: 'var(--ac-dimension-size-6000)' }}>
        <Checkbox {...args} checked={checked} onCheckedChange={setChecked} error={checked ? undefined : error} />
        <Button onClick={() => setError('続けるには同意が必要です。')}>次へ</Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole('checkbox', { name: 'プライバシーポリシーに同意する' });
    await expect(box).toHaveAttribute('aria-required', 'true');
    await expect(descriptionOf(box)).toBe('次へ進む前に読んでください。');
    const link = canvas.getByRole('link', { name: 'プライバシーポリシー' });
    link.addEventListener('click', (event) => event.preventDefault(), { once: true });
    await userEvent.click(link);
    await expect(box).not.toBeChecked();
    // Nothing lies over the link.
    const { left, top, height } = link.getBoundingClientRect();
    await expect(document.elementFromPoint(left + 4, top + height / 2)?.closest('a')).toBe(link);

    const [boxBefore, textBefore] = placeOf(box);
    await userEvent.click(canvas.getByRole('button', { name: '次へ' }));
    await expect(placeOf(box).slice(0, 2)).toEqual([boxBefore, textBefore]);
    await expect(descriptionOf(box)).toBe('続けるには同意が必要です。');
    await expect(box).toHaveAttribute('aria-invalid', 'true');
    await userEvent.click(canvas.getByText(/に同意する/));
    await expect(box).toBeChecked();
    await expect(box).not.toHaveAttribute('aria-invalid');
    await expect(descriptionOf(box)).toBe('次へ進む前に読んでください。');
  },
};

/** The box stays on the first line, and nothing is wider than the parent. */
export const LongText: Story = {
  args: {
    label: '制作の過程で撮った写真と、打ち合わせのメモを、作品の紹介に使ってもよい',
    description: '公開の前に、使う写真を一度お見せします。',
    size: 'sm',
  },
  decorators: [(Story) => <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: 'var(--ac-dimension-size-6000)' }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox');
    const [[, boxY], [textX, , textW, textH], [rowW]] = placeOf(box) as [number[], number[], number[]];
    await expect(boxY).toBe(4);
    await expect(textH! / 24).toBeGreaterThanOrEqual(2);
    await expect(textX! + textW!).toBeLessThanOrEqual(240);
    await expect(rowW).toBeLessThanOrEqual(240);
    const help = within(canvasElement).getByText(/公開の前に/);
    await expect(help.getBoundingClientRect().left).toBe(textOf(box).getBoundingClientRect().left);
  },
};

/** What the form sends follows what is shown, after a reset too: with its own value, controlled, and when the reset is canceled. */
export const FormReset: Story = {
  render: function FormReset() {
    const cancel = useRef(false);
    const [controlled, setControlled] = useState(false);
    return (
      <form onReset={(event) => cancel.current && event.preventDefault()} style={grid}>
        <Checkbox label="初めはオフ" name="off" />
        <Checkbox label="初めはオン" name="on" value="yes" defaultChecked />
        <Checkbox label="使う側が持つ" name="controlled" checked={controlled} onCheckedChange={setControlled} />
        <label><input type="checkbox" aria-label="取り消す" onChange={(event) => { cancel.current = event.target.checked; }} />取り消す</label>
        <button type="reset">reset</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), form = canvasElement.querySelector('form')!;
    const boxes = ['初めはオフ', '初めはオン', '使う側が持つ'].map((name) => canvas.getByRole('checkbox', { name }));
    const shown = () => boxes.map((box) => box.getAttribute('aria-checked') === 'true');
    const same = () => expect(boxes.map((box) => inputOf(box).checked)).toEqual(shown());
    const reset = () => pressReally(canvas.getByRole('button', { name: 'reset' }));
    await expect(formValues(form)).toEqual(['on=yes']);
    for (const box of boxes) await userEvent.click(box);
    await expect(shown()).toEqual([true, false, true]);
    await expect(formValues(form)).toEqual(['off=on', 'controlled=on']);

    await reset();
    await expect(shown()).toEqual([false, true, true]); // the caller keeps its own
    await same();
    await expect(formValues(form)).toEqual(['on=yes', 'controlled=on']);
    // The next press works: once, not twice.
    for (const box of boxes) await userEvent.click(box);
    await expect(shown()).toEqual([true, false, false]);
    await same();

    await userEvent.click(canvas.getByRole('checkbox', { name: '取り消す' }));
    await reset();
    await expect(shown()).toEqual([true, false, false]);
    await same();
  },
};

const ref = createRef<HTMLSpanElement>();

/** `className` and `style` go to the root; `ref`, `aria-describedby` and the rest to the box. */
export const PassedProps: Story = {
  render: () => (
    <>
      <p id="note">外の説明</p>
      <Checkbox label={<>外の<a href="#own">属性</a></>} description="中の説明" className="mine" ref={ref} aria-describedby="note" data-extra="x" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: '外の属性' });
    await expect(ref.current).toBe(box);
    // A plain link in the label is not covered either.
    const link = within(canvasElement).getByRole('link'), { left, top, height } = link.getBoundingClientRect();
    await expect(document.elementFromPoint(left + 4, top + height / 2)).toBe(link);
    await expect(box).toHaveAttribute('data-extra', 'x');
    await expect(box.closest('.mine')).toBe(canvasElement.querySelector('.mine'));
    await expect(descriptionOf(box)).toBe('外の説明 中の説明');
  },
};

/** The form decides when to check. After a failed send, the focus goes to the box. */
export const InAForm: Story = {
  render: function InAForm() {
    const form = useRef<HTMLFormElement>(null);
    const [error, setError] = useState<string>();
    const [sent, setSent] = useState('');
    const submit = (event: FormEvent) => {
      event.preventDefault();
      const data = new FormData(form.current!);
      if (data.has('consent')) return setSent(JSON.stringify(Object.fromEntries(data)));
      setError('続けるには同意が必要です。');
      (form.current!.elements.namedItem('consent') as HTMLElement).focus();
    };
    return (
      <form ref={form} noValidate onSubmit={submit} style={grid}>
        <Checkbox label="利用の決まりに同意する" name="consent" required error={error} onCheckedChange={() => setError(undefined)} />
        <Checkbox label="変えられない" name="fixed" defaultChecked readOnly />
        <Checkbox label="送らない" name="off" defaultChecked disabled />
        <Button type="submit" variant="primary">送信</Button>
        {sent && <output>{sent}</output>}
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), send = canvas.getByRole('button', { name: '送信' });
    const box = canvas.getByRole('checkbox', { name: '利用の決まりに同意する' });
    await userEvent.click(send);
    await expect(box).toHaveFocus();
    await expect(descriptionOf(box)).toBe('続けるには同意が必要です。');
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked();
    await userEvent.click(send);
    await expect(canvas.getByRole('status')).toHaveTextContent('{"consent":"on","fixed":"on"}');
  },
};
