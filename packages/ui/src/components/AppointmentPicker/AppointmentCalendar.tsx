import { useEffect, useRef, type RefObject } from 'react';
import { TimeSlots, type AppointmentTime } from './TimeSlots';
import type { AppointmentPickerWords } from './words';
import { Calendar, type CalendarOptions } from '../DatePicker/Calendar';
import type { DateTime } from '../DatePicker/date-time';
import styles from './AppointmentPicker.module.css';

/** What the caller knows about the days and their times. */
export interface AppointmentTimes {
  /** The times of a day, `2027-01-15`, in the order they are shown. `null` while they are being looked up, `[]` for none. */
  times: (date: string) => readonly AppointmentTime[] | null;
  /** The times of this day are on the screen from now on: the moment to look them up. */
  onDateShown?: (date: string) => void;
}

interface AppointmentCalendarProps extends CalendarOptions, AppointmentTimes {
  value: DateTime;
  onChange: (value: DateTime) => void;
  words: AppointmentPickerWords;
  size: 'md' | 'lg';
  disabled?: boolean;
  current: RefObject<HTMLButtonElement | null>;
}

/** A month, and below it the times of the chosen day. It has no surface; not exported from the package. */
export function AppointmentCalendar({ value, onChange, times, onDateShown, words, locale, disabled, ...calendar }: AppointmentCalendarProps) {
  const slots = useRef<HTMLDivElement>(null);
  const wasPressed = useRef(false);

  const shown = useRef(onDateShown);
  useEffect(() => { shown.current = onDateShown; });
  useEffect(() => { if (value.date) shown.current?.(value.date); }, [value.date]);

  // On a small screen the times are below the edge: without this, nothing would seem to happen.
  useEffect(() => {
    if (wasPressed.current) slots.current!.scrollIntoView({ block: 'nearest' });
    wasPressed.current = false;
  }, [value.date]);

  return (
    <fieldset role="presentation" disabled={disabled} className={styles.panel} data-size={calendar.size}>
      <Calendar
        {...calendar}
        {...{ words, locale }}
        value={value.date}
        staysOpen
        onChoose={(date) => {
          if (date === value.date) return;
          wasPressed.current = true;
          onChange({ date, time: '' }); // 13:00 on another day is another choice
        }}
      />
      <TimeSlots {...{ words, locale, disabled }} ref={slots} date={value.date} time={value.time} times={value.date ? times(value.date) : []} onChoose={(time) => onChange({ date: value.date, time })} />
    </fieldset>
  );
}
