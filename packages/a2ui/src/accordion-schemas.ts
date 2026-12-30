import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { needsPath } from './choice-schemas';
import { HEADING_LEVELS } from './components/Text';
import { hasPath } from './field-schemas';
import { icon } from './schemas';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. `defaultValue` is left out of the props of Accordion: what is in the data at the
// path of `value` is open at first.
const { ComponentId, DynamicBoolean, DynamicString, DynamicStringList } = CommonSchemas;

const item = z
  .object({
    value: z.string().min(1).describe('What identifies this item. Different for every item, and not shown.'),
    title: describe(DynamicString, 'The text that is always shown: a question, or the name of what is inside. A long one wraps.'),
    content: describe(ComponentId, 'The id of the component shown below the title while this item is open. For more than one component, use a Stack. Not another Accordion.'),
    description: describe(DynamicString, 'A second line under the title. Only when the title alone does not say what is inside.').optional(),
    detail: describe(DynamicString, 'A few words at the right, such as the value that is set now, like 「日本語」 (Japanese) for a language.').optional(),
    icon: icon.describe('The name of the icon before the title. Give one to all items or to none.').optional(),
    disabled: describe(DynamicBoolean, 'true while this item can be neither opened nor closed. It stays on the screen. Leave out an item that will never be used.').optional(),
  })
  .strict();

export const AccordionApi = component(
  'Accordion',
  z
    .object({
      items: z.array(item).min(1).describe('The items, in the order they are shown. One is enough.'),
      value: describe(
        DynamicStringList,
        'The values of the open items, as a list. Leave it out in most cases; everything is then closed at first. To open some at first, or to know which are open, write a path, like { "@path": "/open" }: what is in the data there is open, and what the user opens and closes is written there.',
      ).optional(),
      multiple: z.boolean().describe('Defaults to true: any number can be open. false to close the open item when another one opens, only when just one is needed at a time.').optional(),
      headingLevel: z.enum(HEADING_LEVELS).exclude(['h1']).describe('The level of the titles, following the order of the structure of the screen. Defaults to h3. It does not change the look.').optional(),
    })
    .strict()
    // The published JSON cannot say these; the processor checks them.
    .refine((p) => p.value === undefined || hasPath(p.value), needsPath('value'))
    .refine(({ items }) => new Set(items.map(({ value }) => value)).size === items.length, 'every item needs a value of its own')
    .refine(({ items }) => items.every((i) => i.icon) || items.every((i) => !i.icon), 'give an icon to all items or to none'),
);
