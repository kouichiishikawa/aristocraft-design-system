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

interface Reading extends DateLimits { locale: string; words: DatePickerWords }

/** The day that was typed, or what is wrong with it: the first reason that applies. `text` is what the field then shows. */
export function readDay(typed: string, { locale, words, min, max, isDateUnavailable }: Reading): { text: string; iso: string; problem?: string } {
  const read = readTyped(typed, locale);
  if (read === 'unreadable') return { text: typed, iso: '', problem: words.unreadable(fieldText(toDate('2027-01-15')!, locale)) };
  if (!('date' in read)) return { text: typed, iso: '', problem: words.noSuchDay(noSuchDayText(read, locale)) };
  const { date } = read, iso = date.toString(), [first, last] = [toDate(min), toDate(max)];
  const problem = first && date.compare(first) < 0 ? words.beforeMin(fieldText(first, locale))
    : last && date.compare(last) > 0 ? words.afterMax(fieldText(last, locale))
    : isDateUnavailable?.(iso) ? words.unavailable(monthDayText(date, locale))
    : undefined;
  return { text: fieldText(date, locale), iso, problem };
}

interface Options extends Reading {
  input: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  /** In place of `onChange` when the text was emptied, also when the value already was: after a wrong date it is. */
  onEmpty?: () => void;
}

/**
 * The text of the field. The value only changes when the user leaves the field or presses Enter, not on each key:
 * `2027/1/1` is a date too, on the way to `2027/1/15`. Text that is no possible date stays, with an error, and the value
 * is then empty, so that a form never sends a day that is not on the screen.
 */
export function useDateText({ input, value, onChange, onEmpty, ...reading }: Options) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const date = toDate(value);
  const present = draft?.over === value ? draft : null; // the caller set another value: that one counts
  const error = present?.error;

  /** Makes a value of what was typed. Safe to call again: without a new text it does nothing. */
  function commit() {
    if (!present || present.error) return value;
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
  useEffect(() => input.current?.setCustomValidity(error ?? ''), [input, error]);

  useEffect(() => {
    const { ownerDocument } = input.current!;
    const onReset = (event: Event) => { if (!event.defaultPrevented && event.target === input.current?.form) setDraft(null); };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [input]);

  return {
    text: present ? present.text : date ? fieldText(date, reading.locale) : '',
    error,
    type: (text: string) => setDraft({ text, over: value }),
    /** A day was chosen in the calendar: what was typed is gone. */
    drop: () => setDraft(null),
    commit,
  };
}
