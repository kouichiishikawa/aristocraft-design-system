import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { needsPath, option } from './choice-schemas';
import { fieldShape, hasPath } from './field-schemas';
import { buttonSize, icon } from './schemas';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. No `error` and no @checks: one option is always chosen, and each can be.
const { DynamicBoolean, DynamicString } = CommonSchemas;

const segment = option.omit({ description: true }).extend({
  label: describe(DynamicString, 'The name of the option, one word or two. With iconOnly it is read by screen readers and shown in a tooltip.'),
  icon: icon.describe('The name of the icon before the text. Give one to all options or to none.').optional(),
});

export const SegmentedControlApi = component(
  'SegmentedControl',
  z
    .object({
      label: describe(DynamicString, 'What is chosen here, such as 「テーマ」 (theme). Not shown on the screen, but screen readers read it. Always write it.'),
      value: describe(
        DynamicString,
        'The value of the chosen option. Always write a path, like { "@path": "/view" }: what the user chooses is written there. Put the value of one of the options in the data from the start; without it, none looks chosen. It is sent only when an action has the same path in its context.',
      ),
      options: z.array(segment).min(2).max(4).describe('Two to four options, in the order they are shown.'),
      iconOnly: z.boolean().describe('true to show only the icons. Every option needs an icon, and only for ones that everyone knows.').optional(),
      size: describe(buttonSize, 'The height: 32, 40 or 48px. Defaults to md. Use the same size as the buttons next to it.').optional(),
      shape: describe(fieldShape, 'The shape of the corners. Defaults to rounded. pill has semicircular ends.').optional(),
      fullWidth: z.boolean().describe('true to make it as wide as its container, with options of equal width.').optional(),
      disabled: describe(DynamicBoolean, 'true while nothing can be chosen. What is chosen stays visible.').optional(),
    })
    .strict()
    .refine((p) => hasPath(p.value), needsPath('value'))
    .refine(({ options }) => new Set(options.map(({ value }) => value)).size === options.length, 'every option needs a value of its own')
    .refine(({ iconOnly, options }) => !iconOnly || options.every((entry) => entry.icon), 'iconOnly needs an icon in every option'),
);
