import { type CalendarDate } from '@internationalized/date';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { CalendarDays } from './CalendarDays';
import { CalendarMonths } from './CalendarMonths';
import { clamp, toDate, todayHere, yearMonthText, yearText, type Weekday } from './date';
import type { CalendarRange } from './range-days';
import type { DateLimits } from './useDateText';
import type { DatePickerWords } from './words';
import { Icon } from '../Icon/Icon';
import { IconButton } from '../IconButton/IconButton';
import styles from './Calendar.module.css';

export interface CalendarOptions extends DateLimits {
  /** BCP 47, e.g. `ja-JP` or `en-US`: how dates are written, and the language of the words. */
  locale: string;
  firstDayOfWeek: Weekday;
  /** The day with the dot. Left out, it is the day where the user is. */
  today?: string;
  /** A short mark below the number of a day. */
  renderDay?: (date: string) => ReactNode;
}

interface CalendarProps extends CalendarOptions {
  value: string;
  onChoose: (value: string) => void;
  words: DatePickerWords;
  /** `md` for the mouse, `lg` for the finger. */
  size: 'md' | 'lg';
  /** The day or the month that Tab goes to. It takes the focus when the calendar opens. */
  current: RefObject<HTMLButtonElement | null>;
  /** For two days instead of one. `value` is then the one whose month comes first. */
  range?: CalendarRange;
  /** There is more to choose after the day, so the focus moves to it. A range always stays open. */
  staysOpen?: boolean;
}

/** What CalendarDays and CalendarMonths share. */
export interface GridProps {
  /** The day with the keyboard. Its month is the one on the screen. */
  at: CalendarDate;
  /** Moves there with the focus, or to the nearest day that can be reached. */
  onMove: (date: CalendarDate) => void;
  chosen: CalendarDate | null;
  range?: CalendarRange;
  first: CalendarDate | null;
  last: CalendarDate | null;
  locale: string;
  current: RefObject<HTMLButtonElement | null>;
}

/** One month, or the months of a year. It has no surface of its own; not exported from the package. */
export function Calendar({ value, onChoose, words, size, current, locale, firstDayOfWeek, today, renderDay, min, max, isDateUnavailable, range, staysOpen = !!range }: CalendarProps) {
  const [first, last, chosen] = [toDate(min), toDate(max), toDate(value)];
  const now = toDate(today) ?? todayHere(); // only runs once it is open, so never on the server
  const [at, setAt] = useState(() => clamp(chosen ?? now, first, last));
  const [view, setView] = useState<'days' | 'months'>('days');
  /** Where the second day of a range would be: a day under the mouse, or the one with the keyboard once it has moved. */
  const [pointer, setPointer] = useState<CalendarDate | 'keys' | null>(null);
  const takesFocus = useRef(false);
  useLayoutEffect(() => {
    if (takesFocus.current) current.current?.focus();
    takesFocus.current = false;
  });

  const isMonths = view === 'months';
  const step = isMonths ? { years: 1 } : { months: 1 };
  const onMove = (date: CalendarDate) => { takesFocus.current = true; setAt(clamp(date, first, last)); };
  const onStep = (date: CalendarDate) => { setPointer(null); setAt(clamp(date, first, last)); };
  const isPast = !!first && at.set({ day: 1, ...(isMonths && { month: 1 }) }).compare(first) <= 0;
  const isFuture = !!last && at.set({ day: 1, ...(isMonths && { month: 1 }) }).add(step).compare(last) > 0;
  const heading = isMonths ? yearText(at, locale) : yearMonthText(at, locale);
  const grid = { at, onMove, chosen, range, first, last, locale, current };
  return (
    <div className={styles.calendar} data-size={size}>
      <div className={styles.header}>
        <div className={styles.headingArea}>
          <button type="button" className={styles.heading} aria-label={heading + (isMonths ? words.toDays : words.toMonths)} onClick={() => setView(isMonths ? 'days' : 'months')}>
            {heading}
            <span className={styles.chevron}><Icon icon={isMonths ? ChevronUp : ChevronDown} size="sm" /></span>
          </button>
          {/* The buttons beside it change the month without moving the focus. */}
          <span className={styles.visuallyHidden} aria-live="polite">{heading}</span>
        </div>
        {/* Still there at the end: a button that disappears would drop the focus. */}
        <IconButton
          size="sm" icon={ChevronLeft} className={styles.step} label={isMonths ? words.previousYear : words.previousMonth}
          disabled={isPast} focusableWhenDisabled onClick={() => onStep(at.subtract(step))}
        />
        <IconButton
          size="sm" icon={ChevronRight} className={styles.step} label={isMonths ? words.nextYear : words.nextMonth}
          disabled={isFuture} focusableWhenDisabled onClick={() => onStep(at.add(step))}
        />
      </div>
      {isMonths ? (
        <CalendarMonths {...grid} label={heading} onChoose={(date) => { onMove(date); setView('days'); }} />
      ) : (
        <CalendarDays
          {...grid}
          {...{ firstDayOfWeek, renderDay, isDateUnavailable, now }}
          label={heading}
          pointed={pointer === 'keys' ? at : pointer}
          onPoint={setPointer}
          onChoose={(date) => {
            if (staysOpen) { onMove(date); setPointer(null); } // the arrows go on from here
            onChoose(date.toString());
          }}
        />
      )}
    </div>
  );
}
