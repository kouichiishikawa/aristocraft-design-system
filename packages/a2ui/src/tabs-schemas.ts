import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { needsPath } from './choice-schemas';
import { hasPath } from './field-schemas';
import { buttonSize, icon } from './schemas';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. Left out of the props of Tabs: `keepMounted`, because what is typed is in the
// data and stays there, and `activation`, because the content has already arrived when the tab is chosen.
const { ComponentId, DynamicBoolean, DynamicNumber, DynamicString } = CommonSchemas;

const tab = z
  .object({
    value: z.string().min(1).describe('What identifies this tab. Different for every tab, and not shown.'),
    label: describe(DynamicString, 'The name of the tab: a noun of one word or two, such as 「概要」 (overview).'),
    content: describe(ComponentId, 'The id of the component shown below the tabs while this one is chosen. For more than one component, use a Stack.'),
    icon: icon.describe('The name of the icon before the name. Give one to all tabs or to none.').optional(),
    count: describe(DynamicNumber, 'A number after the name, such as how many files there are. Always together with countLabel.').optional(),
    countLabel: describe(
      DynamicString,
      'How a screen reader reads count, with {count} for the number, such as 「{count}件」 ({count} items). Not shown. Always together with count.',
    ).optional(),
    disabled: describe(DynamicBoolean, 'true while this tab cannot be chosen. It stays on the screen. Leave out a tab that will never be used.').optional(),
  })
  .strict()
  .refine((t) => (t.count === undefined) === (t.countLabel === undefined), 'count and countLabel go together');

export const TabsApi = component(
  'Tabs',
  z
    .object({
      label: describe(DynamicString, 'What the tabs are about, such as the title above them. Not shown on the screen, but screen readers read it. Always write it.'),
      items: z.array(tab).min(2).describe('The tabs with their content, in the order they are shown. Two to about six. When they do not fit, the row scrolls sideways.'),
      value: describe(
        DynamicString,
        'The value of the chosen tab. Leave it out in most cases; the first tab is then shown at first. To open another one, or to know which one is open, write a path, like { "@path": "/tab" }: what the user chooses is written there.',
      ).optional(),
      size: describe(buttonSize, 'The height of the tabs: 32, 40 or 48px. Defaults to md.').optional(),
      fullWidth: z.boolean().describe('true to make the tabs as wide as their container, with equal widths. Only for two or three short names on a narrow screen.').optional(),
    })
    .strict()
    // The published JSON cannot say these; the processor checks them.
    .refine((p) => p.value === undefined || hasPath(p.value), needsPath('value'))
    .refine(({ items }) => new Set(items.map(({ value }) => value)).size === items.length, 'every tab needs a value of its own')
    .refine(({ items }) => items.every((t) => t.icon) || items.every((t) => !t.icon), 'give an icon to all tabs or to none'),
);
