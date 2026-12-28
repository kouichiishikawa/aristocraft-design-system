import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { icon, paletteColor } from './schemas';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. The people of AvatarGroup are data and not child components, like the options of
// CheckboxGroup: a circle, no marks and one size for all are then not something an agent can get wrong.
const { DynamicNumber, DynamicString } = CommonSchemas;

const person = {
  name: describe(DynamicString, 'The name of the person, company, project or work, such as 「青木 陽」 in a Japanese UI. Screen readers read it, and its initials are shown while there is no image. Do not shorten it.'),
  src: describe(
    DynamicString,
    'The address of the image. Only https://, http:// and paths in the site that start with / are used. Write it only when you were given one; without it, or when it cannot be loaded, the initials are shown.',
  ).optional(),
  color: describe(paletteColor, 'The background behind the initials. It carries no meaning. Defaults to neutral.').optional(),
  initials: describe(DynamicString, 'Replaces the initials made from name: up to 2 characters, 1 on xs. Usually left out.').optional(),
  icon: describe(icon, 'The name of an icon to show instead of the initials, for something that is not a person, such as a bot. Usually left out.').optional(),
};

export const AvatarApi = component(
  'Avatar',
  z
    .object({
      ...person,
      size: z.enum(['xs', 'sm', 'md', 'lg', 'xl', 'xxl']).describe('The size: 24, 32, 40, 48, 64 or 96px. Defaults to md.').optional(),
      shape: z.enum(['circle', 'rounded']).describe('circle for a person, rounded for a company, a project or a work. Defaults to circle.').optional(),
      skipName: z.boolean().describe('true when the same name is written as text right next to it, so that screen readers do not read it twice. Always write name all the same.').optional(),
      status: z.enum(['online', 'away', 'busy', 'offline']).describe('Whether the person can be reached now, as a mark at the lower right. Leave it out when it is not known. It cannot be combined with badgeIcon.').optional(),
      statusLabel: describe(DynamicString, 'The status in words, for screen readers. It defaults to English, so in a Japanese UI write something like 「取り込み中」 (busy).').optional(),
      badgeIcon: describe(icon, 'The name of a small icon at the lower right, such as a check for a verified account. Not shown on xs and sm. It cannot be combined with status.').optional(),
      badgeLabel: describe(DynamicString, 'What badgeIcon says, for screen readers, like 「確認済み」 (verified) in a Japanese UI. Write it whenever you write badgeIcon.').optional(),
      count: describe(DynamicNumber, 'A count at the upper right. Write the actual number: 0 shows nothing, and above 99 it is shown as "99+". Not shown on xs and sm. It needs countLabel.').optional(),
      countLabel: describe(DynamicString, 'What is counted, for screen readers, with {count} where the number goes, like 「未読{count}件」 ({count} unread) in a Japanese UI.').optional(),
    })
    .strict()
    // The published JSON cannot say this; the processor checks it.
    .refine((p) => p.status === undefined || p.badgeIcon === undefined, 'Give only one of status and badgeIcon')
    .refine((p) => p.count === undefined || p.countLabel !== undefined, 'count needs countLabel'),
);

export const AvatarGroupApi = component(
  'AvatarGroup',
  z
    .object({
      label: describe(DynamicString, 'What these people have in common, like 「参加者」 (participants) in a Japanese UI. Only for screen readers; not shown on the screen.'),
      people: z.array(z.object(person).strict()).describe('Everyone, in the order they are shown. Write all of them: the ones that do not fit in max become a number by themselves.'),
      max: z.number().int().min(1).describe('How many people to show before the rest becomes a number like "+3". Defaults to 4.').optional(),
      size: z.enum(['xs', 'sm', 'md', 'lg']).describe('The size: 24, 32, 40 or 48px. Defaults to md.').optional(),
      moreLabel: describe(DynamicString, 'The rest in words, for screen readers, with {count} where the number goes. It defaults to English, so in a Japanese UI write 「ほか{count}人」 ({count} more).').optional(),
    })
    .strict(),
);
