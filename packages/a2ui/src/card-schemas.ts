import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { HEADING_LEVELS } from './components/Text';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. The picture is data and not a child component (docs/adr/0005-a2ui-catalog.md §3).
const { ChildList, DynamicString } = CommonSchemas;

export const CardApi = component(
  'Card',
  z
    .object({
      title: describe(DynamicString, 'The name of the work or the piece. With href it is the text of the link.'),
      headingLevel: z.enum(HEADING_LEVELS).exclude(['h1']).describe('The level of the title, following the order of the structure of the screen. Defaults to h3. It does not change the look.').optional(),
      href: describe(DynamicString, 'Where it goes. The whole card becomes the link. Only https://, http://, mailto: and places in the site that start with /, # or ? become a link. Leave it out when there is nowhere to go; the card then does not react.').optional(),
      media: z
        .object({
          src: describe(DynamicString, 'The address of the picture. Only https://, http:// and paths in the site that start with / are used; otherwise the place of the picture stays grey. Use only an address you were given.'),
          alt: describe(DynamicString, 'What the picture shows, for screen readers. Write "" when it only decorates the title.'),
        })
        .strict()
        .describe('The picture. It is cropped to fill its place. With variant cover, do not use a picture that is nearly white: the white text on it cannot be read.'),
      variant: z
        .enum(['plain', 'outlined', 'elevated', 'cover'])
        .describe('The look. plain has no frame, outlined has a line, elevated has a shadow, and cover puts the text on the picture. Defaults to plain. Use the same one for all cards of a list.')
        .optional(),
      children: describe(ChildList, 'The ids of the components under the title, such as one Text with variant body-sm. Keep it to a sentence or two.').optional(),
      footer: describe(ChildList, 'The ids of the components in the last row, such as a Text with variant label-sm for the year, Tag, or an IconButton with an action. They are pressed separately from the card.').optional(),
      top: describe(ChildList, 'The ids of the components over the top of the picture, such as an Avatar with a name. Only with variant cover.').optional(),
      orientation: z
        .enum(['auto', 'vertical', 'horizontal'])
        .describe('auto puts the picture and the text side by side when the card is 480px wide or more. Defaults to auto. With cover it only changes the ratio: 3:4 or 16:9.')
        .optional(),
      ratio: z.enum(['4/3', '16/9', '1/1']).describe('The ratio of the picture. Defaults to 4/3. Use 1/1 for the cover of a record. Not with variant cover.').optional(),
    })
    .strict()
    // The published JSON cannot say this; the processor checks it.
    .refine((p) => p.top === undefined || p.variant === 'cover', 'top needs variant cover')
    .refine((p) => p.ratio === undefined || p.variant !== 'cover', 'ratio does not go with variant cover'),
);
