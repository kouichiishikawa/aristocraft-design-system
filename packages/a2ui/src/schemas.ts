import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { brands, type BrandName } from '@aristocraft/ui';
import { z } from 'zod';
import { STACK_DIRECTIONS, STACK_GAPS } from './components/Stack';
import { HEADING_LEVELS, TEXT_VARIANTS } from './components/Text';
import { icons, type IconName } from './icons';
import { component, describe, SUBMIT_RULE } from './usage';

/*
 * Rules (docs/adr/0005-a2ui-catalog.md §2): names and values follow the props of @aristocraft/ui, looks are fixed
 * with z.enum, only values that change with data are Dynamic*, and every schema is strict.
 * Every component and property has a description of its own (catalog.test.ts), written with `component` and `describe`.
 */
const keysOf = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as [K, ...K[]];

const { Action, ChildList, DynamicBoolean, DynamicNumber, DynamicString } = CommonSchemas;

// Properties that mean the same in more than one component.
const icon = z.enum(keysOf<IconName>(icons)).describe('The name of the icon.');
const brand = z.enum(keysOf<BrandName>(brands)).describe('The name of the service.');
const iconBefore = describe(icon, 'A decorative icon before the text. Screen readers skip it. Leave it out if the text alone is enough.');
const glyphSize = z
  .enum(['xs', 'sm', 'md', 'lg', 'xl', 'xxl'])
  .describe('The size: 12, 16, 20, 24, 32 or 48px. Defaults to lg.');
const labelSize = z.enum(['sm', 'md']).describe('The size. Defaults to md. Use sm in dense places, such as a table.');
const buttonVariant = z.enum(['default', 'primary', 'secondary', 'tertiary', 'danger']);
const buttonSize = z
  .enum(['sm', 'md', 'lg'])
  .describe('The height: 32, 40 or 48px. Defaults to md. Use lg for main actions on a phone, and sm in dense places, such as a table or a toolbar.');
const loading = describe(
  DynamicBoolean,
  'Whether the button is processing. Keep it true from submit until the result arrives, to prevent submitting twice. The button cannot be pressed meanwhile.',
);
const disabled = describe(
  DynamicBoolean,
  'Whether the button cannot be pressed. Set it to true only when the reason is clear from the surroundings, like "Previous" (「前へ」 in a Japanese UI) on the first page. Do not disable the submit of a form.',
);
const checks = describe(
  CommonSchemas.Checkable.shape['@checks'].unwrap(),
  `A list of conditions. The button cannot be pressed while any of them fails. message is not shown on the screen, so use this only when the reason the button cannot be pressed is clear from the surroundings. ${SUBMIT_RULE}`,
);
const HREF_RULE = 'Only https://, http://, mailto: and places in the site that start with /, # or ? become a link.';
const HREF = `Where it goes. ${HREF_RULE}`;
const EXTERNAL = 'true to open an external site in a new tab. Leave it out for a place in the same site.';
const EXTERNAL_LABEL =
  'Text that screen readers say after the name when external is true. Not shown on the screen. It defaults to English, so in a Japanese UI write something like 「（新しいタブで開く）」 (opens in a new tab).';
const href = describe(DynamicString, HREF);
const external = z.boolean().describe(EXTERNAL);
const externalLabel = describe(DynamicString, EXTERNAL_LABEL);

export const ButtonApi = component(
  'Button',
  z
    .object({
      label: describe(DynamicString, 'The text of the button. Say what happens when the button is pressed, like 「相談する」 (ask for a consultation) in a Japanese UI.'),
      action: describe(Action, 'The action sent to the app when the button is pressed.'),
      variant: buttonVariant
        .describe(
          'How much it stands out. primary is the most important action, only one per screen. secondary has a border; tertiary has no background. danger is for a destructive action, such as delete. Defaults to default.',
        )
        .optional(),
      size: buttonSize.optional(),
      shape: z.enum(['rounded', 'pill']).describe('The shape of the corners. Defaults to rounded. pill has semicircular ends.').optional(),
      iconBefore: describe(icon, 'A decorative icon before the text. Preferably put an icon on only one side, before or after.').optional(),
      iconAfter: describe(icon, 'A decorative icon after the text. Preferably put an icon on only one side, before or after.').optional(),
      fullWidth: z.boolean().describe('true to fill the width of the parent. Usually left out.').optional(),
      loading: loading.optional(),
      disabled: disabled.optional(),
      '@checks': checks.optional(),
    })
    .strict(),
);

export const IconApi = component(
  'Icon',
  z
    .object({
      icon,
      size: glyphSize.optional(),
      label: describe(
        DynamicString,
        'The name for screen readers. Write it when the icon alone carries the meaning. Leave it out for decoration that means the same as the text next to it.',
      ).optional(),
    })
    .strict(),
);

export const BrandIconApi = component(
  'BrandIcon',
  z
    .object({
      brand,
      size: glyphSize.optional(),
      label: describe(DynamicString, 'The name for screen readers. Defaults to the brand name, so it is usually left out.').optional(),
    })
    .strict(),
);

export const SpinnerApi = component(
  'Spinner',
  z
    .object({
      size: glyphSize.optional(),
      label: describe(
        DynamicString,
        'The text for screen readers. Not shown on the screen. Defaults to "Loading", so in a Japanese UI write something like 「読み込み中」 (loading).',
      ).optional(),
    })
    .strict(),
);

export const TagApi = component(
  'Tag',
  z
    .object({
      label: describe(DynamicString, 'The name of the classification.'),
      color: z
        .enum([
          'neutral', 'blue', 'sky', 'cyan', 'teal', 'green', 'lime',
          'amber', 'orange', 'red', 'pink', 'purple', 'violet',
        ])
        .describe('A color to tell classifications apart. Do not give it a meaning, such as red for failure. Defaults to neutral.')
        .optional(),
      size: labelSize.optional(),
      iconBefore: iconBefore.optional(),
      href: describe(href, `Where it goes, such as the page of the classification. ${HREF_RULE}`).optional(),
      removeAction: describe(
        Action,
        'The action sent to the app when × is pressed. Writing it shows the ×. Write it only for a classification that can be removed on the spot.',
      ).optional(),
      removeLabel: describe(
        DynamicString,
        'The name of the × for screen readers. It defaults to English, so in a Japanese UI write it with what is removed, like 「『音楽』を外す」 (remove "Music").',
      ).optional(),
    })
    .strict(),
);

export const BadgeApi = component(
  'Badge',
  z
    .object({
      label: describe(DynamicString, 'The text of the status. Color alone does not convey it, so always write it in words, like 「公開中」 (published) in a Japanese UI.'),
      status: z
        .enum(['neutral', 'success', 'warning', 'error', 'info'])
        .describe('The kind of status. It changes the color. Choose the one that fits the meaning of label. Defaults to neutral.')
        .optional(),
      emphasis: z.enum(['subtle', 'bold']).describe('The strength of the background. Defaults to subtle, which is light. bold gives a strong background.').optional(),
      size: labelSize.optional(),
      iconBefore: iconBefore.optional(),
    })
    .strict(),
);

export const BadgeCountApi = component(
  'BadgeCount',
  z
    .object({
      count: describe(DynamicNumber, 'The count. Write the actual number as it is. Above 99 it is shown as "99+".'),
      label: describe(DynamicString, 'What is counted, like 「未読のメッセージ」 (unread messages) in a Japanese UI. Only for screen readers; not shown on the screen.'),
    })
    .strict(),
);

export const LinkApi = component(
  'Link',
  z
    .object({
      label: describe(DynamicString, 'The text of the link. Use words that tell where it goes, not "here" (「こちら」 in a Japanese UI).'),
      href,
      variant: z
        .enum(['default', 'subtle', 'standalone'])
        .describe(
          'Choose by where it is placed. default is underlined, for body text. subtle has no underline, for a footer or around a date. standalone has an arrow, for a single "See details" (「詳しく見る」 in a Japanese UI) outside a paragraph. Defaults to default.',
        )
        .optional(),
      external: external.optional(),
      externalLabel: externalLabel.optional(),
    })
    .strict(),
);

export const IconButtonApi = component(
  'IconButton',
  z
    .object({
      label: describe(
        DynamicString,
        'The name for screen readers. Not shown on the screen. Write what it does or where it goes: like 「閉じる」 (close) in a Japanese UI for an action, or "GitHub" for a link. With pressed, write the name of the thing, like 「お気に入り」 (favorite) in a Japanese UI, and keep it the same for on and off.',
      ),
      icon: describe(icon, 'The name of the icon. Write exactly one of icon and brand.').optional(),
      brand: describe(brand, 'The name of the service whose logo is shown. Write exactly one of icon and brand.').optional(),
      action: describe(
        Action,
        'The action sent to the app when the button is pressed. Write exactly one of action and href: action for an action, href to go somewhere.',
      ).optional(),
      href: describe(
        href,
        `${HREF} Write exactly one of action and href. It cannot be combined with pressed, loading, disabled or @checks.`,
      ).optional(),
      variant: buttonVariant
        .describe('How much it stands out. The values mean the same as in Button. Defaults to tertiary, which has no background.')
        .optional(),
      size: describe(
        buttonSize,
        'The size of the box: 32, 40 or 48px. Defaults to md. When placing several in a row or a column, set gap of Stack to 200 or more for md and 400 or more for sm, so that the pressable areas do not overlap.',
      ).optional(),
      shape: z.enum(['rounded', 'circle']).describe('The shape of the box. Defaults to rounded.').optional(),
      pressed: describe(
        DynamicBoolean,
        'Whether the button is on. Write it only for a button that switches between on and off, such as favorite or mute. Do not write it for a button whose icon and name change, such as a menu that turns into × when open. Pressing it does not change the value by itself.',
      ).optional(),
      loading: loading.optional(),
      disabled: disabled.optional(),
      '@checks': checks.optional(),
      external: describe(external, `${EXTERNAL} Allowed only with href.`).optional(),
      externalLabel: describe(externalLabel, `${EXTERNAL_LABEL} Allowed only with href.`).optional(),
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
);

// TextField and TextArea share everything but the line they are written on.
const fieldShape = z.enum(['rounded', 'pill']);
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
/** Typed text has nowhere to go without a path, so it would be lost without a sign. The published JSON cannot say this. */
const hasPath = (p: { value?: unknown }) => typeof p.value === 'object' && p.value !== null && '@path' in p.value;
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
    .refine(hasPath, NEEDS_PATH),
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
    .refine(hasPath, NEEDS_PATH),
);

export const TextApi = component(
  'Text',
  z
    .object({
      text: describe(DynamicString, 'The text to show.'),
      variant: z
        .enum(TEXT_VARIANTS)
        .describe(
          'Sets only the look. display is a large heading, one per screen; heading is for headings, body for body text, label for short text, and label-mono for numbers, years and pieces of code. Defaults to body-md.',
        )
        .optional(),
      headingLevel: z
        .enum(HEADING_LEVELS)
        .describe('The level of the heading. Always write it for a heading, following the order of the structure of the screen. It does not change the look. Without it the text is a paragraph.')
        .optional(),
    })
    .strict(),
);

export const StackApi = component(
  'Stack',
  z
    .object({
      children: describe(ChildList, 'An array of the ids of the components to lay out. To repeat over data, write the path of the array and the id of the component.'),
      direction: z
        .enum(STACK_DIRECTIONS)
        .describe('The direction. Defaults to column, which is vertical. row is horizontal and wraps when it does not fit.')
        .optional(),
      gap: z
        .enum(STACK_GAPS)
        .describe('The gap. 100 is 4px. Defaults to 400 (16px). Use a smaller gap for things that are more closely related.')
        .optional(),
    })
    .strict(),
);
