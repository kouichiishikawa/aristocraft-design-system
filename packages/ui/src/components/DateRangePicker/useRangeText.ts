import { useEffect, useState, type RefObject } from 'react';
import { cleanRange, EMPTY, isSameRange, takenBetween, type DateRange, type RangeLimits } from './range';
import type { DateRangePickerWords } from './words';
import { fieldText, monthDayText, toDate } from '../DatePicker/date';
import { givenProblem, readDay } from '../DatePicker/useDateText';
import { useLeft } from '../DatePicker/useLeft';

type Side = keyof DateRange;

/** What is typed and not a value yet, or cannot become one. It belongs to the value it was typed over. */
interface Draft { texts: DateRange; over: DateRange; error?: Problem }
interface Problem { message: string; at: Side }

interface Options extends RangeLimits {
  inputs: Record<Side, RefObject<HTMLInputElement | null>>;
  value: DateRange;
  onChange: (value: DateRange) => void;
  locale: string;
  words: DateRangePickerWords;
  /** False for a field that is disabled or read-only: a range that the app gave is then not checked. */
  canCorrect: boolean;
}

/**
 * The texts of the two inputs. As in DatePicker, they become a value when the user leaves the field or presses Enter, and
 * a text that cannot stays, with an error. Going from one input to the other is not leaving: on the way to a later
 * range, the new first day is behind the old last one. The value is always a whole range or an empty one. A range that
 * the app gave is never taken away: when it cannot be chosen, it stops the form.
 */
export function useRangeText({ inputs, value, onChange, locale, words, allowUnavailableInside, canCorrect, ...limits }: Options) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const present = draft && isSameRange(draft.over, value) ? draft : null; // the caller set another value: that one counts
  const given = canCorrect ? problemOfGiven() : undefined;
  const { hasLeft, leave, forget } = useLeft(`${value.start} ${value.end}`);
  const problem = present?.error ?? given; // also while another text is being typed: until then this is what is sent
  const shown = (iso: string) => { const date = toDate(iso); return date ? fieldText(date, locale) : ''; };
  const texts = present?.texts ?? { start: shown(value.start), end: shown(value.end) };
  const read = (side: Side) => (texts[side].trim() === '' ? null : readDay(texts[side], { locale, words, ...limits }));

  function problemOfGiven(): Problem | undefined {
    for (const at of ['start', 'end'] as const) {
      const message = givenProblem(value[at], { locale, words, ...limits });
      if (message) return { message, at };
    }
    return problemInside(value);
  }

  function problemInside(range: DateRange): Problem | undefined {
    const taken = allowUnavailableInside ? null : takenBetween(range, limits.isDateUnavailable);
    if (taken) return { message: words.takenInside(monthDayText(taken, locale)), at: 'end' };
  }

  /** The first thing that is wrong, from the start to the end and then with both. */
  function problemOf(start: ReturnType<typeof read>, end: typeof start): Problem | undefined {
    if (start?.problem) return { message: start.problem, at: 'start' };
    if (end?.problem) return { message: end.problem, at: 'end' };
    if (!start) return { message: words.missingStart, at: 'start' };
    if (!end) return { message: words.missingEnd, at: 'end' };
    if (end.iso < start.iso) return { message: words.wrongOrder, at: 'end' };
    return problemInside({ start: start.iso, end: end.iso });
  }

  const change = (next: DateRange) => { if (!isSameRange(next, value)) onChange(next); };
  /** Makes a value of what was typed. Safe to call again: without a new text it does nothing. */
  function commit() {
    if (present && !present.error) settle();
  }

  function settle() {
    const start = read('start'), end = read('end');
    const problem = start || end ? problemOf(start, end) : undefined;
    setDraft(problem ? { texts: { start: start?.text ?? '', end: end?.text ?? '' }, over: EMPTY, error: problem } : null);
    change(problem || !start || !end ? EMPTY : { start: start.iso, end: end.iso });
  }

  /** What of it the calendar can show: both days, or only the first. */
  function chosen(): DateRange {
    if (!present) return value;
    const start = read('start'), end = read('end');
    if (!start || start.problem) return EMPTY;
    return problemOf(start, end) ? { start: start.iso, end: '' } : cleanRange({ start: start.iso, end: end!.iso });
  }

  // Also for a form that lets the browser check, and for `form.checkValidity()` in one that does not.
  const { start, end } = inputs;
  useEffect(() => {
    start.current?.setCustomValidity(problem?.at === 'start' ? problem.message : '');
    end.current?.setCustomValidity(problem?.at === 'end' ? problem.message : '');
  }, [start, end, problem?.at, problem?.message]);

  // Other limits can make a range of texts that were wrong: otherwise the form would send nothing for two days on the screen.
  // The answer is compared, not `isDateUnavailable`, which is often a new function on every render.
  const now = present?.error && problemOf(read('start'), read('end'));
  useEffect(() => { if (present?.error && (now?.message !== present.error.message || now.at !== present.error.at)) settle(); }, [now?.message, now?.at]);

  useEffect(() => {
    const { ownerDocument } = start.current!;
    const onReset = (event: Event) => { if (!event.defaultPrevented && event.target === start.current?.form) { setDraft(null); forget(); } };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [start, forget]);

  return {
    texts,
    error: present ? present.error : hasLeft ? given : undefined,
    type: (side: Side, text: string) => setDraft({ texts: { ...texts, [side]: text }, over: value }),
    commit,
    /** Only now is an error shown that nobody typed. */
    leave,
    chosen,
    /** A range was chosen in the calendar: what was typed is gone. */
    drop: () => setDraft(null),
  };
}
