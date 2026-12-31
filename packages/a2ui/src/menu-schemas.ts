import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { buttonSize, icon } from './schemas';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. The button is a part of the Menu: a message cannot connect it to another component.
const { Action, DynamicBoolean, DynamicString } = CommonSchemas;

/** Also the menus of a Table. */
export const menuItem = z
  .object({
    label: describe(DynamicString, 'What it does or where it goes, like 「複製する」 (duplicate) in a Japanese UI. A few words.'),
    action: describe(Action, 'The action sent to the app when the item is pressed. The menu closes by itself. Write either action or href.').optional(),
    href: describe(DynamicString, 'Where it goes. Only https://, http://, mailto: and places in the site that start with /, # or ? can be pressed. Write either action or href.').optional(),
    description: describe(DynamicString, 'A second line under the label. Only when the label alone does not say what happens.').optional(),
    icon: describe(icon, 'An icon before the label. Give one to every item of the menu or to none, so that the labels line up.').optional(),
    danger: z.boolean().describe('true for an action that cannot be undone, such as 「削除する」 (delete). It is red. Put it last with divider, and let the app ask before it does it.').optional(),
    disabled: describe(DynamicBoolean, 'true while it cannot be used now but the user should know that it exists. Say why in description. Leave out an item that is never usable. Not with href.').optional(),
    divider: z.boolean().describe('true for a line above the item. Not on the first one.').optional(),
    group: describe(DynamicString, 'A heading above the items. Neighboring items with the same group share it. Only in a long menu.').optional(),
  })
  .strict()
  // The published JSON cannot say these; the processor checks them.
  .refine((p) => (p.action === undefined) !== (p.href === undefined), 'an item needs either action or href')
  .refine((p) => p.action !== undefined || (p.danger === undefined && p.disabled === undefined), 'danger and disabled need action');

export const MenuApi = component(
  'Menu',
  z
    .object({
      label: describe(DynamicString, 'The text of the button that opens it, like 「操作」 (actions) in a Japanese UI. With iconOnly it is the name for screen readers and the tooltip; then say whose actions they are, like 「作品の操作」 (actions of the work).'),
      items: z.array(menuItem).min(1).describe('The items, the most used first. With only one or two, use Button instead.'),
      iconOnly: z.boolean().describe('true for a button with only "…", for example at the end of a row or in the corner of a card. Leave it out where the text fits.').optional(),
      variant: z.enum(['default', 'primary', 'secondary', 'tertiary']).describe('The look of the button, as in Button. Defaults to default, and with iconOnly to tertiary.').optional(),
      size: describe(buttonSize, 'The height of the button and of the items: 32, 40 or 48px. Defaults to md. Use the same size as the buttons next to it.').optional(),
      align: z.enum(['start', 'end']).describe('The edge of the button that the menu lines up with. Defaults to start. Use end for a button at the right of the screen.').optional(),
      disabled: describe(DynamicBoolean, 'true while the menu cannot be opened. Usually left out; disable the items instead, so that the user can see them.').optional(),
    })
    .strict()
    .refine((p) => !p.items[0]?.divider, 'the first item has no line above it'),
);
