import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRef, useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { canPress, press } from '../Button/press.testing';
import { formValues, pressReally } from '../Checkbox/choice.testing';
import { Divider } from '../Divider/Divider';
import { Link } from '../Link/Link';
import { descriptionOf, doubledText, tokenColor } from '../TextField/field.testing';
import { tab } from '../Tooltip/tooltip.testing';
import { Switch } from './Switch';
import { expectOn, lookOf, placeOf, rowOf, sidesOf, textOf } from './switch.testing';

const list = { display: 'grid', gap: 'var(--ac-dimension-space-300)' } as const;
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { label: '音を出す', onCheckedChange: fn() },
  decorators: [(Story) => <div style={{ boxSizing: 'border-box', maxWidth: 'calc(2 * var(--ac-dimension-size-6000))', padding: 'var(--ac-dimension-space-400)' }}><Story /></div>],
  argTypes: { size: { control: 'radio', options: ['sm', 'md'] } },
  parameters: {
    docs: { description: { component: '押すとすぐに効く設定の、オンとオフを切り替える。フォームで送る答えや同意にはCheckbox、見え方を2つ以上から選ぶときはSegmentedControlを使う。' } },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const control = within(canvasElement).getByRole('switch', { name: '音を出す' });
    await expectOn(control, false);
    await userEvent.click(within(canvasElement).getByText('音を出す'));
    await expectOn(control, true);
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(control);
    await expectOn(control, false);
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2);
  },
};

/** Settings in a list. The lines between them are Dividers. */
export const Settings: Story = {
  render: () => (
    <div style={list}>
      <Switch label="音を出す" description="画面を開いたとき、曲を小さな音で流す。" defaultChecked />
      <Divider />
      <Switch label="動きを減らす" />
      <Divider />
      <Switch label="Show English titles" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [sound, motion, titles] = within(canvasElement).getAllByRole('switch') as [HTMLElement, HTMLElement, HTMLElement];
    await expect(sound).toHaveAccessibleName('音を出す');
    await expect(descriptionOf(sound)).toBe('画面を開いたとき、曲を小さな音で流す。');
    const right = sound.getBoundingClientRect().right;
    for (const control of [sound, motion, titles]) await expect(control.getBoundingClientRect().right).toBe(right);
    await expect(right).toBe(rowOf(sound).getBoundingClientRect().right);

    // Space and Enter both switch.
    await tab();
    await tab();
    await expect(motion).toHaveFocus();
    await userEvent.keyboard(' ');
    await expectOn(motion, true);
    await userEvent.keyboard('{Enter}');
    await expectOn(motion, false);
    await expectOn(sound, true);
  },
};

const values = { Off: false, On: true };
const states = { Default: {}, 'Read only': { readOnly: true }, Disabled: { disabled: true } };

/** Every value in every state, next to its look in the table of docs/components/switch.md. */
export const States: Story = {
  render: () => (
    <div style={list}>
      {Object.entries(states).flatMap(([state, props]) =>
        Object.entries(values).map(([value, on]) => <Switch key={state + value} label={`${state} ${value}`} defaultChecked={on} {...props} />),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const color = (name: string) => tokenColor(canvasElement, `--ac-color-${name}`);
    const white = color('icon-static-white'), subtlest = color('background-neutral-subtlest');
    const disabled = [color('background-disabled'), color('border-disabled'), color('icon-disabled'), false];
    const looks = {
      'Default Off': [color('background-neutral-default-hovered'), TRANSPARENT, white, true],
      'Default On': [color('background-brand-bold'), TRANSPARENT, white, true],
      'Read only Off': [subtlest, color('border-default'), color('icon-subtlest'), false],
      'Read only On': [subtlest, TRANSPARENT, color('icon-default'), false],
      'Disabled Off': disabled,
      'Disabled On': disabled,
    };
    for (const [name, look] of Object.entries(looks)) {
      const control = within(canvasElement).getByRole('switch', { name });
      const fixed = !name.startsWith('Default'), on = name.endsWith('On');
      await expect([name, ...lookOf(control)]).toEqual([name, ...look]);
      await expect(getComputedStyle(textOf(control)).color).toBe(color(name.startsWith('Disabled') ? 'text-disabled' : 'text-default'));
      await expectOn(control, on);
      if (!fixed) continue;
      // Pressed with a real mouse: neither the value nor the look changes.
      if (canPress) {
        const { left, top, height } = textOf(control).getBoundingClientRect();
        const release = await press(left + 4, top + height / 2);
        await expect([name, ...lookOf(control)]).toEqual([name, ...look]);
        await release();
      }
      await userEvent.click(control, { pointerEventsCheck: 0 });
      await expectOn(control, on);
    }
    const fixed = within(canvasElement).getByRole('switch', { name: 'Read only On' });
    await expect(fixed).toHaveAttribute('aria-readonly', 'true');
    fixed.focus();
    await expect(fixed).toHaveFocus();
    await userEvent.keyboard(' ');
    await expectOn(fixed, true);
    const off = within(canvasElement).getByRole('switch', { name: 'Disabled Off' });
    await expect(off).toHaveAttribute('aria-disabled', 'true');
    await expect(off).not.toHaveAttribute('tabindex', '0');
  },
};

export const StatesDark: Story = { ...States, globals: { theme: 'dark' } };

/** The two sizes. Nothing moves with the value, the state or the focus. */
export const Sizes: Story = {
  render: () => (
    <div style={list}>
      {(['md', 'sm'] as const).flatMap((size) => [
        <Switch key={size} size={size} label={size} />,
        <Switch key={`${size} on`} size={size} label={size} defaultChecked />,
        <Switch key={`${size} fixed`} size={size} label={size} readOnly />,
        <Switch key={`${size} off`} size={size} label={size} disabled />,
      ])}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [size, width, height, font, target] of [['md', 48, 28, '16px', 40], ['sm', 40, 24, '14px', 36]] as const) {
      const controls = within(canvasElement).getAllByRole('switch', { name: size });
      const place = placeOf(controls[0]!);
      for (const control of controls) await expect(placeOf(control)).toEqual(place);
      const { width: row, height: rowHeight } = rowOf(controls[0]!).getBoundingClientRect();
      await expect(place[1]).toEqual([row - width, 0, width, height]);
      await expect(rowHeight).toBe(height);
      await expect(getComputedStyle(textOf(controls[0]!)).fontSize).toBe(font);
      await expect(sidesOf(controls[0]!)).toEqual([2, width - height + 2, 2, 2]);
      await expect(sidesOf(controls[1]!)).toEqual([width - height + 2, 2, 2, 2]);
      const { height: line, insetBlockStart, insetBlockEnd } = getComputedStyle(controls[0]!.closest('label')!, '::before');
      await expect([line, insetBlockStart, insetBlockEnd]).toEqual([`${target}px`, '-6px', '-6px']);
    }
    const [control] = within(canvasElement).getAllByRole('switch', { name: 'md' }), before = placeOf(control!);
    await tab();
    await expect(control).toHaveFocus();
    const { outlineWidth, outlineOffset, outlineColor, outlineStyle } = getComputedStyle(control!);
    await expect([outlineStyle, outlineWidth, outlineOffset, outlineColor]).toEqual(['solid', '2px', '2px', tokenColor(canvasElement, '--ac-color-border-focused')]);
    await expect(placeOf(control!)).toEqual(before);
  },
};

/** The whole row can be pressed: the text, the space in the middle, the second line, and 6px above and below. */
export const PressOnRow: Story = {
  args: { description: '曲を小さな音で流す。' },
  play: async ({ canvasElement }) => {
    if (!canPress) return;
    const control = within(canvasElement).getByRole('switch');
    const { left, top, bottom, width } = rowOf(control).getBoundingClientRect();
    const help = within(canvasElement).getByText('曲を小さな音で流す。').getBoundingClientRect();
    const points: [number, number][] = [[left + 4, top + 14], [left + width / 2, top + 14], [help.left + 4, help.top + 8], [left + width - 4, bottom - 4], [left + 4, top - 5], [left + 4, bottom + 5]];
    let on = false;
    for (const [x, y] of points) {
      const release = await press(x, y);
      await expect(getComputedStyle(control).backgroundColor).toBe(tokenColor(canvasElement, `--ac-color-background-${on ? 'brand-bold' : 'neutral-default'}-pressed`));
      await release();
      on = !on;
      await expectOn(control, on);
      await expect(getComputedStyle(control).outlineStyle).toBe('none'); // the mouse shows no Focus Ring
    }
    await (await press(left + 4, bottom + 8))();
    await expectOn(control, on);
  },
};

/** A link in the text or in the second line goes where it goes, and does not switch. */
export const WithLinks: Story = {
  args: { label: <>曲を<Link href="#play">自動で流す</Link></>, description: <>止め方は<Link href="#help">使い方</Link>にあります。</> },
  play: async ({ canvasElement }) => {
    const control = within(canvasElement).getByRole('switch', { name: '曲を自動で流す' });
    for (const link of within(canvasElement).getAllByRole('link')) {
      const { left, top, height } = link.getBoundingClientRect();
      await expect(document.elementFromPoint(left + 4, top + height / 2)?.closest('a')).toBe(link);
      link.addEventListener('click', (event) => event.preventDefault(), { once: true });
      await userEvent.click(link);
      await expectOn(control, false);
    }
  },
};

/** Long texts wrap before the switch, which keeps its size and stays on the first line. */
export const LongText: Story = {
  args: {
    label: '新しい作品を公開したときと、展示やイベントの日程が決まったときに、メールで知らせる',
    description: 'averyveryverylongwordwithoutanyspacesthatdoesnotfit 月に1回ほど届きます。',
  },
  render: (args) => (
    <div style={{ ...list, width: 'var(--ac-dimension-size-6000)' }}>
      <Switch {...args} />
      <div style={doubledText}><Switch {...args} label="文字を2倍にした画面" /></div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [long, large] = within(canvasElement).getAllByRole('switch') as [HTMLElement, HTMLElement];
    for (const [control, top, line] of [[long, 0, 28], [large, 14, 56]] as const) {
      const [text, track] = placeOf(control) as [number[], number[]];
      await expect(track).toEqual([240 - 48, top, 48, 28]);
      await expect(text[2]).toBe(240 - 48 - 16);
      await expect(text[3]! / line).toBeGreaterThanOrEqual(2);
      const row = rowOf(control);
      await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth);
    }
  },
};

/** What the form sends follows what is shown, after a reset too: with its own value, controlled, read-only and disabled. */
export const FormReset: Story = {
  render: function FormReset() {
    const [controlled, setControlled] = useState(false);
    return (
      <form style={list}>
        <Switch label="初めはオフ" name="off" />
        <Switch label="初めはオン" name="on" value="yes" defaultChecked />
        <Switch label="使う側が持つ" name="controlled" checked={controlled} onCheckedChange={setControlled} />
        <Switch label="変えられない" name="fixed" defaultChecked readOnly />
        <Switch label="送らない" name="disabled" defaultChecked disabled />
        <button type="reset">reset</button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement), form = canvasElement.querySelector('form')!;
    const controls = ['初めはオフ', '初めはオン', '使う側が持つ'].map((name) => canvas.getByRole('switch', { name }));
    const expectAll = async (...on: boolean[]) => { for (const [i, control] of controls.entries()) await expectOn(control, on[i]!); };
    await expect(formValues(form)).toEqual(['on=yes', 'fixed=on']);
    for (const control of controls) await userEvent.click(control);
    await expectAll(true, false, true);
    await expect(formValues(form)).toEqual(['off=on', 'controlled=on', 'fixed=on']);

    await pressReally(canvas.getByRole('button', { name: 'reset' }));
    await expectAll(false, true, true); // the caller keeps its own
    await expect(formValues(form)).toEqual(['on=yes', 'controlled=on', 'fixed=on']);
    for (const control of controls) await userEvent.click(control);
    await expectAll(true, false, false);
  },
};

/** The caller decides: a change it does not take does not show. */
export const Controlled: Story = {
  args: { checked: false },
  play: async ({ args, canvasElement }) => {
    const control = within(canvasElement).getByRole('switch');
    await userEvent.click(control);
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
    await expectOn(control, false);
  },
};

const ref = createRef<HTMLSpanElement>();

/** `className` and `style` go to the root; `ref`, `aria-describedby` and the rest to the switch. */
export const PassedProps: Story = {
  render: () => (
    <>
      <p id="switch-note">外の説明</p>
      <Switch label="音を出す" description="中の説明" className="mine" style={{ maxWidth: 200 }} ref={ref} aria-describedby="switch-note" data-extra="x" />
    </>
  ),
  play: async ({ canvasElement }) => {
    const control = within(canvasElement).getByRole('switch', { name: '音を出す' });
    await expect(ref.current).toBe(control);
    await expect(control).toHaveAttribute('data-extra', 'x');
    await expect(rowOf(control)).toHaveClass('mine');
    await expect(rowOf(control).getBoundingClientRect().width).toBe(200);
    await expect(descriptionOf(control)).toBe('外の説明 中の説明');
  },
};
