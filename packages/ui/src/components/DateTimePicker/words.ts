import { wordsOf, type DatePickerWords } from '../DatePicker/words';

/** The words of DatePicker, and those for the time. */
export interface DateTimePickerWords extends DatePickerWords {
  /** The names of the two controls. */
  dateOf: (label: string) => string;
  timeOf: (label: string) => string;
  /** Shown until a time is chosen. */
  time: string;
  /** The first option, once a time is chosen and none is needed. */
  noTime: string;
  /** The errors of the two together. */
  missingDate: string;
  missingTime: string;
  timeBeforeMin: (min: string) => string;
  timeAfterMax: (max: string) => string;
}

const ja = {
  dateOf: (label: string) => `${label}、日付`,
  timeOf: (label: string) => `${label}、時刻`,
  time: '時刻',
  noTime: '時刻を消す',
  missingDate: '日付も入力してください。',
  missingTime: '時刻も選んでください。',
  timeBeforeMin: (min: string) => `この日は、${min}以降の時刻を選んでください。`,
  timeAfterMax: (max: string) => `この日は、${max}以前の時刻を選んでください。`,
};

const en: typeof ja = {
  dateOf: (label) => `${label}, date`,
  timeOf: (label) => `${label}, time`,
  time: 'Time',
  noTime: 'Clear the time',
  missingDate: 'Enter the date too.',
  missingTime: 'Choose the time too.',
  timeBeforeMin: (min) => `On this day, choose ${min} or later.`,
  timeAfterMax: (max) => `On this day, choose ${max} or earlier.`,
};

export const dateTimeWordsOf = (locale: string, own?: Partial<DateTimePickerWords>): DateTimePickerWords =>
  ({ ...wordsOf(locale), ...(/^ja\b/i.test(locale) ? ja : en), ...own });
