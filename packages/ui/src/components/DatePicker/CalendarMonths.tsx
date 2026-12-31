import type { CalendarDate } from '@internationalized/date';
import type { KeyboardEvent } from 'react';
import type { GridProps } from './Calendar';
import { monthText, yearMonthText } from './date';
import styles from './Calendar.module.css';

interface MonthsProps extends GridProps {
  label: string;
  /** Goes to the days of this month. */
  onChoose: (date: CalendarDate) => void;
}

function target({ key }: KeyboardEvent, at: CalendarDate) {
  const place = (at.month - 1) % 3;
  switch (key) {
    case 'ArrowLeft': return at.subtract({ months: 1 });
    case 'ArrowRight': return at.add({ months: 1 });
    case 'ArrowUp': return at.subtract({ months: 3 });
    case 'ArrowDown': return at.add({ months: 3 });
    case 'Home': return at.subtract({ months: place });
    case 'End': return at.add({ months: 2 - place });
    case 'PageUp': return at.subtract({ years: 1 });
    case 'PageDown': return at.add({ years: 1 });
  }
}

/** The twelve months of a year. A month without a day from `min` to `max` cannot be chosen. */
export function CalendarMonths({ at, onMove, chosen, range, first, last, locale, current, label, onChoose }: MonthsProps) {
  const cell = (month: number) => {
    const date = at.set({ month }), start = date.set({ day: 1 });
    const isOff = (!!first && start.add({ months: 1 }).compare(first) <= 0) || (!!last && start.compare(last) > 0);
    const isChosen = (range ? [range.start, range.end] : [chosen]).some((day) => day?.year === at.year && day.month === month);
    return (
      <button
        key={month}
        type="button"
        role="gridcell"
        ref={month === at.month ? current : undefined}
        tabIndex={month === at.month ? 0 : -1}
        className={styles.month}
        data-chosen={isChosen || undefined}
        aria-selected={isChosen}
        aria-disabled={isOff || undefined}
        aria-label={yearMonthText(date, locale)}
        onFocus={() => { if (month !== at.month) onMove(date); }} // as in CalendarDays
        onClick={() => (isOff ? onMove(date) : onChoose(date))}
      >
        <span className={styles.number}>{monthText(date, locale, 'short')}</span>
      </button>
    );
  };
  return (
    <div
      role="grid"
      aria-label={label}
      aria-multiselectable={range ? true : undefined}
      className={styles.months}
      onKeyDown={(event) => {
        const next = event.altKey || event.ctrlKey || event.metaKey ? undefined : target(event, at);
        if (!next) return;
        event.preventDefault();
        onMove(next);
      }}
    >
      {[0, 3, 6, 9].map((before) => <div key={before} role="row" className={styles.quarter}>{[1, 2, 3].map((i) => cell(before + i))}</div>)}
    </div>
  );
}
