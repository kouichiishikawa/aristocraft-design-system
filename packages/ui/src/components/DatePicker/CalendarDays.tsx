import type { CalendarDate } from '@internationalized/date';
import type { CSSProperties, KeyboardEvent } from 'react';
import type { CalendarOptions, GridProps } from './Calendar';
import { fullText, placeInWeek, weekdayNames } from './date';
import { rangeDays, type Band } from './range-days';
import styles from './Calendar.module.css';

interface DaysProps extends GridProps, Pick<CalendarOptions, 'firstDayOfWeek' | 'renderDay' | 'isDateUnavailable'> {
  label: string;
  now: CalendarDate;
  onChoose: (date: CalendarDate) => void;
  /** Only for a range: the day that would be the second one. */
  pointed: CalendarDate | null;
  onPoint: (to: CalendarDate | 'keys' | null) => void;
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
export function CalendarDays({ at, onMove, chosen, range, first, last, locale, current, firstDayOfWeek, renderDay, isDateUnavailable, label, now, onChoose, pointed, onPoint }: DaysProps) {
  const start = at.set({ day: 1 }), before = placeInWeek(start, firstDayOfWeek), length = at.calendar.getDaysInMonth(at);
  const weeks = Array.from({ length: Math.ceil((before + length) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, i) => {
      const day = week * 7 + i - before + 1;
      return day >= 1 && day <= length ? at.set({ day }) : null;
    }),
  );

  const isClosed = (date: CalendarDate) =>
    (!!first && date.compare(first) < 0) || (!!last && date.compare(last) > 0) || !!isDateUnavailable?.(date.toString());
  const days = range && rangeDays(range, { at, pointed: pointed && !isClosed(pointed) ? pointed : null, isDateUnavailable });

  const cell = (date: CalendarDate) => {
    const iso = date.toString();
    // The keyboard goes to it too, so that a screen reader tells that it is there and cannot be chosen, as in Select.
    const isOff = isClosed(date) || !!days?.isBlocked(date);
    const isAt = date.compare(at) === 0;
    const isChosen = days ? days.isEdge(date) : !!chosen && date.compare(chosen) === 0;
    return (
      <button
        key={iso}
        type="button"
        role="gridcell"
        ref={isAt ? current : undefined}
        tabIndex={isAt ? 0 : -1}
        className={styles.day}
        data-chosen={isChosen || undefined}
        aria-selected={isChosen || !!days?.isInside(date)}
        aria-disabled={isOff || undefined}
        aria-current={date.compare(now) === 0 ? 'date' : undefined}
        onFocus={() => { if (!isAt) onMove(date); }} // the arrows go on from here
        onClick={() => (isOff ? onMove(date) : onChoose(date))} // a press gives it no focus in Safari
        onPointerEnter={days && ((event) => { if (event.pointerType === 'mouse') onPoint(date); })}
      >
        <span aria-hidden="true" className={styles.number}>{date.day}</span>
        <span className={styles.visuallyHidden}>{fullText(date, locale)}{days?.wordOf(date)}</span>
        {renderDay && <span className={styles.mark}>{renderDay(iso)}</span>}
      </button>
    );
  };

  return (
    <div
      role="grid"
      aria-label={label}
      aria-multiselectable={days ? true : undefined}
      className={styles.days}
      data-marks={renderDay ? '' : undefined}
      onKeyDown={(event) => {
        const next = event.altKey || event.ctrlKey || event.metaKey ? undefined : target(event, at, placeInWeek(at, firstDayOfWeek));
        if (!next) return;
        event.preventDefault(); // or the page would scroll
        if (days) onPoint('keys');
        onMove(next);
      }}
      onPointerLeave={days && (() => onPoint(null))}
    >
      <div role="row" className={styles.week}>
        {weekdayNames(locale, firstDayOfWeek).map(({ short, long }) => (
          <span key={long} role="columnheader" aria-label={long} className={styles.weekday}>{short}</span>
        ))}
      </div>
      <div role="rowgroup" className={styles.weeks} data-range={days ? '' : undefined}>
        {weeks.map((week, i) => (
          <div key={i} role="row" className={styles.week}>
            {days && <WeekBand band={days.bandOf(week)} />}
            {week.map((date, i) => (date ? cell(date) : <span key={i} role="gridcell" />))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Lies below the days of one week. The words of the days say the same. */
const WeekBand = ({ band }: { band: Band | null }) => band && (
  <span
    aria-hidden="true"
    className={styles.band}
    data-start={band.start}
    data-end={band.end}
    data-preview={band.isPreview || undefined}
    style={{ '--from': band.from + 1, '--to': band.to + 2 } as CSSProperties}
  />
);
