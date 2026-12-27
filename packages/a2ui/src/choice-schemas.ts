import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { hasPath } from './field-schemas';
import { component, describe } from './usage';

// The schemas of what the user chooses. The rules are the same as in schemas.ts.
const { DynamicBoolean, DynamicString, DynamicStringList } = CommonSchemas;

export const choiceProperties = {
  description: describe(DynamicString, 'Help shown below. An error takes its place.').optional(),
  error: describe(
    DynamicString,
    'The text of an error found by the app, such as after submit. Say what to do, like 「1つ選んでください。」 (choose one) in a Japanese UI. Empty or left out means no error. It is shown before an error of @checks.',
  ).optional(),
  disabled: describe(DynamicBoolean, 'true while the choice is not needed. It cannot be focused. To show a choice that cannot be changed, use readOnly.').optional(),
  readOnly: describe(DynamicBoolean, 'true to show a choice that cannot be changed.').optional(),
  size: z.enum(['sm', 'md']).describe('The size of the box or circle and its text: 16 and 14px, or 20 and 16px. Defaults to md.').optional(),
};
export const checks = (text: string) => describe(CommonSchemas.Checkable.shape['@checks'].unwrap(), text).optional();

export const option = z
  .object({
    value: z.string().min(1).describe('What is written to the data when this option is chosen. Different for every option, and not shown.'),
    label: describe(DynamicString, 'The text of the option.'),
    description: describe(DynamicString, 'A second line below the text of the option. Only when the text alone is not enough.').optional(),
    disabled: describe(DynamicBoolean, 'true when this option cannot be chosen now.').optional(),
  })
  .strict();
const groupProperties = {
  ...choiceProperties,
  label: describe(DynamicString, 'The name of the group, shown above it, such as the question. Always write it. The * of a required group is added by itself.'),
  hideLabel: z.boolean().describe('true to hide the name from the screen. Screen readers still read it. Only when a heading right above says the same.').optional(),
  options: z.array(option).min(1).describe('The options, in the order they are shown.'),
  orientation: z.enum(['vertical', 'horizontal']).describe('Defaults to vertical. horizontal only for about three short options; it wraps on a narrow screen.').optional(),
  required: z
    .boolean()
    .describe('true when the user must choose. It shows a red * and tells screen readers, but does not check the value; add a required rule to @checks for that.')
    .optional(),
  '@checks': checks(
    'A list of conditions on the value. After the user leaves the group, the message of the first one that fails is shown as the error. To make a choice necessary, use the function required; always write message in the language of the UI.',
  ),
};

export const needsPath = (name: string) => `${name} needs a path: { "@path": "/…" }`;

export const CheckboxApi = component(
  'Checkbox',
  z
    .object({
      ...choiceProperties,
      label: describe(DynamicString, 'The text next to the box. Always write it, as something the user can say yes to.'),
      checked: describe(
        DynamicBoolean,
        'Whether it is on. Always write a path, like { "@path": "/consent" }: what the user chooses is written there as true or false. It is sent only when an action has the same path in its context.',
      ),
      required: z
        .boolean()
        .describe('true for a consent that is needed to go on. It shows a red * and tells screen readers, but does not check it; add a rule to @checks for that.')
        .optional(),
      '@checks': checks(
        'A list of conditions. After the user leaves the box, the message of the first one that fails is shown as the error. For a needed consent, write the path of checked as the condition, like { "@path": "/consent" }; the function required does not work here, because it accepts false. Always write message in the language of the UI.',
      ),
    })
    .strict()
    .refine((p) => hasPath(p.checked), needsPath('checked')),
);

export const CheckboxGroupApi = component(
  'CheckboxGroup',
  z
    .object({
      ...groupProperties,
      value: describe(
        DynamicStringList,
        'The values of the chosen options, as a list. Always write a path, like { "@path": "/topics" }: what the user chooses is written there. It is sent only when an action has the same path in its context.',
      ),
      requiredLabel: describe(
        DynamicString,
        'What screen readers read after the name when required is true. It defaults to English, so in a Japanese UI write 「必須」 (required).',
      ).optional(),
    })
    .strict()
    .refine((p) => hasPath(p.value), needsPath('value')),
);

export const RadioGroupApi = component(
  'RadioGroup',
  z
    .object({
      ...groupProperties,
      value: describe(
        DynamicString,
        'The value of the chosen option. Always write a path, like { "@path": "/contact" }: what the user chooses is written there. Leave the data empty at the start, so that the user decides. It is sent only when an action has the same path in its context.',
      ),
    })
    .strict()
    .refine((p) => hasPath(p.value), needsPath('value')),
);
