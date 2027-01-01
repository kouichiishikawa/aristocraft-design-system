import { CommonSchemas } from '@a2ui/web_core/v1_0';
import { z } from 'zod';
import { checks, needsPath } from './choice-schemas';
import { hasPath } from './field-schemas';
import { buttonSize } from './schemas';
import { component, describe } from './usage';

// The name of DateTimeInput and its value, enableDate, enableTime, min, max and label are those of the Basic Catalog of
// A2UI, so that an agent that knows it writes it the same way. The rest is of Aristocraft. The rules are those of schemas.ts.
const { DynamicBoolean, DynamicString, DynamicStringList } = CommonSchemas;

/** The same in both fields. */
const dateProperties = {
  min: describe(DynamicString, 'The first day that can be chosen, as YYYY-MM-DD.').optional(),
  max: describe(DynamicString, 'The last day that can be chosen, as YYYY-MM-DD.').optional(),
  unavailableDates: describe(
    DynamicStringList,
    'Days between min and max that cannot be chosen, such as holidays or booked days, each as YYYY-MM-DD. They have a line through them, and typing one is an error. Say in description why days are closed.',
  ).optional(),
  locale: z
    .enum(['ja-JP', 'en-US', 'en-GB'])
    .describe('How dates are written, and the language of the calendar and its own errors. Defaults to ja-JP. In an English UI always write en-US or en-GB.')
    .optional(),
  firstDayOfWeek: z.number().int().min(0).max(6).describe('The first day of the week: 0 is Sunday, 1 is Monday. Defaults to 0.').optional(),
  hideLabel: z.boolean().describe('true to hide the label from the screen. Screen readers still read it. Only for a field on its own.').optional(),
  description: describe(DynamicString, 'Help shown below the field, such as which days are closed. An error takes its place.').optional(),
  disabled: describe(DynamicBoolean, 'true while the field is not needed. It cannot be focused. To show what cannot be changed, use readOnly.').optional(),
  readOnly: describe(DynamicBoolean, 'true to show what can be read and copied but not changed.').optional(),
  size: describe(buttonSize, 'The height: 32, 40 or 48px. Defaults to md. Use the same size as the fields and buttons next to it.').optional(),
};

export const DateTimeInputApi = component(
  'DateTimeInput',
  z
    .object({
      ...dateProperties,
      value: describe(
        DynamicString,
        'The chosen day as YYYY-MM-DD, like 2027-01-15, or with enableTime the day and the time as YYYY-MM-DDTHH:mm, like 2027-01-15T13:00, without seconds and time zone. An empty string for none. Always write a path, like { "@path": "/date" }: what the user enters is written there. It is sent only when an action has the same path in its context.',
      ),
      enableDate: z.literal(true).describe('The date can always be chosen. Leave it out, or write true.').optional(),
      enableTime: z.boolean().describe('true to choose a time too, from a list next to the date, such as when to publish. Then value holds both, or is empty while one of them is missing. It is the time at the place the screen is about: name it in description when the user may be elsewhere. For one of a few free times, use AppointmentInput.').optional(),
      min: describe(DynamicString, 'The first day that can be chosen, as YYYY-MM-DD. With enableTime it may have a time, as YYYY-MM-DDTHH:mm.').optional(),
      max: describe(DynamicString, 'The last day that can be chosen, in the same way as min.').optional(),
      timeStep: z.number().int().min(1).max(720).describe('Only with enableTime: the minutes between the times in the list. Defaults to 30.').optional(),
      label: describe(DynamicString, 'The name of the field, shown above it. Always write it, even with hideLabel. The * of a required field is added by itself.'),
      error: describe(
        DynamicString,
        'The text of an error found by the app, such as after submit. Say what to do, like 「予約日を入力してください。」 (enter a date) in a Japanese UI. Empty or left out means no error. The field itself tells about a day that does not exist or cannot be chosen, before this one.',
      ).optional(),
      required: z
        .boolean()
        .describe('true when the user must enter a day. It shows a red * and tells screen readers, but does not check the value; add a required rule to @checks for that.')
        .optional(),
      '@checks': checks(
        'A list of conditions on the value. After the user leaves the field, the message of the first one that fails is shown as the error; opening the calendar is not leaving. Only required is needed: the field checks the date, a missing half, min, max and unavailableDates by itself. Always write message in the language of the UI.',
      ),
    })
    .strict()
    .refine((p) => hasPath(p.value), needsPath('value'))
    .refine((p) => p.enableTime || p.timeStep === undefined, 'timeStep needs enableTime: true'),
);

const { unavailableDates: _, ...appointmentProperties } = dateProperties;

/** Not in the Basic Catalog. The free times are data, so that the app can change them while the screen is open. */
export const AppointmentInputApi = component(
  'AppointmentInput',
  z
    .object({
      ...appointmentProperties,
      value: describe(
        DynamicString,
        'The chosen day and time as YYYY-MM-DDTHH:mm, like 2027-01-15T13:00, or an empty string for none. Always write a path, like { "@path": "/visit" }: what the user chooses is written there. It is sent only when an action has the same path in its context.',
      ),
      freeTimes: describe(
        DynamicStringList,
        'Every time that can be chosen, each as YYYY-MM-DDTHH:mm, at the place of the appointment. Use a path, so that they can change while the screen is open. A day with no time here or in takenTimes cannot be chosen. An empty list means that nothing is free: while the times are still being looked up, leave the path out of the data. To change a booking, also write its present time here.',
      ),
      takenTimes: describe(DynamicStringList, 'Times that are shown with a line through them and cannot be chosen, in the same form. Leave it out when nobody needs to see them.').optional(),
      inline: z.boolean().describe('true to put the calendar on the page instead of opening it from a field, where the appointment is the main thing on the screen. A press on a time is then the choice. Do not write size or readOnly with it.').optional(),
      label: describe(DynamicString, 'The name of the appointment, such as 「来店の日時」, shown above it. Always write it, even with hideLabel. The * of a required field is added by itself.'),
      error: describe(DynamicString, 'The text of an error found by the app, such as a time that was taken in the meantime: 「この時間は埋まりました。ほかの時間を選んでください。」. Empty or left out means no error.').optional(),
      required: z
        .boolean()
        .describe('true when the user must choose a time. It shows a red * and tells screen readers, but does not check the value; add a required rule to @checks for that.')
        .optional(),
      '@checks': checks('A list of conditions on the value. After the user leaves the field, the message of the first one that fails is shown as the error; opening the calendar is not leaving. Only required is needed. Always write message in the language of the UI.'),
    })
    .strict()
    .refine((p) => hasPath(p.value), needsPath('value'))
    .refine((p) => !p.inline || (p.size === undefined && p.readOnly === undefined), 'inline takes no size and no readOnly'),
);

const { unavailableDates: _closed, firstDayOfWeek: _first, ...knownDateProperties } = dateProperties;

/** Not in the Basic Catalog. It has no calendar, so it takes no closed days, no first day of the week and no time. */
export const KnownDateInputApi = component(
  'KnownDateInput',
  z
    .object({
      ...knownDateProperties,
      value: describe(
        DynamicString,
        'The day as YYYY-MM-DD, like 1990-04-12, or an empty string for none. Always write a path, like { "@path": "/birthday" }: what the user enters is written there. It is empty while a part is missing or there is no such day. It is sent only when an action has the same path in its context.',
      ),
      min: describe(DynamicString, 'The first day that can be entered, as YYYY-MM-DD.').optional(),
      max: describe(DynamicString, 'The last day that can be entered, as YYYY-MM-DD. For a birthday, write today.').optional(),
      locale: z
        .enum(['ja-JP', 'en-US', 'en-GB'])
        .describe('The order and the names of the three boxes, and the language of its own errors: year, month, day in ja-JP, month first in en-US, day first in en-GB. Defaults to ja-JP. In an English UI always write en-US or en-GB.')
        .optional(),
      ownBirthday: z.boolean().describe('true only when it asks for the birthday of the user, and not of a child or a guest: the browser can then fill it in.').optional(),
      label: describe(DynamicString, 'The name of the day, such as 「生年月日」, shown above the boxes. Always write it, even with hideLabel. The * of a required field is added by itself.'),
      description: describe(DynamicString, 'Help shown below the boxes, such as an example: 「例: 1990年4月12日」. An error takes its place.').optional(),
      error: describe(
        DynamicString,
        'The text of an error found by the app, such as after submit. There is one for the three boxes. Empty or left out means no error. The field itself tells about a missing part, a day that does not exist, min and max, before this one.',
      ).optional(),
      required: z
        .boolean()
        .describe('true when the user must enter the day. It shows a red * and tells screen readers, but does not check the value; add a required rule to @checks for that.')
        .optional(),
      '@checks': checks(
        'A list of conditions on the value. After the user leaves the three boxes, the message of the first one that fails is shown as the error. Only required is needed. Always write message in the language of the UI.',
      ),
    })
    .strict()
    .refine((p) => hasPath(p.value), needsPath('value')),
);

/** Not in the Basic Catalog: `value` there is one day. The two days have a path each, so that an action can send them by name. */
export const DateRangeInputApi = component(
  'DateRangeInput',
  z
    .object({
      ...dateProperties,
      start: describe(
        DynamicString,
        'The first day as YYYY-MM-DD, or an empty string for none. Always write a path, like { "@path": "/start" }: what the user enters is written there. It is sent only when an action has the same path in its context.',
      ),
      end: describe(DynamicString, 'The last day, in the same way and with a path of its own. Both days are filled or both are empty: the field never writes only one.'),
      label: describe(DynamicString, 'The name of the period, such as 「宿泊する日」, shown above it. Always write it, even with hideLabel. The * of a required field is added by itself.'),
      allowUnavailableInside: z
        .boolean()
        .describe('true when a period may go over days in unavailableDates, such as a leave over a holiday. Leave it out for a stay, where every day has to be free. The first and the last day can never be one of them.')
        .optional(),
      presets: z
        .array(
          z
            .object({
              label: describe(DynamicString, 'The name of the period, such as 「過去7日」.'),
              start: describe(DynamicString, 'Its first day, as YYYY-MM-DD.'),
              end: describe(DynamicString, 'Its last day, as YYYY-MM-DD.'),
            })
            .strict(),
        )
        .min(1)
        .describe('Periods to choose with one press, shown above the calendar. Up to about four, for a filter such as sales by period.')
        .optional(),
      countLabel: z
        .string()
        .refine((text) => /\{(nights|days)\}/.test(text), 'countLabel needs {nights} or {days}')
        .describe('How the length is written next to the chosen days: {nights} and {days} become numbers, like 「{nights}泊」 for a stay and 「{days}日間」 for an event. It is only filled in, so in an English UI write 「Nights: {nights}」 and not 「{nights} nights」. Leave it out when the length does not matter.')
        .optional(),
      error: describe(
        DynamicString,
        'The text of an error found by the app, such as after submit. There is one for both days. Empty or left out means no error. The field itself tells about a missing second day, an end before the start and days that cannot be chosen, before this one.',
      ).optional(),
      required: z
        .boolean()
        .describe('true when the user must enter a period. It shows a red * and tells screen readers, but does not check the value; add a required rule to @checks for that.')
        .optional(),
      '@checks': checks(
        'A list of conditions on the period. After the user leaves the field, the message of the first one that fails is shown as the error; opening the calendar is not leaving. Only required on the path of start is needed. Always write message in the language of the UI.',
      ),
    })
    .strict()
    .refine((p) => hasPath(p.start) && hasPath(p.end), needsPath('start and end each')),
);
