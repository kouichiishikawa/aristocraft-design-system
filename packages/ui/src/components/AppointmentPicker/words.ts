import { wordsOf, type DatePickerWords } from '../DatePicker/words';

/** The words of DatePicker, and those for the times. `day` is written out, like `1月15日（金）`. */
export interface AppointmentPickerWords extends DatePickerWords {
  /** In the closed field and in the calendar until something is chosen. */
  placeholder: string;
  chooseBoth: string;
  /** A day and a time together. */
  dayAndTime: (day: string, time: string) => string;
  /** Above the times of a day. */
  timesOf: (day: string) => string;
  /** In place of the times: before a day is chosen, on a day without any, and while they are being looked up. */
  noDay: string;
  noTimes: string;
  loading: string;
  /** Only read aloud, when the times of a day appear. */
  freeTimes: (count: number) => string;
  /** The error for a time that the app gave and that is not free, or not one of the times of its day. */
  timeTaken: (time: string) => string;
  clear: string;
  confirm: string;
}

/** Nothing can be typed here, so the errors for a day say to choose another one. */
type Own = 'title' | 'beforeMin' | 'afterMax' | 'unavailable';

const ja: Omit<AppointmentPickerWords, Exclude<keyof DatePickerWords, Own>> = {
  title: (label) => `${label}を選ぶ`,
  placeholder: '日時を選ぶ',
  chooseBoth: '日時を選んでください',
  dayAndTime: (day, time) => day + time,
  timesOf: (day) => `${day}の時間`,
  noDay: '日を選ぶと、空いている時間が出ます。',
  noTimes: 'この日に空いている時間はありません。\nほかの日を選んでください。',
  loading: '空いている時間を確認しています。',
  freeTimes: (count) => `空いている時間は${count}個です。`,
  beforeMin: (min) => `${min}以降の日を選んでください。`,
  afterMax: (max) => `${max}以前の日を選んでください。`,
  unavailable: (monthDay) => `${monthDay}は選べません。ほかの日を選んでください。`,
  timeTaken: (time) => `${time}は空いていません。ほかの日時を選んでください。`,
  clear: '消す', confirm: '決定',
};

const en: typeof ja = {
  title: (label) => `${label}: choose a day and a time`,
  placeholder: 'Choose a day and a time',
  chooseBoth: 'Choose a day and a time',
  dayAndTime: (day, time) => `${day}, ${time}`,
  timesOf: (day) => `Times on ${day}`,
  noDay: 'Choose a day to see its free times.',
  noTimes: 'There are no free times on this day.\nChoose another day.',
  loading: 'Looking up free times.',
  freeTimes: (count) => `Free times: ${count}.`,
  beforeMin: (min) => `Choose ${min} or a later day.`,
  afterMax: (max) => `Choose ${max} or an earlier day.`,
  unavailable: (monthDay) => `${monthDay} is not available. Choose another day.`,
  timeTaken: (time) => `${time} is not free. Choose another day or time.`,
  clear: 'Clear', confirm: 'Done',
};

export const appointmentWordsOf = (locale: string, own?: Partial<AppointmentPickerWords>): AppointmentPickerWords =>
  ({ ...wordsOf(locale), ...(/^ja\b/i.test(locale) ? ja : en), ...own });
