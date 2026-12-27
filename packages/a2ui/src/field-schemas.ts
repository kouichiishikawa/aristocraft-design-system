import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { buttonSize } from './schemas';
import { component, describe } from './usage';

// The schemas of the fields the user types in. The rules are the same as in schemas.ts.
const { ChildList, DynamicBoolean, DynamicString } = CommonSchemas;

// TextField and TextArea share everything but the line they are written on.
export const fieldShape = z.enum(['rounded', 'pill']);
const fieldProperties = {
  label: describe(DynamicString, 'The name of the field, shown above it. Always write it, even with hideLabel. The * of a required field is added by itself.'),
  value: describe(
    DynamicString,
    'The text in the field. Always write a path, like { "@path": "/email" }: what the user types is written there. It is sent only when an action has the same path in its context.',
  ),
  hideLabel: z.boolean().describe('true to hide the label from the screen. Screen readers still read it. Only for a field on its own, such as search or a chat.').optional(),
  description: describe(
    DynamicString,
    'Help shown below the field, such as what the value is used for. An error takes its place.',
  ).optional(),
  placeholder: describe(DynamicString, 'An example shown while the field is empty. Do not put the name of the field or a needed instruction here; it is gone once the user types.').optional(),
  error: describe(
    DynamicString,
    'The text of an error found by the app, such as after submit. Say how to fix the value, like 「メールアドレスを入力してください。」 (enter an email address) in a Japanese UI. Empty or left out means no error. It is shown before an error of @checks.',
  ).optional(),
  required: z
    .boolean()
    .describe('true for a field that must be filled in. It shows a red * and tells screen readers, but does not check the value; add a required rule to @checks for that. Put a line like 「* は必須の項目」 (* Required field) at the start of the form.')
    .optional(),
  disabled: describe(
    DynamicBoolean,
    'true while the field is not needed, such as until another field is filled in. It cannot be focused. To show a value that cannot be changed, use readOnly.',
  ).optional(),
  readOnly: describe(DynamicBoolean, 'true to show a value that can be read and copied but not changed.').optional(),
  maxLength: z.number().int().positive().describe('The largest number of characters. More cannot be typed. Say it in description too.').optional(),
  showCount: z.boolean().describe('true to show the number of characters, like 18 / 1000. It needs maxLength.').optional(),
  '@checks': describe(
    CommonSchemas.Checkable.shape['@checks'].unwrap(),
    'A list of conditions on the value. After the user leaves the field, the message of the first one that fails is shown as the error. The functions are required, email, length, numeric and regex; always write message in the language of the UI.',
  ).optional(),
};
/** What the user enters has nowhere to go without a path, so it would be lost without a sign. The published JSON cannot say this. */
export const hasPath = (value: unknown) => typeof value === 'object' && value !== null && '@path' in value;
const NEEDS_PATH = 'value needs a path: { "@path": "/…" }';

export const TextFieldApi = component(
  'TextField',
  z
    .object({
      ...fieldProperties,
      type: z
        .enum(['text', 'email', 'tel', 'url', 'search', 'password'])
        .describe('The kind of text. It changes the keyboard on a phone and what the browser fills in, but does not check the value. Defaults to text.')
        .optional(),
      size: describe(buttonSize, 'The height: 32, 40 or 48px. Defaults to md. Use the same size as the buttons next to it.').optional(),
      shape: describe(fieldShape, 'The shape of the corners. Defaults to rounded, for forms. pill has semicircular ends, for a field on its own, such as search.').optional(),
      before: describe(ChildList, 'The ids of components to put inside the field, before the text, such as an Icon of size sm or a Text with a unit.').optional(),
      after: describe(ChildList, 'The same, after the text. A Button or IconButton here has to be one size smaller than the field: sm in md, and md in lg. Put none in sm.').optional(),
      clearable: z.boolean().describe('true to show a × that empties the field while there is text. For search.').optional(),
      clearLabel: describe(
        DynamicString,
        'The name of the × for screen readers. It defaults to English, so in a Japanese UI write something like 「入力を消す」 (clear the text).',
      ).optional(),
    })
    .strict()
    .refine((p) => hasPath(p.value), NEEDS_PATH),
);

export const TextAreaApi = component(
  'TextArea',
  z
    .object({
      ...fieldProperties,
      shape: describe(fieldShape, 'The shape of the corners. Defaults to rounded, for forms. pill has larger corners, for a chat.').optional(),
      minRows: z.number().int().positive().describe('The number of lines it starts with. It grows with the text. Defaults to 3. Use 1 for a chat.').optional(),
      top: describe(ChildList, 'The ids of components to put inside the field, above the text, such as a Tag for each attached file.').optional(),
      bottom: describe(ChildList, 'The same, below the text. The first is on the left and the last on the right, such as an IconButton to attach a file and a Button to send. Use size sm.').optional(),
    })
    .strict()
    .refine((p) => hasPath(p.value), NEEDS_PATH),
);
