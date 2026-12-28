import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { Info, Mail, Search } from 'lucide-react';
import { createRef, useRef, useState, type FormEvent } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import { boxOf, descriptionOf, doubledText, expectStates, lineOf, tokenColor } from './field.testing';
import { TextField } from './TextField';

const sizes = [['sm', 32], ['md', 40], ['lg', 48]] as const;
const grid = { display: 'grid', gap: 'var(--ac-dimension-space-600)', justifyItems: 'stretch' } as const;
const frame: Decorator = (Story) => (
  <div style={{ maxWidth: 'var(--ac-dimension-size-6000)', padding: 'var(--ac-dimension-space-400)' }}><Story /></div>
);

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'メールアドレス', description: '返信の宛先に使います。', placeholder: 'name@example.com', onValueChange: fn() },
  decorators: [frame],
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    shape: { control: 'radio', options: ['rounded', 'pill'] },
    before: { control: false },
    after: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          '1行の入力欄。ラベルは必須で、見た目で隠しても読み上げには残る。左右に、アイコン・単位・ボタンを置ける。長い文を書く欄にはTextAreaを使う。',
      },
    },
  },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'メールアドレス' });
    await expect(descriptionOf(input)).toBe('返信の宛先に使います。');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await expect(input).not.toBeRequired();
    // As wide as the parent.
    await expect(boxOf(input).getBoundingClientRect().width).toBe(240);
    await userEvent.click(canvas.getByText('メールアドレス'));
    await expect(input).toHaveFocus();
    await userEvent.type(input, 'a@b');
    await expect(args.onValueChange).toHaveBeenLastCalledWith('a@b');
  },
};

/** Every state with a value. Its a11y check, and the one of StatesDark, covers the contrast of the texts. */
export const States: Story = {
  render: () => (
    <div style={grid}>
      <TextField label="Default" defaultValue="hello@example.com" description="返信の宛先に使います。" />
      <TextField label="Invalid" defaultValue="hello.example.com" error="「@」を含むメールアドレスを入力してください。" />
      <TextField label="Disabled" defaultValue="hello@example.com" description="返信の宛先に使います。" disabled />
      <TextField label="Read only" defaultValue="hello@example.com" description="返信の宛先に使います。" readOnly />
      <TextField label="Empty" placeholder="name@example.com" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const control = (name: string) => canvas.getByRole('textbox', { name });
    const names = ['Default', 'Invalid', 'Disabled', 'Read only'];
    await expectStates(canvasElement, Object.fromEntries(names.map((name) => [name, control(name)])));
    await expect(getComputedStyle(control('Empty'), '::placeholder').color).toBe(tokenColor(canvasElement, '--ac-color-text-subtlest'));
    // The label and the help keep their color when the field is disabled.
    await expect(getComputedStyle(canvas.getByText('Disabled')).color).toBe(tokenColor(canvasElement, '--ac-color-text-default'));
    await expect(control('Disabled')).toBeDisabled();
    await expect(control('Read only')).toHaveAttribute('readonly');
  },
};

export const StatesDark: Story = { ...States, globals: { theme: 'dark' } };

/** 32 / 40 / 48px, the same as Button. The text is 16px in all of them, and the error and focus do not change the size. */
export const SizesAndShapes: Story = {
  render: () => (
    <div style={grid}>
      {(['rounded', 'pill'] as const).flatMap((shape) =>
        sizes.map(([size]) => (
          <TextField key={shape + size} label={`${shape} ${size}`} shape={shape} size={size} before={<Icon icon={Search} size="sm" />} placeholder="作品を探す" />
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const insets = { rounded: { sm: '12px', md: '12px', lg: '16px' }, pill: { sm: '16px', md: '16px', lg: '20px' } };
    const wide = CSS.supports('corner-shape', 'superellipse(1.8)') ? 1.6 : 1;
    for (const shape of ['rounded', 'pill'] as const) {
      for (const [size, height] of sizes) {
        const input = within(canvasElement).getByRole('textbox', { name: `${shape} ${size}` });
        const box = boxOf(input);
        const style = getComputedStyle(box);
        await expect(box.getBoundingClientRect().height).toBe(height);
        await expect([style.paddingLeft, style.paddingRight]).toEqual([insets[shape][size], insets[shape][size]]);
        await expect(style.borderTopLeftRadius).toBe(shape === 'pill' ? '9999px' : `${Number(((size === 'sm' ? 8 : 12) * wide).toFixed(1))}px`);
        await expect(getComputedStyle(input).fontSize).toBe('16px');
        // The control fills the height, so the whole box takes a press.
        await expect(input.getBoundingClientRect().height).toBe(height);
      }
    }
  },
};

/** With the text alone at 200%, the box grows with the line instead of cutting it. */
export const TextOnlyZoom: Story = {
  render: () => (
    <div style={{ ...grid, ...doubledText }}>
      {sizes.map(([size]) => <TextField key={size} label={size} size={size} defaultValue="Ågotの曲" />)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [size] of sizes) {
      const input = within(canvasElement).getByRole('textbox', { name: size });
      await expect(getComputedStyle(input).lineHeight).toBe('56px');
      await expect([size, input.getBoundingClientRect().height, boxOf(input).getBoundingClientRect().height]).toEqual([size, 56, 56]);
    }
  },
};

/** Read as: label, required, error. The * is not read, and the error takes the place of the description. */
export const RequiredAndError: Story = {
  args: { required: true },
  render: function Render(args) {
    const [error, setError] = useState<string>();
    return (
      <>
        <TextField {...args} error={error} />
        <button type="button" onClick={() => setError(error ? undefined : 'メールアドレスを入力してください。')}>toggle</button>
      </>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'メールアドレス' }); // not "メールアドレス*"
    await expect(input).toBeRequired();
    await expect(canvas.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    await expect(descriptionOf(input)).toBe(args.description);

    await userEvent.click(canvas.getByRole('button', { name: 'toggle' }));
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(descriptionOf(input)).toBe('メールアドレスを入力してください。');
    await expect(canvas.queryByText('返信の宛先に使います。')).toBeNull();
    await expect(canvas.getByText('メールアドレスを入力してください。').parentElement!.querySelector('svg')).toBeVisible();

    await userEvent.click(canvas.getByRole('button', { name: 'toggle' }));
    await expect(input).not.toHaveAttribute('aria-invalid');
    await expect(descriptionOf(input)).toBe(args.description);
  },
};

/** Only `error` makes the field invalid. The browser's own check of the type leaves no mark that has no message. */
export const OwnCheckIsNotShown: Story = {
  args: { type: 'email', required: true },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox');
    await userEvent.type(input, 'not an address{Enter}');
    await userEvent.clear(input);
    await userEvent.keyboard('{Enter}');
    input.blur();
    await expect(input).not.toHaveAttribute('aria-invalid');
    await expect(lineOf(input)).toEqual(['1px', tokenColor(canvasElement, '--ac-color-border-default')]);
  },
};

export const HiddenLabel: Story = {
  args: { label: '作品を探す', hideLabel: true, description: undefined, type: 'search', shape: 'pill', before: <Icon icon={Search} size="sm" /> },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('searchbox', { name: '作品を探す' });
    await expect(within(canvasElement).getByText('作品を探す').getBoundingClientRect().width).toBe(1);
    await expect(input).not.toHaveAttribute('aria-describedby');
  },
};

/** The × is there only while there is text. It empties the field, controlled or not, and leaves the focus in it. */
export const Clearable: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('ブランド');
    const change = (next: string) => {
      setValue(next);
      args.onValueChange?.(next);
    };
    return (
      <div style={grid}>
        <TextField label="controlled" clearable clearLabel="controlledを消す" value={value} onValueChange={change} />
        <TextField label="uncontrolled" clearable clearLabel="uncontrolledを消す" defaultValue="ブランド" onValueChange={args.onValueChange} size="lg" />
        <TextField label="read only" clearable defaultValue="ブランド" readOnly />
        <TextField label="disabled" clearable defaultValue="ブランド" disabled />
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('button')).toHaveLength(2);
    for (const [name, height] of [['controlled', 40], ['uncontrolled', 48]] as const) {
      const input = canvas.getByRole('textbox', { name });
      const clear = canvas.getByRole('button', { name: `${name}を消す` });
      await expect(clear.getBoundingClientRect().height).toBe(height);
      await expect(clear.getBoundingClientRect().width).toBeGreaterThanOrEqual(32);
      const { width } = input.getBoundingClientRect();
      await userEvent.click(clear);
      await expect(input).toHaveValue('');
      await expect(input).toHaveFocus();
      await expect(args.onValueChange).toHaveBeenLastCalledWith('');
      await expect(clear).not.toBeInTheDocument();
      await expect(input.getBoundingClientRect().width).toBeGreaterThan(width);
      await userEvent.type(input, 'a');
      // By keyboard: the × has the ring of a button, and the line of the field goes back to normal.
      await userEvent.tab();
      const again = canvas.getByRole('button', { name: `${name}を消す` });
      await expect(again).toHaveFocus();
      await expect(getComputedStyle(again.querySelector('span')!).outlineWidth).toBe('2px');
      await expect(lineOf(input)[0]).toBe('1px');
      await userEvent.keyboard('{Enter}');
      await expect(input).toHaveValue('');
      await expect(input).toHaveFocus();
    }
  },
};

/** Texts, icons and buttons. A button sits 4px from the line; everything else keeps the inset of the field. */
export const Slots: Story = {
  render: () => (
    <div style={grid}>
      <TextField label="サイトのURL" before="https://" defaultValue="example.com" />
      <TextField label="予算" inputMode="numeric" after="万円" defaultValue="80" />
      <TextField label="お知らせ" type="email" before={<Icon icon={Mail} size="sm" />} after={<Button size="sm" variant="primary">登録</Button>} />
      <TextField label="作品を探す" size="lg" shape="pill" after={<IconButton icon={Search} label="探す" shape="circle" variant="primary" />} />
      <TextField label="招待コード" after={<IconButton icon={Info} label="招待コードの説明を開く" size="sm" />} disabled />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const budget = canvas.getByRole('textbox', { name: '予算' });
    await expect(getComputedStyle(boxOf(budget)).paddingRight).toBe('12px');
    // A press on the unit goes to the field; a press on a button does not.
    await userEvent.click(canvas.getByText('万円'));
    await expect(budget).toHaveFocus();
    for (const [field, name] of [['お知らせ', '登録'], ['作品を探す', '探す'], ['招待コード', '招待コードの説明を開く']] as const) {
      const box = boxOf(canvas.getByRole('textbox', { name: field })).getBoundingClientRect();
      const button = canvas.getByRole('button', { name }).getBoundingClientRect();
      await expect([box.right - button.right, button.top - box.top, box.bottom - button.bottom]).toEqual([4, 4, 4]);
    }
    const signUp = canvas.getByRole('button', { name: '登録' });
    await userEvent.click(signUp);
    await expect(signUp).toHaveFocus();
    await expect(lineOf(canvas.getByRole('textbox', { name: 'お知らせ' }))[0]).toBe('1px');
    const icon = boxOf(canvas.getByRole('textbox', { name: 'お知らせ' })).querySelector('svg')!;
    await expect(getComputedStyle(icon).color).toBe(tokenColor(canvasElement, '--ac-color-icon-subtle'));
  },
};

export const SlotsDark: Story = { ...Slots, globals: { theme: 'dark' } };

/** The count follows the text, also when the form is reset. It is not read on every key. */
export const Count: Story = {
  render: (args) => (
    <form>
      <TextField {...args} label="件名" description="短くて構いません。" defaultValue="制作の相談" maxLength={8} showCount clearable />
      <button type="reset">reset</button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: '件名' });
    const count = canvas.getByText('5 / 8');
    await expect(count.closest('[aria-live], [role="status"], [role="alert"]')).toBeNull();
    await expect(descriptionOf(input)).toBe('短くて構いません。');
    await userEvent.type(input, 'abcdef');
    await expect(input).toHaveValue('制作の相談abc');
    await expect(count).toHaveTextContent('8 / 8');
    await userEvent.click(canvas.getByRole('button', { name: 'reset' }));
    await expect(input).toHaveValue('制作の相談');
    await expect(count).toHaveTextContent('5 / 8');
  },
};

/** A form that cancels the reset keeps the text, so the count and the clear button stay too. */
export const CanceledReset: Story = {
  render: () => (
    <form onReset={(event) => event.preventDefault()}>
      <TextField label="件名" maxLength={8} showCount clearable />
      <button type="reset">reset</button>
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: '件名' });
    await userEvent.type(input, 'abc');
    const buttons = canvas.getAllByRole('button').length;
    await userEvent.click(canvas.getByRole('button', { name: 'reset' }));
    await expect(input).toHaveValue('abc');
    await expect(canvas.getByText('3 / 8')).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(buttons);
  },
};

const ref = createRef<HTMLInputElement>();

/** `className` and `style` go to the root; `ref`, `id`, `name`, `aria-describedby` and the rest to the input. */
export const PassedProps: Story = {
  render: () => (
    <fieldset disabled style={{ border: 0, padding: 0, margin: 0 }}>
      <p id="note">外の説明</p>
      <TextField
        label="外の属性" className="mine" ref={ref} id="own" name="email" autoComplete="email" aria-describedby="note"
        description="中の説明" defaultValue="a" clearable data-extra="x" fullWidth={false}
      />
    </fieldset>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: '外の属性' });
    await expect(ref.current).toBe(input);
    for (const [name, value] of Object.entries({ id: 'own', name: 'email', autocomplete: 'email', 'data-extra': 'x', type: 'text' })) {
      await expect(input).toHaveAttribute(name, value);
    }
    await expect(descriptionOf(input)).toContain('外の説明');
    await expect(descriptionOf(input)).toContain('中の説明');
    await expect(input.closest('.mine')).toContainElement(within(canvasElement).getByText('中の説明'));
    // <fieldset disabled> looks disabled too, without a × that does nothing.
    await expect(lineOf(input)[1]).toBe(tokenColor(canvasElement, '--ac-color-border-disabled'));
    await expect(within(canvasElement).queryByRole('button')).toBeNull();
  },
};

/** How to write a form: a line about the *, `noValidate`, a submit that is never disabled, and the first error gets the focus. */
export const InAForm: Story = {
  render: function Render() {
    const form = useRef<HTMLFormElement>(null);
    const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
    const [sent, setSent] = useState<string>();
    const submit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const next = {
        name: data.get('name') ? undefined : 'お名前を入力してください。',
        email: String(data.get('email')).includes('@') ? undefined : '「@」を含むメールアドレスを入力してください。',
      };
      setErrors(next);
      const first = next.name ? 'name' : next.email ? 'email' : undefined;
      if (first) (form.current!.elements.namedItem(first) as HTMLElement).focus();
      else setSent(JSON.stringify(Object.fromEntries(data)));
    };
    return (
      <form ref={form} noValidate onSubmit={submit} style={grid}>
        <p style={{ margin: 0 }}>* は必須の項目</p>
        <TextField label="お名前" name="name" autoComplete="name" required error={errors.name} />
        <TextField label="メールアドレス" name="email" type="email" autoComplete="email" required error={errors.email} />
        <TextField label="受付番号" name="number" defaultValue="A-12" readOnly />
        <TextField label="会社名" name="company" defaultValue="送らない値" disabled />
        <Button type="submit" variant="primary">送信</Button>
        {sent && <output>{sent}</output>}
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole('textbox', { name: 'お名前' });
    const email = canvas.getByRole('textbox', { name: 'メールアドレス' });
    const send = canvas.getByRole('button', { name: '送信' });
    await userEvent.click(send);
    await expect(name).toHaveFocus();
    await expect(descriptionOf(name)).toBe('お名前を入力してください。');
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(name, '山田 花子');
    await userEvent.click(send);
    await expect(name).not.toHaveAttribute('aria-invalid');
    await expect(email).toHaveFocus();
    await userEvent.type(email, 'hanako@example.com{Enter}');
    // A read-only value is sent; a disabled one is not.
    await expect(canvas.getByRole('status')).toHaveTextContent(
      JSON.stringify({ name: '山田 花子', email: 'hanako@example.com', number: 'A-12' }),
    );
  },
};

/** As wide as the parent even when the parent aligns its items to the start. Only `fullWidth={false}` is as wide as its content. */
export const FullWidth: Story = {
  render: () => (
    // Much wider than an <input> is by itself: that width depends on the fonts of the system (195px on a Mac, over 240px on Linux).
    <div data-testid="parent" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: 'var(--ac-layout-container-prose)' }}>
      <TextField label="full" />
      <TextField label="content" fullWidth={false} />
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
