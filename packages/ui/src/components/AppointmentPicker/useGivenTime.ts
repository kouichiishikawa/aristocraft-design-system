import { useEffect, type RefObject } from 'react';
import type { AppointmentTimes } from './AppointmentCalendar';
import { isFree } from './TimeSlots';
import type { AppointmentPickerWords } from './words';
import { joinDateTime, timeText, type DateTime } from '../DatePicker/date-time';
import { givenProblem, type DateLimits } from '../DatePicker/useDateText';
import { useLeft } from '../DatePicker/useLeft';

interface Options extends DateLimits, Pick<AppointmentTimes, 'times'> {
  /** Around the input that the browser checks. */
  slot: RefObject<HTMLElement | null>;
  value: DateTime;
  locale: string;
  words: AppointmentPickerWords;
  /** False when it is disabled or read-only: what the app gave is then not checked. */
  canCorrect: boolean;
}

/**
 * Checks the value: only a free time can be chosen here, but the app may give another one, or it is taken later. It is
 * never taken away. It stops the form from the start, and the error is shown once the user has left. While the times
 * are looked up, nobody knows whether it is free, and nothing is stopped for that.
 */
export function useGivenTime({ slot, value, canCorrect, times, ...reading }: Options) {
  const { hasLeft, leave, forget } = useLeft(joinDateTime(value));
  const problem = canCorrect && value.date ? givenProblem(value.date, reading) ?? timeProblem() : undefined;

  function timeProblem() {
    const all = times(value.date);
    if (all && !isFree(all, value.time)) return reading.words.timeTaken(timeText(value.time, reading.locale));
  }

  // Also for a form that lets the browser check, and for `form.checkValidity()` in one that does not.
  useEffect(() => slot.current!.querySelector('input')!.setCustomValidity(problem ?? ''), [slot, problem]);

  useEffect(() => {
    const { ownerDocument } = slot.current!;
    const onReset = (event: Event) => { if (!event.defaultPrevented && event.target === slot.current?.querySelector('input')?.form) forget(); };
    ownerDocument.addEventListener('reset', onReset);
    return () => ownerDocument.removeEventListener('reset', onReset);
  }, [slot, forget]);

  return { error: hasLeft ? problem : undefined, leave };
}
