import { spec } from '@a2ui/web_core';
import type { z } from 'zod';

/*
 * What the catalog tells an agent about choosing a component. The published JSON carries it as `description` and
 * `instructions`; nothing here changes what is rendered. The source of the content is docs/components/*.md.
 * It is in English. Japanese appears only as sample UI text inside 「」 (catalog.test.ts).
 */
interface Usage {
  /** One line. Also listed in `instructions` and in docs/a2ui.md §4 (catalog.test.ts compares them). */
  summary: string;
  use: string;
  avoid: string;
}

const USAGE = {
  Button: {
    summary: 'A button with a text label that starts an action, such as submit or save.',
    use: 'An action that makes something happen when pressed, where there is room to show its name as text.',
    avoid:
      'To only go to another page or site, use Link. With no room for text, use IconButton. Button in this catalog has no on/off state; for a setting, use Switch; for a toggle in a toolbar, pressed of IconButton; in a form, Checkbox.',
  },
  Icon: {
    summary: 'A display-only icon. It cannot be pressed.',
    use: 'Decoration next to text, or, with a label, a mark that carries meaning.',
    avoid: 'For an icon that can be pressed, use IconButton. For the logo of a service, use BrandIcon. For loading, use Spinner.',
  },
  BrandIcon: {
    summary: 'A display-only logo of a service. It cannot be pressed.',
    use: 'Showing the name of a service, such as GitHub or Spotify, by its logo.',
    avoid: 'If pressing the logo goes to a page of the service, use IconButton with brand and href.',
  },
  Spinner: {
    summary: 'A spinning mark that shows loading or processing.',
    use: 'While a part of the screen is loading.',
    avoid: 'While a pressed button is processing, use loading of Button or IconButton. For a result, such as done or failed, use Badge.',
  },
  Tag: {
    summary: 'A tag that shows a classification, such as the field of a work or the category of an article.',
    use: 'Showing the name of a classification briefly. With href it links to the page of the classification; with removeAction it can be removed.',
    avoid: 'For a status, such as published or failed, use Badge. Tag cannot be selected to filter a list.',
  },
  Badge: {
    summary: 'A mark that shows a status, such as published or failed, in words. It cannot be pressed.',
    use: 'Showing which status an item is in now.',
    avoid: 'For a classification, use Tag. For a count, use BadgeCount. For something that can be pressed, use Button or Link.',
  },
  BadgeCount: {
    summary: 'A small number that shows a count, such as unread items. It cannot be pressed.',
    use: 'Showing how many things need the attention of the user.',
    avoid: 'When the count is 0, leave the component out. For a status, use Badge.',
  },
  Avatar: {
    summary: 'A small image that stands for a person, a company, a project or a work. It cannot be pressed.',
    use: 'Showing who someone is, next to a name, a message or a comment. Marks can add whether they can be reached, or how many of their messages are unread.',
    avoid: 'For several people at once, use AvatarGroup. For the logo of a service, such as GitHub, use BrandIcon. To make a name go somewhere, put a Link next to it. For an image that is content, such as a picture of a work, it is too small.',
  },
  AvatarGroup: {
    summary: 'Several people as overlapping small images, with the rest as a number. It cannot be pressed.',
    use: 'Showing who takes part in something, where there is no room for a list of names.',
    avoid: 'For one person, or when each needs a status or a count, use Avatar. When the user must be able to read every name, use a Stack of Text.',
  },
  Link: {
    summary: 'A text link that goes to another page or an external site.',
    use: 'When pressing it takes the user to another place.',
    avoid: 'For an action, such as submitting, or opening and closing something, use Button. When the user cannot go there, use Text, not a link. Link has no disabled state.',
  },
  IconButton: {
    summary: 'A button with only an icon. With href it becomes a link.',
    use: 'Things that the icon alone makes clear, such as opening and closing a menu, closing, playing, or a link to social media.',
    avoid: 'Where text fits, use Button. For display only, use Icon or BrandIcon.',
  },
  Menu: {
    summary: 'A button that opens a list of actions and links.',
    use: 'When there are three or more actions on one thing, such as a work in a list, and most of them are used only now and then. The button is part of it, so do not add a Button for it.',
    avoid: 'For the one or two actions used most, use Button, where they can be seen. To choose a value, use Select. For the main pages of a site, use Link, so that they are always visible. An item cannot be turned on and off; use Switch for a setting.',
  },
  TextField: {
    summary: 'A field for one line of text, such as a name, an email address or a search.',
    use: 'When the user types a short text. Its label, help and error are part of it, so do not add a Text for them.',
    avoid: 'For text of more than one line, use TextArea. To only show a value, use Text. For an on/off choice, use Checkbox in a form and Switch for a setting. To choose from a list, use RadioGroup, CheckboxGroup, Select or MultiSelect. For a day or a day and a time, use DateTimeInput, for a birthday KnownDateInput, and for a period DateRangeInput.',
  },
  TextArea: {
    summary: 'A field for text of more than one line, such as an inquiry or a message in a chat.',
    use: 'When the user writes sentences. It grows with the text. With shape pill, minRows 1 and bottom, it is the input of a chat.',
    avoid: 'For a short text, use TextField.',
  },
  Checkbox: {
    summary: 'One box that is on or off, such as a consent.',
    use: 'A single yes or no in a form. The user can leave it off.',
    avoid: 'For two or more boxes about the same question, use CheckboxGroup. For a setting that takes effect at once, use Switch. For an action, use Button or IconButton.',
  },
  CheckboxGroup: {
    summary: 'A question with a list of boxes, where any number can be chosen.',
    use: 'When more than one answer is possible, such as the kinds of work the user needs. Its name, help and error are part of it, so do not add a Text for them.',
    avoid: 'When only one can be chosen, use RadioGroup. With about seven options or more, or little room, use MultiSelect. For a single consent, use Checkbox.',
  },
  RadioGroup: {
    summary: 'A question with a list of circles, where only one can be chosen.',
    use: 'When the options exclude each other and the user should see all of them, such as how to be contacted.',
    avoid: 'When more than one can be chosen, use CheckboxGroup. With about seven options or more, or little room, use Select. For a yes or no, use Checkbox. A chosen option cannot be taken back, so add one like 「どちらでも」 (either) if the user may not want to decide.',
  },
  Select: {
    summary: 'A field that opens a list, where only one can be chosen.',
    use: 'When there are about seven options or more, or little room, such as a year, a prefecture or the order of a list. Its name, help and error are part of it, so do not add a Text for them.',
    avoid: 'When a few options fit on the screen, use RadioGroup, which shows all of them at once. When more than one can be chosen, use MultiSelect. For free text, use TextField. A chosen option cannot be taken back, so add one like 「指定なし」 (any) if it is not required.',
  },
  MultiSelect: {
    summary: 'A field that opens a list with boxes, where any number can be chosen.',
    use: 'When there are about seven options or more, or little room, such as the fields to filter works by. The field shows the names of the chosen ones, cut with … when they do not fit.',
    avoid: 'When a few options fit on the screen, use CheckboxGroup, which shows all of them at once. When only one can be chosen, use Select.',
  },
  DateTimeInput: {
    summary: 'A field for one day, typed or chosen in a calendar, and with enableTime for a time too.',
    use: 'When the user enters a day that is near, or needs to see the weekdays or which days are open, such as a deadline or the day to publish. With enableTime, when any time of the day will do. Its name, help and error are part of it, so do not add a Text for them.',
    avoid:
      'To book one of the free times of a shop or a person, use AppointmentInput. For a time such as now or in an hour, use Select. For only a year and a month, use two Selects. For a day that the user knows by heart, such as a birthday, use KnownDateInput. For a day that is only shown, use Text. For a period, use DateRangeInput.',
  },
  KnownDateInput: {
    summary: 'A field for a day that the user knows by heart, such as a birthday, typed as year, month and day in three boxes.',
    use: 'When the user does not have to look for the day, and it is often far back: a birthday, or the day on a card or a contract. Its name, help and error are part of it, so do not add a Text for them.',
    avoid: 'For a day that is near, or where the weekday or the open days matter, use DateTimeInput, which has a calendar. For only a year and a month, use two Selects. For a day that is only shown, use Text.',
  },
  DateRangeInput: {
    summary: 'A field for a period: its first and last day, typed or chosen in one calendar.',
    use: 'When the user enters two days that belong together, such as a stay, an event of several days, or the period of a report. Its name, help and error are part of it, so do not add a Text for them.',
    avoid: 'For one day, use DateTimeInput. For two days that are chosen apart and may be far from each other, such as when a contract began and when it was cancelled, use two DateTimeInputs. For a period that is only shown, use Text. It takes no times.',
  },
  AppointmentInput: {
    summary: 'A field for an appointment: a day in a calendar, then one of its free times.',
    use: 'When the user books one of the times that are still free, such as a visit to a shop or a call. Write the free times in freeTimes. Its name, help and error are part of it, so do not add a Text for them.',
    avoid: 'When the user may name any time, such as when to publish, use DateTimeInput with enableTime. For a day without a time, use DateTimeInput. For two or three times in all, use RadioGroup. For an appointment that is only shown, use Text.',
  },
  SegmentedControl: {
    summary: 'Two to four options side by side in one control, where one is always chosen.',
    use: 'When the choice changes at once what is shown, such as the theme, the order of a short list, or a grid or a list.',
    avoid: 'For an answer in a form, use RadioGroup. With more than four options or long names, use Select. To go to another page, use Link. For a setting that is on or off, use Switch.',
  },
  Switch: {
    summary: 'A setting with its name at the left and an on/off switch at the right, which takes effect at once.',
    use: 'A setting that works as soon as it is pressed, without a save button, such as sound or notifications. It is as wide as its container, so several in a Stack line up as a list; put a Divider between them.',
    avoid: 'For an answer or a consent that is sent with a form, use Checkbox. To choose how something is shown from two or more names, such as a grid or a list, use SegmentedControl. For an action, use Button.',
  },
  Tabs: {
    summary: 'A row of names, where the content of the chosen one is shown below.',
    use: 'When one thing has a few contents of different kinds and one at a time is enough, such as an overview, files and members of a project.',
    avoid:
      'When the same content is shown in another way, such as a grid or a list, or when a value is chosen, use SegmentedControl. To go to another page, use Link. When the user needs to compare the contents or read them in order, put them below each other in a Stack with headings. Do not put Tabs in Tabs, and do not hide an error or a field that must be filled in behind a tab.',
  },
  Accordion: {
    summary: 'A list of titles in a box, where pressing a title opens and closes the content below it.',
    use: 'Content that only some people need, such as answers to common questions or detailed settings, where the titles alone let the user find the right one.',
    avoid:
      'For what everybody has to read, an error, or the main action, show it without hiding it. When one of a few contents is always shown, use Tabs. For a list where each item goes to a page, use Card or Link. Do not put it in a Card or in another Accordion.',
  },
  Banner: {
    summary: 'A box with a notice that stays until the user closes it or the matter is settled.',
    use: 'Something the user should know while using this screen, such as planned maintenance, a payment that failed, or how many fields must be fixed. Put it in the content, near what it is about; for the whole screen, above the content.',
    avoid:
      'For the error of one field, use the error of that field. For the status of one item in a list, use Badge. For a plain explanation, use Text. Do not use it to ask for a decision before something that cannot be undone. Show one in the same place; when there must be two, put the more serious one first.',
  },
  Card: {
    summary: 'A picture with a title and a short text, for a work or a piece of music in a list. With href the whole card is a link.',
    use: 'Showing works, articles or pieces of music in a list, each with its picture. Repeat it over the data with a Stack.',
    avoid: 'Without a picture, use a Stack of Text and Link. For a person, use Avatar. Do not put a Link or a second title in it; its title is the link.',
  },
  Table: {
    summary: 'Rows and columns, for reading many things of the same kind by the same items.',
    use: 'A list where the user looks at the same items of each thing, such as status, date and number, compares numbers, sorts, or selects several rows to do something with them.',
    avoid:
      'To show works by their pictures, use Card. For content that opens and closes, use Accordion. For names and values of one thing, or fewer than three rows with one or two items, use a Stack of Text. Do not put it in a Card, and do not use it to lay out a screen.',
  },
  Text: {
    summary: 'Text, such as headings and body text.',
    use: 'Headings, body text, and short text such as dates and notes.',
    avoid: 'For text that goes somewhere when pressed, use Link. For an action, use Button. For a status, use Badge.',
  },
  Divider: {
    summary: 'A thin line that separates things in a Stack.',
    use: 'Between the items of a list, or between groups of buttons in a row, where the gap alone does not separate them.',
    avoid: 'When a gap or a heading already separates them, leave it out. Do not put it before the first item or after the last one. It has no text in it.',
  },
  Stack: {
    summary: 'A container that lays out components in a column or a row with an even gap.',
    use: 'Laying out two or more components. Repeating the same component for each item in the data.',
    avoid: 'It cannot add a background, a border or padding. For a line between items, use Divider. It is not needed for a single component.',
  },
} satisfies Record<string, Usage>;

/**
 * A component of the catalog. Its description is the summary, then when to use it and when not to.
 * `toJson` of @a2ui/web_core 0.17.0 leaves out the description of a plain Zod schema. It writes the one of a schema
 * annotated with mixins, so the list is there on purpose, though empty. The annotation does not change validation.
 */
export function component<N extends keyof typeof USAGE, T extends z.ZodTypeAny>(name: N, schema: T) {
  const { summary, use, avoid } = USAGE[name];
  return { name, schema: spec(schema.describe(`${summary}\nWhen to use: ${use}\nWhen not to use: ${avoid}`) as T, { mixins: [] }) };
}

/**
 * Adds a description to a property. A2UI's common types carry a `REF:<ref>|<text>` description, from which it
 * recognizes the type and writes `$ref`; a plain `.describe()` would erase it, so only the text is replaced.
 */
export function describe<T extends z.ZodTypeAny>(schema: T, text: string): T {
  const ref = /^REF:[^|]*/.exec(schema.description ?? '')?.[0];
  return schema.describe(ref ? `${ref}|${text}` : text);
}

/** The rule of docs/components/README.md §2.2, decided on 2026-12-25. */
export const SUBMIT_RULE =
  'Do not put @checks on the Button or IconButton that submits a form; put them on the input fields. Do not disable submit; after it is pressed, say in text what is missing.';

/** The `instructions` of the catalog: every component in one line, and the rules that span components. */
export const INSTRUCTIONS = `## Components

${Object.entries(USAGE).map(([name, { summary }]) => `- ${name}: ${summary}`).join('\n')}

## Choosing a component

- For an action, use Button; to go to another place, use Link. For either with only an icon, use IconButton.
- For three or more actions on one thing that are used only now and then, use Menu. Keep the main action outside it, as a Button.
- For a classification, use Tag; for a status, Badge; for a count, BadgeCount.
- For a notice about the screen, use Banner; for the error of one field, the error of that field.
- For one person, use Avatar; for several at once, AvatarGroup. Next to the same name as text, set skipName of Avatar.
- Use only one primary Button per screen.
- ${SUBMIT_RULE}
- For a work, an article or a piece of music with a picture, use Card.
- For many things of the same kind that are read by the same items, use Table. Put the main action for all of them above it, as a Button.
- For one line of text from the user, use TextField; for more, TextArea.
- To let the user choose, use RadioGroup for one of several, CheckboxGroup for any number, and Checkbox for one yes or no. With about seven options or more, or little room, use Select for one and MultiSelect for any number.
- For one day, use DateTimeInput, with enableTime for a time too; for a birthday or another day that the user knows by heart, KnownDateInput; for one of the free times of a shop or a person, AppointmentInput; for a first and a last day that belong together, DateRangeInput.
- To switch at once how something is shown, use SegmentedControl. It is not an answer in a form.
- To show one of a few contents in the same place, use Tabs. Do not put Tabs and SegmentedControl right next to each other: they look alike.
- For content that only some people need, use Accordion. Do not hide what everybody has to read in it.
- For a setting that is on or off and takes effect at once, use Switch; for a yes or no that is sent with a form, Checkbox.

## Composing a screen

- Rendering starts from the component whose id is root. Do not nest components; connect them by listing their ids in children of Stack.
- For a heading, set its level with headingLevel of Text and its look with variant.
`;
