import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { needsPath } from './choice-schemas';
import { hasPath } from './field-schemas';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. No `required`, `error` and no @checks: a setting is right both on and off.
const { DynamicBoolean, DynamicString } = CommonSchemas;

export const SwitchApi = component(
  'Switch',
  z
    .object({
      label: describe(
        DynamicString,
        'The name of the setting, such as 「音を出す」 (play sound), shown at the left. Always write it. Keep the same text for on and off, and do not write 「〜をオンにする」 (turn on …).',
      ),
      checked: describe(
        DynamicBoolean,
        'Whether it is on. Always write a path, like { "@path": "/sound" }: what the user chooses is written there as true or false. Put the current setting in the data from the start; without it, the switch looks off. It is sent only when an action has the same path in its context.',
      ),
      description: describe(DynamicString, 'A second line below the name. Only when the name alone does not say what changes.').optional(),
      size: z.enum(['sm', 'md']).describe('The size of the switch and its text: 40x24 and 14px, or 48x28 and 16px. Defaults to md.').optional(),
      disabled: describe(DynamicBoolean, 'true while the setting has no effect. It cannot be focused. To show a setting that cannot be changed, use readOnly.').optional(),
      readOnly: describe(DynamicBoolean, 'true to show a setting that the user cannot change.').optional(),
    })
    .strict()
    .refine((p) => hasPath(p.checked), needsPath('checked')),
);
