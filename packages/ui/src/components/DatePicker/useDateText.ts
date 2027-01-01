import type { CalendarDate } from '@internationalized/date';
import { useEffect, useState, type RefObject } from 'react';
import { fieldText, monthDayText, noSuchDayText, readTyped, toDate } from './date';
import { useLeft } from './useLeft';
import type { DatePickerWords } from './words';

export interface DateLimits {
  min?: string;
  max?: string;
  isDateUnavailable?: (date: string) => boolean;
}

/** What is typed and not a value yet, or cannot become one. It belongs to the value it was typed over. */
interface Draft { text: string; over: string; error?: string }

interface Reading extends DateLimits { locale: string; words: DatePickerWords }

/** The words for a day that cannot be chosen. AppointmentPicker has its own: nothing can be typed there. */
type DayWords = Pick<DatePickerWords, 'beforeMin' | 'afterMax' | 'unavailable'>;

/** Why a day cannot be chosen. Both limits can. */
function dayProblem(date: CalendarDate, { locale, words, min, max, isDateUnavailable }: DateLimits & { locale: string; words: DayWords }) {
  const [first, last] = [toDate(min), toDate(max)];
  if (first && date.compare(first) < 0) return words.beforeMin(fieldText(first, locale));
  if (last && date.compare(last) > 0) return words.afterMax(fieldText(last, locale));
  if (isDateUnavailable?.(date.toString())) return words.unavailable(monthDayText(date, locale));
}

/** What is wrong with a day that the app gave. It may have been right once, and be taken since. */
export function givenProblem(value: string, reading: Parameters<typeof dayProblem>[1]) {
  const date = toDate(value);
  return date ? dayProblem(date, reading) : undefined;
}

/** The day that was typed, or what is wrong with it: the first reason that applies. `text` is what the field then shows. */
export function readDay(typed: string, reading: Reading): { text: string; iso: string; problem?: string } {
  const { locale, words } = reading, read = readTyped(typed, locale);
  if (read === 'unreadable') return { text: typed, iso: '', problem: words.unreadable(fieldText(toDate('2027-01-15')!, locale)) };
  if (!('date' in read)) return { text: typed, iso: '', problem: words.noSuchDay(noSuchDayText(read, locale)) };
  const { date } = read;
  return { text: fieldText(date, locale), iso: date.toString(), problem: dayProblem(date, reading) };
}

interface Options extends Reading {
  input: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  /** In place of `onChange` when the text was emptied, also when the value already was: after a wrong date it is. */
  onEmpty?: () => void;
  /** False for a field that is disabled or read-only: a day that the app gave is then not checked. */
  canCorrect: boolean;
}

/**
 * The text of the field. The value only changes when the user leaves the field or presses Enter, not on each key:
 * `2027/1/1` is a date too, on the way to `2027/1/15`. Text that is no possible date stays, with an error, and the value
 * is then empty, so that a form never sends a day that is not on the screen. A day that the app gave is never taken away:
 * when it cannot be chosen, it stops the form.
 */
export function useDateText({ input, value, onChange, onEmpty, canCorrect, ...reading }: Options) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const date = toDate(value);
  const present = draft?.over === value ? draft : null; // the caller set another value: that one counts
  const given = canCorrect ? givenProblem(value, reading) : undefined;
  const { hasLeft, leave, forget } = useLeft(value);
  const problem = present?.error ?? given; // also while another text is being typed: until then this is what is sent

  /** Makes a value of what was typed. Safe to call again: without a new text it does nothing. */
  const commit = () => (!present || present.error ? value : settle(present));

  function settle(present: Draft) {
    const change = (next: string) => { if (next !== value) onChange(next); return next; };
    if (present.text.trim() === '') {
      setDraft(null);
      if (!onEmpty) return change('');
      onEmpty();
      return '';
    }
    const { text, iso, problem } = readDay(present.text, reading);
    if (problem) { setDraft({ text, over: '', error: problem }); return change(''); }
    setDraft(null);
    return change(iso);
  }

  // Also for a form that lets the browser check, and for `form.checkValidity()` in one that does not.
  useEffect(() => input.current?.setCustomValidity(problem ?? ''), [input, problem]);

  // Other limits can make a day of a text that was wrong: otherwise the form would send nothing for a day on the screen.
  // The answer is compared, not `isDateUnavailable`, which is often a new function on every render.
  const now = present?.error ? readDay(present.text, reading).problem : undefined;
  useEffect(() => { if (present?.error && now !== present.error) settle(present); }, [now]);

  useEffect(() => {
    const { ownerDocument } = input.current!;
    const onReset = (event: Event) => { if (!event.defaultPrevented && event.target === input.current?.form) { setDraft(null); forget(); } };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [input, forget]);

  return {
    text: present ? present.text : date ? fieldText(date, reading.locale) : '',
    /** It stops the form, also before it is shown. */
    problem,
    error: present ? present.error : hasLeft ? given : undefined,
    type: (text: string) => setDraft({ text, over: value }),
    /** A day was chosen in the calendar: what was typed is gone. */
    drop: () => setDraft(null),
    commit,
    /** Only now is an error shown that nobody typed. */
    leave,
  };
}
