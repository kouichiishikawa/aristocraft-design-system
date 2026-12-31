import { useEffect, useState, type RefObject } from 'react';
import { fieldText, monthDayText, noSuchDayText, readTyped, toDate } from './date';
import type { DatePickerWords } from './words';

export interface DateLimits {
  min?: string;
  max?: string;
  isDateUnavailable?: (date: string) => boolean;
}

/** What is typed and not a value yet, or cannot become one. It belongs to the value it was typed over. */
interface Draft { text: string; over: string; error?: string }

interface Options extends DateLimits {
  input: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  locale: string;
  words: DatePickerWords;
}

/**
 * The text of the field. The value only changes when the user leaves the field or presses Enter, not on each key:
 * `2027/1/1` is a date too, on the way to `2027/1/15`. Text that is no possible date stays, with an error, and the value
 * is then empty, so that a form never sends a day that is not on the screen.
 */
export function useDateText({ input, value, onChange, locale, words, min, max, isDateUnavailable }: Options) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const date = toDate(value);
  const present = draft?.over === value ? draft : null; // the caller set another value: that one counts
  const error = present?.error;

  /** Why this day cannot be the value. One reason: the first that applies. */
  function problemOf(iso: string) {
    const [first, last] = [toDate(min), toDate(max)], day = toDate(iso)!;
    if (first && day.compare(first) < 0) return words.beforeMin(fieldText(first, locale));
    if (last && day.compare(last) > 0) return words.afterMax(fieldText(last, locale));
    if (isDateUnavailable?.(iso)) return words.unavailable(monthDayText(day, locale));
  }

  /** Makes a value of what was typed. Safe to call again: without a new text it does nothing. */
  function commit() {
    if (!present || present.error) return value;
    const change = (next: string) => { if (next !== value) onChange(next); return next; };
    if (present.text.trim() === '') { setDraft(null); return change(''); }
    const typed = readTyped(present.text, locale);
    const fail = (text: string, message: string) => { setDraft({ text, over: '', error: message }); return change(''); };
    if (typed === 'unreadable') return fail(present.text, words.unreadable(fieldText(toDate('2027-01-15')!, locale)));
    if (!('date' in typed)) return fail(present.text, words.noSuchDay(noSuchDayText(typed, locale)));
    const iso = typed.date.toString(), problem = problemOf(iso);
    if (problem) return fail(fieldText(typed.date, locale), problem);
    setDraft(null);
    return change(iso);
  }

  // Also for a form that lets the browser check, and for `form.checkValidity()` in one that does not.
  useEffect(() => input.current?.setCustomValidity(error ?? ''), [input, error]);

  useEffect(() => {
    const { ownerDocument } = input.current!;
    const onReset = (event: Event) => { if (!event.defaultPrevented && event.target === input.current?.form) setDraft(null); };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [input]);

  return {
    text: present ? present.text : date ? fieldText(date, locale) : '',
    error,
    type: (text: string) => setDraft({ text, over: value }),
    /** A day was chosen in the calendar: what was typed is gone. */
    drop: () => setDraft(null),
    commit,
  };
}
