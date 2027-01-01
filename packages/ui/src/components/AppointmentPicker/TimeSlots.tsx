import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useId, type Ref } from 'react';
import type { AppointmentPickerWords } from './words';
import { toDate } from '../DatePicker/date';
import { timeText, weekdayText } from '../DatePicker/date-time';
import { Spinner } from '../Spinner/Spinner';
import styles from './TimeSlots.module.css';

export interface AppointmentTime {
  /** `HH:mm`, e.g. `13:00`. */
  time: string;
  /** Taken: shown with a line through it, and it cannot be chosen. */
  disabled?: boolean;
}

export const isFree = (times: readonly AppointmentTime[] | null, time: string) => !!times?.some((slot) => slot.time === time && !slot.disabled);

interface TimeSlotsProps {
  /** `''` before one is chosen. */
  date: string;
  time: string;
  /** Null while they are being looked up. */
  times: readonly AppointmentTime[] | null;
  onChoose: (time: string) => void;
  locale: string;
  words: AppointmentPickerWords;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/** The times of a day, as buttons of which one is chosen. It is as high as two rows also when there are none. Not exported from the package. */
export function TimeSlots({ date, time, times, onChoose, locale, words, disabled, ref }: TimeSlotsProps) {
  const titleId = useId();
  const day = toDate(date);
  const free = times?.filter((slot) => !slot.disabled).length ?? 0;
  const title = day && words.timesOf(weekdayText(day, locale));
  const note = !day ? words.noDay : !times ? words.loading : !free ? words.noTimes : undefined;
  return (
    <div ref={ref} className={styles.root}>
      {title && <p id={titleId} className={styles.title}>{title}</p>}
      {note ? (
        <div className={styles.message} data-alone={day ? undefined : ''}>
          {day && !times && <Spinner size="sm" className={styles.spinner} role="presentation" aria-label={undefined} />}
          <p className={styles.note}>{note}</p>
        </div>
      ) : (
        <RadioGroup
          key={date}
          aria-labelledby={titleId}
          className={styles.times}
          value={time}
          onValueChange={onChoose}
          disabled={disabled}
          form="" // the picker sends the day and the time together
        >
          {times!.map((slot) => (
            <Radio.Root key={slot.time} value={slot.time} disabled={slot.disabled} nativeButton render={<button type="button" />} className={styles.slot} data-taken={slot.disabled || undefined}>
              {timeText(slot.time, locale)}
            </Radio.Root>
          ))}
        </RadioGroup>
      )}
      {/* The focus stays on the day, so this tells what has appeared below. */}
      <span className={styles.visuallyHidden} aria-live="polite">{title && [title, note ?? words.freeTimes(free)].join(' ')}</span>
    </div>
  );
}
