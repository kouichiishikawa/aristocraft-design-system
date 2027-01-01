import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { DateFieldWords } from './words';
import { dayText, joinParts, narrow, noSuchDayText, orderOf, splitTyped, toDate, type Part } from '../DatePicker/date';

export type Parts = Record<Part, string>;
/** What is wrong, and the boxes to correct. */
export interface Problem { message: string; at: Part[] }
export interface Reading { locale: string; words: DateFieldWords; min?: string; max?: string }

const NOTHING: Parts = { year: '', month: '', day: '' };
const PARTS: Part[] = ['year', 'month', 'day'];

function partsOf(value: string): Parts {
  const date = toDate(value);
  return date ? { year: value.slice(0, 4), month: String(date.month), day: String(date.day) } : NOTHING;
}

const isNumber = (typed: string, first: number, last: number) => /^\d{1,2}$/.test(typed) && Number(typed) >= first && Number(typed) <= last;

/** The day in the three boxes, or the first thing that is wrong: a box is empty, there is no such day, or it is out of the limits. */
export function readParts(typed: Parts, { locale, words, min, max }: Reading): { iso: string; problem?: Problem } {
  const wrong = (message: string, ...at: Part[]) => ({ iso: '', problem: { message, at } });
  const parts = { year: narrow(typed.year), month: narrow(typed.month), day: narrow(typed.day) };
  const order = orderOf(locale), empty = order.filter((part) => !parts[part]);
  if (empty.length === 3) return { iso: '' };
  if (empty.length) return wrong(words.missing(empty.map((part) => words[part])), ...empty);

  const isRight: Record<Part, boolean> = {
    year: /^\d{4}$/.test(parts.year) && Number(parts.year) > 0,
    month: isNumber(parts.month, 1, 12),
    day: isNumber(parts.day, 1, 31),
  };
  const first = order.find((part) => !isRight[part]);
  if (first) return wrong({ year: words.wrongYear, month: words.wrongMonth, day: words.wrongDay }[first], first);
  const date = joinParts(parts);
  if (!date) return wrong(words.noSuchDay(noSuchDayText({ month: Number(parts.month), day: Number(parts.day) }, locale)), 'day');

  const earliest = toDate(min), latest = toDate(max);
  // The box to correct is the first one that leaves the limit, from the year on.
  if (earliest && date.compare(earliest) < 0) return wrong(words.beforeMin(dayText(earliest, locale)), PARTS.find((part) => date[part] < earliest[part])!);
  if (latest && date.compare(latest) > 0) return wrong(words.afterMax(dayText(latest, locale)), PARTS.find((part) => date[part] > latest[part])!);
  return { iso: date.toString() };
}

/** What is in the boxes, exactly as typed. It belongs to the value it led to. */
interface Draft {
  parts: Parts;
  over: string;
  /** What was there when the user left the three boxes: the error shown is the one of this. */
  left?: Parts;
}

interface Options extends Reading {
  /** Any element of the form. */
  input: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
}

/** Three texts and one value. While they are no day that can be entered, the value is empty: a form never sends a part of it. */
export function useDateParts({ input, value, onChange, ...reading }: Options) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const present = draft?.over === value ? draft : null; // the caller set another value: that one counts
  const parts = present?.parts ?? partsOf(value);
  // The browser may fill in all three before anything is drawn again, so each event goes on from the one before it.
  const latest = useRef(present);
  useLayoutEffect(() => { latest.current = present; });
  function set(next: Draft) {
    latest.current = next;
    setDraft(next);
  }

  function change(next: Partial<Parts>) {
    const last = latest.current;
    const all = { ...(last?.parts ?? partsOf(value)), ...next };
    const { iso, problem } = readParts(all, reading);
    // An error that is shown stays until its boxes are right. What is wrong with another box waits until the user leaves.
    const shown = last?.left && readParts(last.left, reading).problem;
    const isSame = shown && problem && shown.at.join() === problem.at.join();
    set({ parts: all, over: iso, left: isSame ? last?.left : undefined });
    if (iso !== (last?.over ?? value)) onChange(iso);
  }

  // Other limits can make a day of what was typed, or no longer: the value follows what is on the screen.
  useEffect(() => {
    const last = latest.current, iso = last && readParts(last.parts, reading).iso;
    if (!last || iso === last.over) return;
    set({ ...last, over: iso! });
    onChange(iso!);
  }, [reading.min, reading.max]);

  useEffect(() => {
    const { ownerDocument } = input.current!;
    const onReset = (event: Event) => { if (!event.defaultPrevented && event.target === input.current?.form) setDraft(null); };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [input]);

  return {
    parts,
    /** It stops the form, also before it is shown, and also for a day that the caller gave. */
    problem: readParts(parts, reading).problem,
    shown: present?.left && readParts(present.left, reading).problem,
    change,
    /** A whole date pasted into one box goes to all three. False when it is no date. */
    paste(text: string) {
      const whole = splitTyped(text, reading.locale);
      if (whole) change(whole);
      return Boolean(whole);
    },
    /** Full-width digits become narrow once the user has left the box. Anything else stays as it was typed. */
    tidy(part: Part) {
      const last = latest.current, plain = last && narrow(last.parts[part]);
      if (last && plain !== last.parts[part] && /^\d*$/.test(plain!)) set({ ...last, parts: { ...last.parts, [part]: plain! } });
    },
    /** Only now is an error shown. */
    leave() {
      const last = latest.current ?? { parts: partsOf(value), over: value };
      set({ ...last, left: last.parts });
    },
  };
}
