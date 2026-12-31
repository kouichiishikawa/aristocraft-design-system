/** Every word that the picker shows or that is only read aloud. The dates in them are already written out. */
export interface DatePickerWords {
  /** One word for each part of the placeholder, e.g. `年/月/日`. */
  year: string;
  month: string;
  day: string;
  /** The button in the field, before and after a day is chosen. */
  open: string;
  change: (date: string) => string;
  /** The name of the calendar, and the title of the sheet on a phone. */
  title: (label: string) => string;
  close: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  /** Read after the month and the year at the top of the calendar: what a press does. */
  toMonths: string;
  toDays: string;
  /** The errors for what was typed. `example` is written the way the field wants it. */
  unreadable: (example: string) => string;
  noSuchDay: (monthDay: string) => string;
  beforeMin: (min: string) => string;
  afterMax: (max: string) => string;
  unavailable: (monthDay: string) => string;
}

const ja: DatePickerWords = {
  year: '年', month: '月', day: '日',
  open: 'カレンダーを開く',
  change: (date) => `日付を変更、${date}`,
  title: (label) => `${label}を選ぶ`,
  close: '閉じる',
  previousMonth: '前の月', nextMonth: '次の月', previousYear: '前の年', nextYear: '次の年',
  toMonths: '、月を選ぶ', toDays: '、日を選ぶ',
  unreadable: (example) => `日付を「${example}」の形で入力してください。`,
  noSuchDay: (monthDay) => `${monthDay}はありません。日付を確認してください。`,
  beforeMin: (min) => `${min}以降の日付を入力してください。`,
  afterMax: (max) => `${max}以前の日付を入力してください。`,
  unavailable: (monthDay) => `${monthDay}は選べません。ほかの日付を入力してください。`,
};

const en: DatePickerWords = {
  year: 'YYYY', month: 'MM', day: 'DD',
  open: 'Open calendar',
  change: (date) => `Change date, ${date}`,
  title: (label) => `${label}: choose a date`,
  close: 'Close',
  previousMonth: 'Previous month', nextMonth: 'Next month', previousYear: 'Previous year', nextYear: 'Next year',
  toMonths: ', choose a month', toDays: ', choose a day',
  unreadable: (example) => `Enter the date like “${example}”.`,
  noSuchDay: (monthDay) => `${monthDay} does not exist. Check the date.`,
  beforeMin: (min) => `Enter ${min} or a later date.`,
  afterMax: (max) => `Enter ${max} or an earlier date.`,
  unavailable: (monthDay) => `${monthDay} is not available. Enter another date.`,
};

/** Japanese for `ja`, English for every other language. */
export const wordsOf = (locale: string, own?: Partial<DatePickerWords>): DatePickerWords => ({ ...(/^ja\b/i.test(locale) ? ja : en), ...own });
