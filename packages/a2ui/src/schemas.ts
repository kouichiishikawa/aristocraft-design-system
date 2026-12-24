import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { brands, type BrandName } from '@aristocraft/ui';
import { z } from 'zod';
import { STACK_DIRECTIONS, STACK_GAPS } from './components/Stack';
import { HEADING_LEVELS, TEXT_VARIANTS } from './components/Text';
import { icons, type IconName } from './icons';

/*
 * Rules (docs/adr/0005-a2ui-catalog.md §2): names and values follow the props of @aristocraft/ui, looks are fixed
 * with z.enum, only values that change with data are Dynamic*, and every schema is strict.
 */
const keysOf = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as [K, ...K[]];

const iconName = z.enum(keysOf<IconName>(icons));
const glyphSize = z.enum(['xs', 'sm', 'md', 'lg', 'xl', 'xxl']);

export const ButtonApi = {
  name: 'Button',
  schema: z
    .object({
      label: CommonSchemas.DynamicString,
      action: CommonSchemas.Action,
      variant: z.enum(['default', 'primary', 'secondary', 'tertiary', 'danger']).optional(),
      size: z.enum(['sm', 'md', 'lg']).optional(),
      shape: z.enum(['rounded', 'pill']).optional(),
      iconBefore: iconName.optional(),
      iconAfter: iconName.optional(),
      fullWidth: z.boolean().optional(),
      loading: CommonSchemas.DynamicBoolean.optional(),
      disabled: CommonSchemas.DynamicBoolean.optional(),
      '@checks': CommonSchemas.Checkable.shape['@checks'],
    })
    .strict(),
};

export const IconApi = {
  name: 'Icon',
  schema: z
    .object({ icon: iconName, size: glyphSize.optional(), label: CommonSchemas.DynamicString.optional() })
    .strict(),
};

export const BrandIconApi = {
  name: 'BrandIcon',
  schema: z
    .object({
      brand: z.enum(keysOf<BrandName>(brands)),
      size: glyphSize.optional(),
      label: CommonSchemas.DynamicString.optional(),
    })
    .strict(),
};

export const SpinnerApi = {
  name: 'Spinner',
  schema: z.object({ size: glyphSize.optional(), label: CommonSchemas.DynamicString.optional() }).strict(),
};

export const TagApi = {
  name: 'Tag',
  schema: z
    .object({
      label: CommonSchemas.DynamicString,
      color: z
        .enum([
          'neutral', 'blue', 'sky', 'cyan', 'teal', 'green', 'lime',
          'amber', 'orange', 'red', 'pink', 'purple', 'violet',
        ])
        .optional(),
      size: z.enum(['sm', 'md']).optional(),
      iconBefore: iconName.optional(),
      href: CommonSchemas.DynamicString.optional(),
      removeAction: CommonSchemas.Action.optional(),
      removeLabel: CommonSchemas.DynamicString.optional(),
    })
    .strict(),
};

export const BadgeApi = {
  name: 'Badge',
  schema: z
    .object({
      label: CommonSchemas.DynamicString,
      status: z.enum(['neutral', 'success', 'warning', 'error', 'info']).optional(),
      emphasis: z.enum(['subtle', 'bold']).optional(),
      size: z.enum(['sm', 'md']).optional(),
      iconBefore: iconName.optional(),
    })
    .strict(),
};

export const BadgeCountApi = {
  name: 'BadgeCount',
  schema: z.object({ count: CommonSchemas.DynamicNumber, label: CommonSchemas.DynamicString }).strict(),
};

export const LinkApi = {
  name: 'Link',
  schema: z
    .object({
      label: CommonSchemas.DynamicString,
      href: CommonSchemas.DynamicString,
      variant: z.enum(['default', 'subtle', 'standalone']).optional(),
      external: z.boolean().optional(),
      externalLabel: CommonSchemas.DynamicString.optional(),
    })
    .strict(),
};

export const IconButtonApi = {
  name: 'IconButton',
  schema: z
    .object({
      label: CommonSchemas.DynamicString,
      icon: iconName.optional(),
      brand: z.enum(keysOf<BrandName>(brands)).optional(),
      action: CommonSchemas.Action.optional(),
      href: CommonSchemas.DynamicString.optional(),
      variant: z.enum(['default', 'primary', 'secondary', 'tertiary', 'danger']).optional(),
      size: z.enum(['sm', 'md', 'lg']).optional(),
      shape: z.enum(['rounded', 'circle']).optional(),
      pressed: CommonSchemas.DynamicBoolean.optional(),
      loading: CommonSchemas.DynamicBoolean.optional(),
      disabled: CommonSchemas.DynamicBoolean.optional(),
      '@checks': CommonSchemas.Checkable.shape['@checks'],
      external: z.boolean().optional(),
      externalLabel: CommonSchemas.DynamicString.optional(),
    })
    .strict()
    // The same combinations that the props of IconButton allow. The published JSON cannot say this; the processor checks it.
    .refine((p) => (p.icon === undefined) !== (p.brand === undefined), 'Give exactly one of icon and brand')
    .refine((p) => (p.action === undefined) !== (p.href === undefined), 'Give exactly one of action and href')
    .refine(
      (p) => p.href === undefined || [p.pressed, p.loading, p.disabled, p['@checks']].every((value) => value === undefined),
      'pressed, loading, disabled and @checks do not go with href',
    )
    .refine(
      (p) => p.href !== undefined || (p.external === undefined && p.externalLabel === undefined),
      'external and externalLabel need href',
    ),
};

export const TextApi = {
  name: 'Text',
  schema: z
    .object({
      text: CommonSchemas.DynamicString,
      variant: z.enum(TEXT_VARIANTS).optional(),
      headingLevel: z.enum(HEADING_LEVELS).optional(),
    })
    .strict(),
};

export const StackApi = {
  name: 'Stack',
  schema: z
    .object({
      children: CommonSchemas.ChildList,
      direction: z.enum(STACK_DIRECTIONS).optional(),
      gap: z.enum(STACK_GAPS).optional(),
    })
    .strict(),
};
