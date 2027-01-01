import { useEffect, useState, type RefObject } from 'react';
import type { DateTimePickerWords } from './words';
import { toDate } from '../DatePicker/date';
import { isSameTime, joinDateTime, NOTHING, splitDateTime, timeText, type DateTime } from '../DatePicker/date-time';

/** One of the two without the other, or a time that the day does not have. It belongs to the value it was made over. */
interface Draft extends DateTime { over: string; hasLeft?: boolean }

export interface TimeLimits {
  /** The first and the last moment that can be chosen: `2027-01-15T09:00`, or only the day. */
  min?: string;
  max?: string;
}

/** The day of a limit, and its time on that day. */
export const limitOf = (limit: string | undefined): Partial<DateTime> => {
  const { date, time } = splitDateTime(limit);
  return date ? { date, time } : toDate(limit) ? { date: limit } : {};
};

/** Why a time cannot be chosen on a day. Without a day, every time can. */
export function outside({ date, time }: DateTime, { min, max }: TimeLimits): 'before' | 'after' | undefined {
  const [first, last] = [limitOf(min), limitOf(max)];
  if (first.time && date === first.date && time < first.time) return 'before';
  if (last.time && date === last.date && time > last.time) return 'after';
}

interface Options extends TimeLimits {
  input: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  locale: string;
  words: DateTimePickerWords;
}

/** The day and the time of one value. While only one of them is there, or they do not fit, the value is empty: a form never sends half of it. */
export function useDateTime({ input, value, onChange, locale, words, min, max }: Options) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const present = draft?.over === value ? draft : null; // the caller set another value: that one counts
  const parts: DateTime = present ?? splitDateTime(value);

  function change(next: Partial<DateTime>) {
    const all = { ...parts, ...next };
    const whole = outside(all, { min, max }) ? '' : joinDateTime(all);
    setDraft(whole || isSameTime(all, NOTHING) ? null : { date: all.date, time: all.time, over: '', hasLeft: present?.hasLeft });
    if (whole !== value) onChange(whole);
  }

  const problem = (): { message: string; at: keyof DateTime; isEarly?: boolean } | undefined => {
    if (!present) return;
    if (!present.date || !present.time) {
      const isEarly = !present.hasLeft;
      return present.date ? { message: words.missingTime, at: 'time', isEarly } : { message: words.missingDate, at: 'date', isEarly };
    }
    const side = outside(present, { min, max });
    if (side === 'before') return { message: words.timeBeforeMin(timeText(limitOf(min).time!, locale)), at: 'time' };
    if (side === 'after') return { message: words.timeAfterMax(timeText(limitOf(max).time!, locale)), at: 'time' };
  };

  useEffect(() => {
    const { ownerDocument } = input.current!;
    const onReset = (event: Event) => { if (!event.defaultPrevented && event.target === input.current?.form) setDraft(null); };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [input]);

  return {
    parts,
    /** `isEarly`: it already stops the form, but the user may still be on the way to the other half. */
    problem: problem(),
    change,
    /** Only now is a missing half shown as an error. */
    leave: () => setDraft((last) => last && { ...last, hasLeft: true }),
  };
}
