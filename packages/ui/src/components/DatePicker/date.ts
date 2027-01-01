import { CalendarDate, getLocalTimeZone, parseDate, today } from '@internationalized/date';

/* A date is a plain day, such as `2027-01-15`. Never `new Date('2027-01-15')`: that is midnight in UTC, so west of it the
   day before. Every Intl format below runs in UTC on a date made in UTC, so the time zone of the reader plays no part. */

/** Sunday is 0, as in `Date.prototype.getDay`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type Part = 'year' | 'month' | 'day';

/** The day, or null when it is not written as `YYYY-MM-DD` or does not exist. */
export function toDate(value: string | undefined): CalendarDate | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  try {
    return parseDate(value);
  } catch {
    return null; // such as 2027-02-30
  }
}

export const todayHere = () => today(getLocalTimeZone());

/** The nearest day from `min` to `max`. */
export function clamp(date: CalendarDate, min: CalendarDate | null, max: CalendarDate | null) {
  if (min && date.compare(min) < 0) return min;
  if (max && date.compare(max) > 0) return max;
  return date;
}

export const weekdayOf = (date: CalendarDate) => date.toDate('UTC').getUTCDay() as Weekday;

/** How many days of the week come before this one. */
export const placeInWeek = (date: CalendarDate, firstDayOfWeek: Weekday) => (weekdayOf(date) - firstDayOfWeek + 7) % 7;

const formats = new Map<string, Intl.DateTimeFormat>();
function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options);
  let format = formats.get(key);
  // Not the calendar of the reader's settings: the year has to be the one that is typed.
  if (!format) formats.set(key, (format = new Intl.DateTimeFormat(locale, { calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC', ...options })));
  return format;
}
const text = (date: CalendarDate, locale: string, options: Intl.DateTimeFormatOptions) => formatter(locale, options).format(date.toDate('UTC'));

const FIELD = { year: 'numeric', month: '2-digit', day: '2-digit' } as const;
/** In the field: `2027/01/15`, `01/15/2027`. */
export const fieldText = (date: CalendarDate, locale: string) => text(date, locale, FIELD);
/** In a sentence and for screen readers: `2027年1月15日金曜日`. Safari puts a space before the day of the week, and React
    would find another name than the one from the server. */
export const fullText = (date: CalendarDate, locale: string) => text(date, locale, { dateStyle: 'full' }).replace(/日\s+(?=.曜日)/, '日');
/** In a sentence, without the day of the week: `2027年1月15日`, `January 15, 2027`. */
export const dayText = (date: CalendarDate, locale: string) => text(date, locale, { dateStyle: 'long' });
export const monthDayText = (date: CalendarDate, locale: string) => text(date, locale, { month: 'long', day: 'numeric' });
/** The same for a day that does not exist, such as `2月30日`: no format takes it, so the number is put in by hand. */
export const noSuchDayText = ({ month, day }: { month: number; day: number }, locale: string) =>
  formatter(locale, { month: 'long', day: 'numeric' })
    .formatToParts(new CalendarDate(2024, month, 1).toDate('UTC'))
    .map(({ type, value }) => (type === 'day' ? day : value))
    .join('');
export const yearMonthText = (date: CalendarDate, locale: string) => text(date, locale, { year: 'numeric', month: 'long' });
export const yearText = (date: CalendarDate, locale: string) => text(date, locale, { year: 'numeric' });
export const monthText = (date: CalendarDate, locale: string, month: 'short' | 'long') => text(date, locale, { month });

/**
 * `1月13日〜21日`, `Jan 13 – 21`; without an end `1月13日〜`. The second month is left out when it is the same and is written
 * first, the years are there only when the days alone would not tell which is meant.
 */
export function rangeText(start: CalendarDate, end: CalendarDate | null, locale: string, to: string) {
  const short = { month: 'short', day: 'numeric' } as const;
  if (!end) return text(start, locale, short) + to.trimEnd();
  if (start.compare(end) === 0) return text(start, locale, short);
  if (end.compare(start.add({ years: 1 })) >= 0) return [start, end].map((date) => text(date, locale, { year: 'numeric', ...short })).join(to);
  const isMonthFirst = orderOf(locale).indexOf('month') < orderOf(locale).indexOf('day');
  const leavesOut = isMonthFirst && start.year === end.year && start.month === end.month;
  return text(start, locale, short) + to + text(end, locale, leavesOut ? { day: 'numeric' } : short);
}

/** The seven names, from the first day of the week on. 2023-01-01 is a Sunday. */
export function weekdayNames(locale: string, firstDayOfWeek: Weekday) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new CalendarDate(2023, 1, 1 + ((firstDayOfWeek + i) % 7));
    return { short: text(date, locale, { weekday: 'short' }), long: text(date, locale, { weekday: 'long' }) };
  });
}

/** What the parts of the field are, in the order of the locale: year first in Japanese, month first in American English. */
export const orderOf = (locale: string) =>
  formatter(locale, FIELD).formatToParts(0).map(({ type }) => type).filter((type): type is Part => type === 'year' || type === 'month' || type === 'day');

/** `年/月/日`, `MM/DD/YYYY`: the form of the field, with a word for each part. */
export const fieldPattern = (locale: string, words: Record<Part, string>) =>
  formatter(locale, FIELD).formatToParts(0).map(({ type, value }) => (type in words ? words[type as Part] : value)).join('');

export type Typed =
  | { date: CalendarDate }
  /** Looks like a date, but there is no such day. */
  | { month: number; day: number }
  /** Not a date at all, or not a whole one. */
  | 'unreadable';

// NFKC makes full-width digits and signs narrow. The long vowel mark and the minus are what a Japanese keyboard gives for "-".
export const narrow = (typed: string) => typed.normalize('NFKC').replace(/[ー−‐–—]/g, '-').trim();

/** The digits of each part of a whole date, as they were typed, or null. Whether there is such a day is not looked at. */
export function splitTyped(typed: string, locale: string): Record<Part, string> | null {
  const plain = narrow(typed);
  const digits = /^(\d{4})(\d{2})(\d{2})$/.exec(plain)?.slice(1)
    ?? /^(\d{1,4})\s*[-/.年\s]\s*(\d{1,2})\s*[-/.月\s]\s*(\d{1,4})\s*[日.]?$/.exec(plain)?.slice(1);
  if (!digits) return null;
  const order: Part[] = digits[0]!.length === 4 ? ['year', 'month', 'day'] : orderOf(locale);
  const at = (part: Part) => digits[order.indexOf(part)]!;
  const [year, month, day] = [at('year'), at('month'), at('day')];
  return year.length === 4 && month.length <= 2 && day.length <= 2 ? { year, month, day } : null;
}

/** The day of the three parts, or null when there is none. */
export const joinParts = ({ year, month, day }: Record<Part, string>) =>
  (Number(year) > 0 ? toDate(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`) : null);

/**
 * Reads what was typed: `2027/1/5`, `2027-1-5`, `2027年1月5日`, `20270105`, also in full-width characters. Year first is
 * always understood; otherwise the order is the one of the locale. The year needs four digits. A day that does not exist
 * is never moved to a near one.
 */
export function readTyped(typed: string, locale: string): Typed {
  const parts = splitTyped(typed, locale);
  if (!parts) return 'unreadable';
  const date = joinParts(parts);
  if (date) return { date };
  const [month, day] = [Number(parts.month), Number(parts.day)];
  return month >= 1 && month <= 12 && day >= 1 && day <= 31 ? { month, day } : 'unreadable';
}
