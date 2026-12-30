import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { HEADING_LEVELS } from './components/Text';
import { component, describe } from './usage';

// The rules are the same as in schemas.ts. The buttons are data and not components, so that their size and look are always
// those of docs/components/banner.md, and there are never more than two.
const { Action, DynamicString } = CommonSchemas;

const button = z
  .object({
    label: describe(DynamicString, 'The text of the button. Say what happens when it is pressed, like 「カードを変える」 (change the card).'),
    action: describe(Action, 'The action sent to the app when the button is pressed. The banner stays; when the matter is settled, take it out.'),
  })
  .strict();

export const BannerApi = component(
  'Banner',
  z
    .object({
      status: z
        .enum(['info', 'success', 'warning', 'error', 'neutral'])
        .describe('The kind, which decides the icon and the color. info is news, success is something done, warning is something that will be a problem if left, error is something that failed or must be fixed, and neutral is a note without weight. Defaults to info.')
        .optional(),
      statusLabel: describe(
        DynamicString,
        'The kind in one word, in the language of the UI, like 「お知らせ」 (news), 「完了」 (done), 「注意」 (warning) or 「エラー」 (error). Not shown; screen readers read it before the text, because they do not see the color. Always write it.',
      ),
      title: describe(DynamicString, 'What it is about, in a few words. Leave it out when one sentence says everything.').optional(),
      headingLevel: z.enum(HEADING_LEVELS).exclude(['h1']).describe('The level of the title, when the banner stays and is a part of the structure of the screen. Leave it out for one that appears later. It does not change the look.').optional(),
      text: describe(DynamicString, 'What happened, and what the user can do about it, in one or two sentences. It is never cut. While the data holds no text, the banner is not shown.'),
      actions: z.array(button).min(1).max(2).describe('One or two buttons for what the user can do about it. The main one comes first.').optional(),
      closeAction: describe(
        Action,
        'The action sent to the app after the user has closed the banner. Writing it adds the × button; always together with closeLabel. The banner goes away by itself. Do not write it on a warning or an error that the user has to act on.',
      ).optional(),
      closeLabel: describe(DynamicString, 'The name of the × button for screen readers, like 「閉じる」 (close). Always together with closeAction.').optional(),
      announce: z.boolean().describe('true for a banner that appears after something the user did, so that a screen reader reads it when it appears: an error at once, the others at the next pause. Leave it out for one that is there from the start.').optional(),
    })
    .strict()
    // The published JSON cannot say these; the processor checks them.
    .refine((p) => (p.closeAction === undefined) === (p.closeLabel === undefined), 'closeAction and closeLabel go together')
    .refine((p) => p.headingLevel === undefined || p.title !== undefined, 'headingLevel needs a title'),
);
