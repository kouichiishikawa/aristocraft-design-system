import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { ringOf } from './choice.testing';
import { Checkbox } from './Checkbox';
import { CheckboxControl } from './CheckboxControl';

const grid = { display: 'grid', gap: 'var(--ac-dimension-space-600)', justifyItems: 'start' } as const;

const meta = {
  title: 'Components/Checkbox/Control',
  component: CheckboxControl,
  args: { checked: true },
  parameters: { docs: { description: { component: '見た目だけの四角。ほかの部品の中に「選んだ」印として置く。パッケージの外には出していない。' } } },
} satisfies Meta<typeof CheckboxControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The box alone, for a component that says itself what is chosen (an option of a Select). It looks the same and adds nothing to read. */
export const ControlOnly: Story = {
  render: () => (
    <div style={grid}>
      {(['md', 'sm'] as const).map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--ac-dimension-space-300)' }} data-testid={size}>
          {([false, true, 'mixed'] as const).map((checked) => <CheckboxControl key={String(checked)} size={size} checked={checked} />)}
          <CheckboxControl size={size} checked disabled />
        </div>
      ))}
      <Checkbox label="比べる" defaultChecked />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('input')).toHaveLength(1);
    const real = canvas.getByRole('checkbox'), picture = canvas.getByTestId('md').children[1] as HTMLElement;
    for (const property of ['width', 'height', 'background-color', 'border', 'border-radius', 'color']) {
      await expect([property, getComputedStyle(picture).getPropertyValue(property)]).toEqual([property, getComputedStyle(real).getPropertyValue(property)]);
    }
    await expect(ringOf(picture)).toBeNull();
  },
};
