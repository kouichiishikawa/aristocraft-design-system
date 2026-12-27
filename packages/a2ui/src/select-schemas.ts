import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { checks, choiceProperties, needsPath, option } from './choice-schemas';
import { fieldShape, hasPath } from './field-schemas';
import { buttonSize, icon } from './schemas';
import { component, describe } from './usage';

// The schemas of the fields that open a list. The rules are the same as in schemas.ts. Two components and not one with
// `multiple`: the value is a string in one and a list in the other, so each property has one type.
const { DynamicString, DynamicStringList } = CommonSchemas;

const listOption = option.extend({
  description: describe(DynamicString, 'A second line below the name, shown only in the list. Only when the name alone is not enough.').optional(),
  group: describe(
    DynamicString,
    'The heading above this option. Options next to each other with the same text are under one heading. Useful from about seven options; give it to all of them or to none.',
  ).optional(),
});
const singleOption = listOption.extend({
  value: z.string().describe('What is written to the data when this option is chosen. Different for every option, and not shown. "" only for the one that means none, such as 「指定なし」 (any).'),
  icon: icon.describe('The name of the icon before the text, also shown in the field. Give one to all options or to none.').optional(),
});

const selectProperties = {
  ...choiceProperties,
  label: describe(DynamicString, 'The name of the field, shown above it. Always write it, even with hideLabel. The * of a required field is added by itself.'),
  hideLabel: z.boolean().describe('true to hide the label from the screen. Screen readers still read it. Only for a field on its own, such as the order of a list.').optional(),
  placeholder: describe(DynamicString, 'Shown until something is chosen, like 「選んでください」 (choose) in a Japanese UI.').optional(),
  required: z
    .boolean()
    .describe('true when the user must choose. It shows a red * and tells screen readers, but does not check the value; add a required rule to @checks for that.')
    .optional(),
  size: describe(buttonSize, 'The height: 32, 40 or 48px. Defaults to md. Use the same size as the fields and buttons next to it.').optional(),
  shape: describe(fieldShape, 'The shape of the corners. Defaults to rounded, for forms. pill has semicircular ends, for a field on its own, such as the order of a list.').optional(),
  '@checks': checks(
    'A list of conditions on the value. After the user leaves the field, the message of the first one that fails is shown as the error; opening the list is not leaving. To make a choice necessary, use the function required; always write message in the language of the UI.',
  ),
};

/** Two options with one value could not be told apart. The published JSON cannot say this. */
const areDifferent = ({ options }: { options: readonly { value: string }[] }) => new Set(options.map(({ value }) => value)).size === options.length;
const DIFFERENT = 'every option needs a value of its own';
const OPTIONS = 'The options, in the order they are shown.';

export const SelectApi = component(
  'Select',
  z
    .object({
      ...selectProperties,
      value: describe(
        DynamicString,
        'The value of the chosen option. Always write a path, like { "@path": "/year" }: what the user chooses is written there. It is sent only when an action has the same path in its context.',
      ),
      options: z.array(singleOption).min(1).describe(OPTIONS),
    })
    .strict()
    .refine((p) => hasPath(p.value), needsPath('value'))
    .refine(areDifferent, DIFFERENT),
);

export const MultiSelectApi = component(
  'MultiSelect',
  z
    .object({
      ...selectProperties,
      value: describe(
        DynamicStringList,
        'The values of the chosen options, as a list. Always write a path, like { "@path": "/fields" }: what the user chooses is written there. It is sent only when an action has the same path in its context.',
      ),
      options: z.array(listOption).min(1).describe(OPTIONS),
      separator: z.string().describe('Between the names of the chosen options in the field. It defaults to the Japanese comma; in an English UI write ", ".').optional(),
    })
    .strict()
    .refine((p) => hasPath(p.value), needsPath('value'))
    .refine(areDifferent, DIFFERENT),
);
