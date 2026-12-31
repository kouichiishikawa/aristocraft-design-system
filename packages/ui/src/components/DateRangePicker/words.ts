import { wordsOf, type DatePickerWords } from '../DatePicker/words';

/** The words of DatePicker, and those for two days. */
export interface DateRangePickerWords extends DatePickerWords {
  /** Between two days: `〜`. */
  to: string;
  /** The same as a sentence, for the name of the button: `…から…まで`. */
  fromTo: (start: string, end: string) => string;
  /** The names of the two inputs. */
  startOf: (label: string) => string;
  endOf: (label: string) => string;
  /** Read after a day in the calendar. */
  start: string;
  end: string;
  startAndEnd: string;
  inside: string;
  /** Only read aloud, after the first day is chosen. */
  chooseEnd: string;
  /** Around what `countLabel` gives: `（4泊）`. */
  count: (count: string) => string;
  clear: string;
  confirm: string;
  /** The errors of the two days together. */
  missingStart: string;
  missingEnd: string;
  wrongOrder: string;
  takenInside: (monthDay: string) => string;
}

const ja = {
  to: '〜',
  fromTo: (start: string, end: string) => `${start}から${end}まで`,
  startOf: (label: string) => `${label}、始まり`,
  endOf: (label: string) => `${label}、終わり`,
  start: '、始まりの日', end: '、終わりの日', startAndEnd: '、始まりと終わりの日', inside: '、期間の中',
  chooseEnd: '終わりの日を選んでください。',
  count: (count: string) => `（${count}）`,
  clear: '消す', confirm: '決定',
  missingStart: '始まりの日も入力してください。',
  missingEnd: '終わりの日も入力してください。',
  wrongOrder: '終わりは、始まりの日以降にしてください。',
  takenInside: (monthDay: string) => `間の${monthDay}が選べません。ほかの期間を入力してください。`,
};

const en: typeof ja & Pick<DatePickerWords, 'title' | 'change'> = {
  title: (label) => `${label}: choose the dates`,
  change: (dates) => `Change dates, ${dates}`,
  to: ' – ',
  fromTo: (start, end) => `${start} to ${end}`,
  startOf: (label) => `${label}, start`,
  endOf: (label) => `${label}, end`,
  start: ', start', end: ', end', startAndEnd: ', start and end', inside: ', in the range',
  chooseEnd: 'Choose the end.',
  count: (count) => ` (${count})`,
  clear: 'Clear', confirm: 'Done',
  missingStart: 'Enter the start date too.',
  missingEnd: 'Enter the end date too.',
  wrongOrder: 'The end must be on or after the start.',
  takenInside: (monthDay) => `${monthDay} in between is not available. Enter other dates.`,
};

/** Japanese for `ja`, English for every other language. */
export const rangeWordsOf = (locale: string, own?: Partial<DateRangePickerWords>): DateRangePickerWords => ({ ...wordsOf(locale), ...(/^ja\b/i.test(locale) ? ja : en), ...own });
