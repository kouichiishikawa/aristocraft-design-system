import type { CalendarDate } from '@internationalized/date';
import { toDate } from '../DatePicker/date';
import type { DateLimits } from '../DatePicker/useDateText';

/** The first and the last day, `YYYY-MM-DD`; both `''` for none. */
export interface DateRange { start: string; end: string }
/** For a range of three nights, `{ days: 4, nights: 3 }`. */
export interface DateRangeCount { days: number; nights: number }

export interface RangeLimits extends DateLimits {
  /** The range may go over days that cannot be chosen. */
  allowUnavailableInside?: boolean;
}

export const EMPTY: DateRange = { start: '', end: '' };
export const isSameRange = (a: DateRange, b: DateRange) => a.start === b.start && a.end === b.end;

/** The range that was given, or an empty one when it is not two days in their order. The strings of two days compare like the days. */
export const cleanRange = ({ start, end }: DateRange): DateRange => (toDate(start) && toDate(end) && start <= end ? { start, end } : EMPTY);

/** A press in the calendar. The first one starts, the second one ends, in whichever order; the next one starts again. */
export function pressDay({ start, end }: DateRange, day: string): DateRange {
  if (!start || end) return { start: day, end: '' };
  return day < start ? { start: day, end: start } : { start, end: day };
}

export function countOf(start: CalendarDate, end: CalendarDate): DateRangeCount {
  const nights = end.compare(start); // in days
  return { days: nights + 1, nights };
}

/** The first day strictly between the two that is taken. */
export function takenBetween({ start, end }: DateRange, isDateUnavailable: DateLimits['isDateUnavailable']) {
  const [first, last] = [toDate(start), toDate(end)];
  if (!isDateUnavailable || !first || !last) return null;
  for (let day = first.add({ days: 1 }); day.compare(last) < 0; day = day.add({ days: 1 })) if (isDateUnavailable(day.toString())) return day;
  return null;
}

/** Whether a range could also be chosen in the calendar. */
export function canChoose(range: DateRange, { min, max, isDateUnavailable, allowUnavailableInside }: RangeLimits) {
  if (!cleanRange(range).start || (toDate(min) && range.start < min!) || (toDate(max) && range.end > max!)) return false;
  if (isDateUnavailable?.(range.start) || isDateUnavailable?.(range.end)) return false;
  return !!allowUnavailableInside || !takenBetween(range, isDateUnavailable);
}
