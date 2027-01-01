import type { CalendarDate } from '@internationalized/date';
import { fullText, toDate } from './date';

/* A day and a time on the clock of the place it is about, such as `2027-01-15T13:00`. It has no time zone, and is never
   turned into a moment: where the clocks change, 02:30 may not exist or come twice, and here it stays 02:30. */

export interface DateTime { date: string; time: string }
export const NOTHING: DateTime = { date: '', time: '' };
export const isSameTime = (a: DateTime, b: DateTime) => a.date === b.date && a.time === b.time;

const isTime = (time: string | undefined) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time ?? '');

/** The day and the time of `YYYY-MM-DDTHH:mm`, both `''` when it is written in another way or there is no such day. */
export function splitDateTime(value: string | undefined): DateTime {
  const [date = '', time = '', ...rest] = (value ?? '').split('T');
  return toDate(date) && isTime(time) && !rest.length ? { date, time } : NOTHING;
}
/** `''` when one of them is missing. */
export const joinDateTime = ({ date, time }: DateTime) => (date && time ? `${date}T${time}` : '');

/** Every time of a day from midnight on, `step` minutes apart. */
export function timesOfDay(step: number) {
  const minutes = Number.isInteger(step) && step > 0 ? step : 30;
  return Array.from({ length: Math.ceil((24 * 60) / minutes) }, (_, i) => {
    const at = i * minutes;
    return `${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`;
  });
}

const formats = new Map<string, Intl.DateTimeFormat>();
/** As people write it there: `13:00`, `1:00 PM`. Browsers differ in the space before PM, and React would find another text than the one from the server. */
export function timeText(time: string, locale: string) {
  let format = formats.get(locale);
  if (!format) formats.set(locale, (format = new Intl.DateTimeFormat(locale, { numberingSystem: 'latn', timeZone: 'UTC', hour: 'numeric', minute: '2-digit' })));
  const [hour, minute] = time.split(':').map(Number);
  return format.format(Date.UTC(2027, 0, 1, hour, minute)).replace(/\s/g, ' ');
}

/** With the day of the week: `1月15日（金）`, `Fri, Jan 15`. */
export function weekdayText(date: CalendarDate, locale: string) {
  const options = { calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC', month: 'short', day: 'numeric', weekday: 'short' } as const;
  return new Intl.DateTimeFormat(locale, options).format(date.toDate('UTC')).replace(/\s*\((.)\)/, '（$1）');
}
/** For screen readers: the whole day, then the time. */
export const fullTimeText = ({ date, time }: DateTime, locale: string) => `${fullText(toDate(date)!, locale)} ${timeText(time, locale)}`;
