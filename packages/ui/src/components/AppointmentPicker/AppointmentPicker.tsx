'use client';

import { Calendar as CalendarIcon } from 'lucide-react';
import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { AppointmentCalendar, type AppointmentTimes } from './AppointmentCalendar';
import { AppointmentFrame, type FrameProps } from './AppointmentFrame';
import { isFree, type AppointmentTime } from './TimeSlots';
import { useGivenTime } from './useGivenTime';
import { appointmentWordsOf, type AppointmentPickerWords } from './words';
import { useChoiceValue } from '../Checkbox/useChoice';
import type { CalendarOptions } from '../DatePicker/Calendar';
import { toDate } from '../DatePicker/date';
import { isSameTime, joinDateTime, NOTHING, splitDateTime, timeText, weekdayText, type DateTime } from '../DatePicker/date-time';
import { PickerPopover, PickerSheet, usePickerSurface } from '../DatePicker/PickerSurface';
import type { DateLimits } from '../DatePicker/useDateText';
import { PickerActions, PickerFooter, PickerSummary } from '../DateRangePicker/PickerFooter';
import { Icon } from '../Icon/Icon';
import { invalidProps } from '../TextField/Field';
import type { TextFieldSize } from '../TextField/TextField';
import fieldStyles from '../TextField/Field.module.css';
import textStyles from '../TextField/TextField.module.css';
import selectStyles from '../Select/Select.module.css';
import styles from './AppointmentPicker.module.css';

export type AppointmentPickerSize = TextFieldSize;
export type { AppointmentPickerWords, AppointmentTime };

interface CommonProps extends FrameProps, AppointmentTimes, Partial<CalendarOptions> {
  /** `YYYY-MM-DDTHH:mm`, e.g. `2027-01-15T13:00`, or `''` for none. Without a time zone. The form sends the same. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The user has left the field and its calendar. */
  onBlur?: () => void;
  /** Own words in place of the Japanese or English ones. */
  words?: Partial<AppointmentPickerWords>;
}

interface FieldFormProps {
  inline?: false;
  /** Shown but fixed. */
  readOnly?: boolean;
  /** Height: sm 32px, md 40px, lg 48px, the same as TextField. */
  size?: AppointmentPickerSize;
  /** The field, so that a form can move the focus to it. */
  ref?: Ref<HTMLButtonElement>;
}

interface InlineFormProps {
  /** Stands on the page instead of opening from a field. A press on a time is then the choice: there is nothing to confirm. */
  inline: true;
  readOnly?: never;
  size?: never;
  /** The day that Tab goes to. */
  ref?: Ref<HTMLButtonElement>;
}

export type AppointmentPickerProps = CommonProps & (FieldFormProps | InlineFormProps);

/** One of the free times of a day. For a time that the user is free to name, use DateTimePicker. */
export function AppointmentPicker({ inline, readOnly, size, ...props }: AppointmentPickerProps) {
  return inline ? <OnPage {...props} /> : <InField {...props} {...{ readOnly, size }} />;
}

/** Fills in what is left out, and tells what of the props belongs to the calendar. */
function useAppointment({ value, defaultValue = '', onValueChange, words: own, times, onDateShown, min, max, isDateUnavailable, renderDay, locale = 'ja-JP', firstDayOfWeek = 0, today, onBlur, readOnly, ...frame }: CommonProps & Pick<FieldFormProps, 'readOnly'>) {
  const slot = useRef<HTMLSpanElement>(null);
  const choice = useChoiceValue(slot, value, defaultValue);
  const current = splitDateTime(choice.current); // never sends what is no day and time
  const change = (next: string) => { choice.setOwn(next); onValueChange?.(next); };
  const words = appointmentWordsOf(locale, own);
  const calendar = { words, times, onDateShown, min, max, isDateUnavailable, renderDay, locale, firstDayOfWeek, today };
  const given = useGivenTime({ ...calendar, slot, value: current, canCorrect: !frame.disabled && !readOnly });
  const leave = () => { given.leave(); onBlur?.(); };
  return { slot, current, change, leave, words, frame: { ...frame, error: given.error ?? frame.error }, calendar };
}

function setRef<T>(ref: Ref<T> | undefined, element: T | null) {
  if (typeof ref === 'function') ref(element);
  else if (ref) ref.current = element;
}

function OnPage({ ref, ...props }: CommonProps & Pick<InlineFormProps, 'ref'>) {
  const { slot, current, change, leave, frame, calendar } = useAppointment(props);
  /** A day without a time yet. It goes with a reset of the form, and once a time makes a value of it. */
  const { current: day, setOwn: setDay } = useChoiceValue(slot, undefined, '');
  const at = useRef<HTMLButtonElement>(null);
  const isPressing = useRef(false); // Safari gives a pressed button no focus: the calendar would seem to be left
  const value = current.date ? current : { date: day, time: '' };
  useImperativeHandle(ref, () => at.current!); // another day after each move
  return (
    <AppointmentFrame
      {...frame} valueRef={slot} isGroup value={joinDateTime(current)} onFocusControl={() => at.current?.focus()}
      onMouseDown={() => { isPressing.current = true; setTimeout(() => { isPressing.current = false; }); }}
      onBlur={(event) => { if (!isPressing.current && !event.currentTarget.contains(event.relatedTarget)) leave(); }}
    >
      {() => (
        <AppointmentCalendar
          {...calendar}
          disabled={frame.disabled}
          size="md"
          current={at}
          value={value}
          onChange={(next) => {
            setDay(next.time ? '' : next.date);
            const joined = joinDateTime(next);
            if (joined !== joinDateTime(current)) change(joined); // what is sent is always what is seen
          }}
        />
      )}
    </AppointmentFrame>
  );
}

function InField({ readOnly = false, size = 'md', ref, ...props }: CommonProps & Omit<FieldFormProps, 'inline'>) {
  const { slot, current, change, leave, words, frame, calendar } = useAppointment({ ...props, readOnly });
  const { label, required, disabled, error } = frame;
  const { locale, times } = calendar;
  /** What is chosen in the open calendar, and not yet the value. */
  const [pending, setPending] = useState(NOTHING);
  const surface = usePickerSurface({
    isInput: () => false,
    canOpen: !disabled && !readOnly,
    onOpen: () => setPending(current),
    onLeave: leave,
  });

  const textOf = ({ date, time }: DateTime) => {
    const day = weekdayText(toDate(date)!, locale);
    return time ? words.dayAndTime(day, timeText(time, locale)) : day;
  };
  const actions = {
    words,
    canClear: pending.date !== '',
    // The times can change while it is open. Nothing is a choice too, when there was something.
    canConfirm: pending.time ? isSameTime(pending, current) || (isOpenDay(pending.date, calendar) && isFree(times(pending.date), pending.time)) : !pending.date && current.date !== '',
    onClear: () => setPending(NOTHING),
    onConfirm: () => {
      if (!isSameTime(pending, current)) change(joinDateTime(pending));
      surface.setOpen(false);
    },
  };
  const summary = <span>{pending.date ? textOf(pending) : words.chooseBoth}</span>;
  const title = words.title(label);
  const content = (
    <>
      <AppointmentCalendar {...calendar} size={surface.isSheet ? 'lg' : 'md'} current={surface.day} value={pending} onChange={setPending} />
      {surface.isSheet && <PickerSummary>{summary}</PickerSummary>}
    </>
  );
  return (
    <>
      <AppointmentFrame {...frame} {...{ readOnly }} valueRef={slot} value={joinDateTime(current)} onFocusControl={() => surface.button.current?.focus()}>
        {(ids) => {
          // A combobox, like Select: only then can it be required, wrong or fixed for a screen reader.
          const field = (
            <button
              ref={(element) => { surface.button.current = element; setRef(ref, element); }}
              type="button"
              role="combobox"
              aria-haspopup="dialog"
              aria-expanded={surface.open}
              aria-labelledby={ids.label}
              aria-describedby={ids.help}
              aria-required={required || undefined}
              aria-readonly={readOnly || undefined}
              {...invalidProps(error)}
              disabled={disabled}
              className={`${fieldStyles.box} ${textStyles.box} ${selectStyles.trigger}`}
              data-size={size}
              data-shape="rounded"
              data-readonly={readOnly || undefined}
              onMouseDown={surface.press}
              onBlur={(event) => surface.leave(event.relatedTarget)}
            >
              <span className={selectStyles.content}>
                <span className={selectStyles.line} data-placeholder={current.date ? undefined : ''}>
                  <span className={selectStyles.value}>{current.date ? textOf(current) : words.placeholder}</span>
                </span>
              </span>
              {!readOnly && <span className={styles.icon}><Icon icon={CalendarIcon} size="sm" /></span>}
            </button>
          );
          if (readOnly) return field;
          return (
            <PickerPopover {...{ surface, title }} trigger={field} closeLabel={words.close} anchor={() => surface.button.current} footer={<PickerFooter {...actions} summary={summary} />}>
              {content}
            </PickerPopover>
          );
        }}
      </AppointmentFrame>
      {!readOnly && <PickerSheet {...{ surface, title }} closeLabel={words.close} actions={<PickerActions {...actions} />}>{content}</PickerSheet>}
    </>
  );
}

const isOpenDay = (date: string, { min, max, isDateUnavailable }: DateLimits) =>
  !(toDate(min) && date < min!) && !(toDate(max) && date > max!) && !isDateUnavailable?.(date);
