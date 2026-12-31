import type { CalendarDate } from '@internationalized/date';
import type { KeyboardEvent } from 'react';
import type { CalendarOptions, GridProps } from './Calendar';
import { fullText, placeInWeek, weekdayNames } from './date';
import styles from './Calendar.module.css';

interface DaysProps extends GridProps, Pick<CalendarOptions, 'firstDayOfWeek' | 'renderDay' | 'isDateUnavailable'> {
  label: string;
  now: CalendarDate;
  onChoose: (value: string) => void;
}

/** Where a key leads from a day. Shift makes the step of a month a year. */
function target(event: KeyboardEvent, at: CalendarDate, place: number) {
  const step = event.shiftKey ? { years: 1 } : { months: 1 };
  switch (event.key) {
    case 'ArrowLeft': return at.subtract({ days: 1 });
    case 'ArrowRight': return at.add({ days: 1 });
    case 'ArrowUp': return at.subtract({ weeks: 1 });
    case 'ArrowDown': return at.add({ weeks: 1 });
    case 'Home': return at.subtract({ days: place });
    case 'End': return at.add({ days: 6 - place });
    case 'PageUp': return at.subtract(step);
    case 'PageDown': return at.add(step);
  }
}

/** The days of one month, in weeks. The space is always that of six weeks, so nothing moves from month to month. */
export function CalendarDays({ at, onMove, chosen, first, last, locale, current, firstDayOfWeek, renderDay, isDateUnavailable, label, now, onChoose }: DaysProps) {
  const start = at.set({ day: 1 }), before = placeInWeek(start, firstDayOfWeek), length = at.calendar.getDaysInMonth(at);
  const weeks = Array.from({ length: Math.ceil((before + length) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, i) => {
      const day = week * 7 + i - before + 1;
      return day >= 1 && day <= length ? at.set({ day }) : null;
    }),
  );

  const cell = (date: CalendarDate) => {
    const iso = date.toString();
    const isOut = (!!first && date.compare(first) < 0) || (!!last && date.compare(last) > 0);
    // The keyboard goes to it too, so that a screen reader tells that it is there and cannot be chosen, as in Select.
    const isOff = isOut || !!isDateUnavailable?.(iso);
    const isAt = date.compare(at) === 0;
    return (
      <button
        key={iso}
        type="button"
        role="gridcell"
        ref={isAt ? current : undefined}
        tabIndex={isAt ? 0 : -1}
        className={styles.day}
        aria-selected={!!chosen && date.compare(chosen) === 0}
        aria-disabled={isOff || undefined}
        aria-current={date.compare(now) === 0 ? 'date' : undefined}
        onFocus={() => { if (!isAt) onMove(date); }} // the arrows go on from here
        onClick={() => (isOff ? onMove(date) : onChoose(iso))} // a press gives it no focus in Safari
      >
        <span aria-hidden="true" className={styles.number}>{date.day}</span>
        <span className={styles.visuallyHidden}>{fullText(date, locale)}</span>
        {renderDay && <span className={styles.mark}>{renderDay(iso)}</span>}
      </button>
    );
  };

  return (
    <div
      role="grid"
      aria-label={label}
      className={styles.days}
      data-marks={renderDay ? '' : undefined}
      onKeyDown={(event) => {
        const next = event.altKey || event.ctrlKey || event.metaKey ? undefined : target(event, at, placeInWeek(at, firstDayOfWeek));
        if (!next) return;
        event.preventDefault(); // or the page would scroll
        onMove(next);
      }}
    >
      <div role="row" className={styles.week}>
        {weekdayNames(locale, firstDayOfWeek).map(({ short, long }) => (
          <span key={long} role="columnheader" aria-label={long} className={styles.weekday}>{short}</span>
        ))}
      </div>
      <div role="rowgroup" className={styles.weeks}>
        {weeks.map((week, i) => (
          <div key={i} role="row" className={styles.week}>
            {week.map((date, i) => (date ? cell(date) : <span key={i} role="gridcell" />))}
          </div>
        ))}
      </div>
    </div>
  );
}
