import type { CalendarDate } from '@internationalized/date';

/** Two days and what lies between them, for the calendar of DateRangePicker. */
export interface CalendarRange {
  /** The first day that was pressed, as long as there is no second one. Then the earlier of the two. */
  start: CalendarDate | null;
  end: CalendarDate | null;
  /** The range cannot go over a day that is taken. */
  stopsAtUnavailable: boolean;
  /** Read after the date. */
  words: { start: string; end: string; startAndEnd: string; inside: string };
}

/** How a band starts or ends in a week: at a chosen day, round at the edge of the week, or cut where the month ends and the range goes on. */
export type BandEnd = 'day' | 'round' | 'cut';
export interface Band { from: number; to: number; start: BandEnd; end: BandEnd; isPreview: boolean }

interface Now {
  /** The month on the screen. */
  at: CalendarDate;
  /** Where the mouse or the keyboard is, before the second day is chosen. */
  pointed: CalendarDate | null;
  isDateUnavailable?: (date: string) => boolean;
}

export function rangeDays({ start, end, stopsAtUnavailable, words }: CalendarRange, { at, pointed, isDateUnavailable }: Now) {
  const isOpen = !!start && !end;
  const isSame = (a: CalendarDate | null, b: CalendarDate) => !!a && a.compare(b) === 0;

  // The nearest taken day on each side of the first one. Behind it, no second day can be chosen.
  let before: CalendarDate | null = null, after: CalendarDate | null = null;
  if (isOpen && stopsAtUnavailable && isDateUnavailable) {
    const first = at.set({ day: 1 }), last = at.set({ day: at.calendar.getDaysInMonth(at) });
    for (let day = start.add({ days: 1 }); !after && day.compare(last) <= 0; day = day.add({ days: 1 })) if (isDateUnavailable(day.toString())) after = day;
    for (let day = start.subtract({ days: 1 }); !before && day.compare(first) >= 0; day = day.subtract({ days: 1 })) if (isDateUnavailable(day.toString())) before = day;
  }
  const isBlocked = (date: CalendarDate) => (!!before && date.compare(before) < 0) || (!!after && date.compare(after) > 0);

  const isEdge = (date: CalendarDate) => isSame(start, date) || isSame(end, date);
  const isInside = (date: CalendarDate) => !!start && !!end && date.compare(start) > 0 && date.compare(end) < 0;
  const wordOf = (date: CalendarDate) => {
    if (isSame(start, date)) return isSame(end, date) ? words.startAndEnd : words.start;
    return isSame(end, date) ? words.end : isInside(date) ? words.inside : '';
  };

  const other = end ?? (isOpen && pointed && !isBlocked(pointed) ? pointed : null);
  const [from, to] = start && other && start.compare(other) > 0 ? [other, start] : [start, other];
  /** The part of the band in one week. `null` stands for a place without a day. */
  function bandOf(week: (CalendarDate | null)[]): Band | null {
    if (!from || !to || isSame(from, to)) return null;
    const isIn = (date: CalendarDate | null) => !!date && date.compare(from) >= 0 && date.compare(to) <= 0;
    const a = week.findIndex(isIn), b = a + week.filter(isIn).length - 1;
    if (a < 0) return null;
    const [first, last] = [week[a]!, week[b]!];
    return {
      from: a, to: b, isPreview: !end,
      start: isSame(from, first) ? 'day' : first.day === 1 ? 'cut' : 'round',
      end: isSame(to, last) ? 'day' : last.day === last.calendar.getDaysInMonth(last) ? 'cut' : 'round',
    };
  }
  return { isBlocked, isEdge, isInside, wordOf, bandOf };
}
