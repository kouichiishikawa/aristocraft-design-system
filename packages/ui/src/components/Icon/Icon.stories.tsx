import type { Meta, StoryObj } from '@storybook/react-vite';
import * as lucide from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { expect, within } from 'storybook/test';
import manifest from '../../../icons.json';
import { BrandIcon } from './BrandIcon';
import { brands } from './brands';
import { Icon } from './Icon';

const pascal = (kebab: string) => kebab.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
const glyph = (name: string) => (lucide as unknown as Record<string, LucideIcon>)[pascal(name)];

const meta = {
  title: 'Components/Icon',
  component: Icon,
  args: { icon: lucide.ArrowRight, size: 'lg' },
  argTypes: { size: { control: 'radio', options: ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] }, icon: { control: false } },
  parameters: {
    docs: {
      description: {
        component:
          'Lucide を dimension.size 300 / 400 / 500 / 600 / 800 / 1200（12 / 16 / 20 / 24 / 32 / 48px）で描く。色は currentColor。ブランドロゴは Simple Icons の BrandIcon。採用一覧は packages/ui/icons.json、Figma の icon/* と brand/* に対応。',
      },
    },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--ac-dimension-space-400)', alignItems: 'center', color: 'var(--ac-color-icon-default)' }}>
      {(['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const).map((size) => <Icon key={size} {...args} size={size} />)}
      {/* no size = 24 */}
      <Icon icon={lucide.ArrowRight} />
      <BrandIcon brand="github" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const widths = [...canvasElement.querySelectorAll('[data-size]')].map((el) => el.getBoundingClientRect().width);
    await expect(widths).toEqual([12, 16, 20, 24, 32, 48, 24, 24]);
  },
};

export const Labelled: Story = {
  args: { icon: lucide.Mail, label: 'メール' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'メール' })).toBeVisible();
  },
};

/** Every icon in icons.json, grouped. All must resolve to a lucide-react export. */
export const Gallery: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ac-dimension-space-600)', color: 'var(--ac-color-icon-default)' }}>
      {Object.entries(manifest.lucide.groups).map(([group, names]) => (
        <section key={group}>
          <h3 style={{ margin: '0 0 var(--ac-dimension-space-200)', font: 'var(--ac-font-label-sm-font-weight) var(--ac-font-label-sm-font-size)/var(--ac-font-label-sm-line-height) var(--ac-font-label-sm-font-family)', color: 'var(--ac-color-text-subtle)' }}>{group}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ac-dimension-space-400)' }}>
            {names.map((name) => <Icon key={name} icon={glyph(name)} size="lg" label={name} />)}
          </div>
        </section>
      ))}
      <section>
        <h3 style={{ margin: '0 0 var(--ac-dimension-space-200)', font: 'var(--ac-font-label-sm-font-weight) var(--ac-font-label-sm-font-size)/var(--ac-font-label-sm-line-height) var(--ac-font-label-sm-font-family)', color: 'var(--ac-color-text-subtle)' }}>brand</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ac-dimension-space-400)' }}>
          {(Object.keys(brands) as (keyof typeof brands)[]).map((b) => <BrandIcon key={b} brand={b} size="lg" />)}
        </div>
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = Object.values(manifest.lucide.groups).flat();
    for (const name of all) await expect(glyph(name), `lucide-react has no export for ${name}`).toBeDefined();
    await expect(within(canvasElement).getAllByRole('img')).toHaveLength(all.length + Object.keys(brands).length);
  },
};

const labelSm = {
  fontFamily: 'var(--ac-font-label-sm-font-family)',
  fontSize: 'var(--ac-font-label-sm-font-size)',
  fontWeight: 'var(--ac-font-label-sm-font-weight)',
  lineHeight: 'var(--ac-font-label-sm-line-height)',
  letterSpacing: 'var(--ac-font-label-sm-letter-spacing)',
};

/**
 * Every icon in icons.json at 12px (`xs`), the size Badge and the small Tag use, next to its name.
 * Look at it on a 1x and a 2x screen when an icon is added: thin gaps close up here first (docs/icons.md).
 */
export const GalleryExtraSmall: Story = {
  render: () => {
    const sections = [
      ...Object.entries(manifest.lucide.groups).map(([group, names]) => ({
        group,
        items: names.map((name) => ({ name, icon: <Icon icon={glyph(name)} size="xs" /> })),
      })),
      {
        group: 'brand',
        items: manifest.brand.icons.map((name) => ({ name, icon: <BrandIcon brand={name as keyof typeof brands} size="xs" label="" /> })),
      },
    ];
    return (
      <div style={{ ...labelSm, display: 'grid', gap: 'var(--ac-dimension-space-600)', color: 'var(--ac-color-icon-default)' }}>
        {sections.map(({ group, items }) => (
          <section key={group}>
            <h3 style={{ ...labelSm, margin: '0 0 var(--ac-dimension-space-200)', color: 'var(--ac-color-text-subtle)' }}>{group}</h3>
            <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ac-dimension-space-200) var(--ac-dimension-space-400)', margin: 0, padding: 0, listStyle: 'none' }}>
              {items.map(({ name, icon }) => (
                <li key={name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--ac-dimension-space-100)' }}>{icon}{name}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const names = [...Object.values(manifest.lucide.groups).flat(), ...manifest.brand.icons];
    await expect([...canvasElement.querySelectorAll('li')].map((item) => item.textContent)).toEqual(names);
    const drawn = [...canvasElement.querySelectorAll('li svg')].filter((svg) => svg.childElementCount > 0);
    await expect(drawn).toHaveLength(names.length);
    for (const svg of drawn) {
      const { width, height } = svg.getBoundingClientRect();
      await expect([width, height]).toEqual([12, 12]);
    }
  },
};
