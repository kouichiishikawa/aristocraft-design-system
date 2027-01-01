import type { Part } from '../DatePicker/date';
import { wordsOf } from '../DatePicker/words';

export interface DateFieldWords extends Record<Part, string> {
  /** The errors. `names` are the names of the empty boxes, in the order of the screen: one or two. */
  missing: (names: string[]) => string;
  wrongYear: string;
  wrongMonth: string;
  wrongDay: string;
  /** The dates in these are already written out, such as `2月30日` and `2027年1月1日`. */
  noSuchDay: (monthDay: string) => string;
  beforeMin: (min: string) => string;
  afterMax: (max: string) => string;
}

const ja = {
  year: '年', month: '月', day: '日',
  missing: (names: string[]) => `${names.join('と')}を入力してください。`,
  wrongYear: '年は4桁で入力してください。',
  wrongMonth: '月は1から12の数字で入力してください。',
  wrongDay: '日は1から31の数字で入力してください。',
};

const en: typeof ja = {
  year: 'Year', month: 'Month', day: 'Day',
  missing: (names) => `Enter the ${names.join(' and ').toLowerCase()}.`,
  wrongYear: 'Enter the year with four digits.',
  wrongMonth: 'Enter the month as a number from 1 to 12.',
  wrongDay: 'Enter the day as a number from 1 to 31.',
};

/** Japanese for `ja`, English for every other language. What is wrong with a whole date is told in the words of DatePicker. */
export function dateFieldWordsOf(locale: string, own?: Partial<DateFieldWords>): DateFieldWords {
  const { noSuchDay, beforeMin, afterMax } = wordsOf(locale);
  return { noSuchDay, beforeMin, afterMax, ...(/^ja\b/i.test(locale) ? ja : en), ...own };
}
