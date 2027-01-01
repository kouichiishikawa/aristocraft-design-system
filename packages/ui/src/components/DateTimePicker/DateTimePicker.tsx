'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { useEffect, useId, useRef, type ComponentPropsWithoutRef, type Ref } from 'react';
import { outside, limitOf, useDateTime, type TimeLimits } from './useDateTime';
import { dateTimeWordsOf, type DateTimePickerWords } from './words';
import { useChoiceValue } from '../Checkbox/useChoice';
import { Calendar, type CalendarOptions } from '../DatePicker/Calendar';
import { fieldPattern, fieldText, fullText, toDate } from '../DatePicker/date';
import { joinDateTime, NOTHING, splitDateTime, timesOfDay, timeText } from '../DatePicker/date-time';
import { PickerPopover, PickerSheet, usePickerSurface } from '../DatePicker/PickerSurface';
import { useDateText } from '../DatePicker/useDateText';
import { Select } from '../Select/Select';
import { focusControl, invalidProps, RequiredMark, SupportText, type FieldProps } from '../TextField/Field';
import type { TextFieldSize } from '../TextField/TextField';
import fieldStyles from '../TextField/Field.module.css';
import textStyles from '../TextField/TextField.module.css';
import styles from './DateTimePicker.module.css';

export type DateTimePickerSize = TextFieldSize;
export type { DateTimePickerWords };

export interface DateTimePickerProps
  extends FieldProps,
    TimeLimits,
    Partial<Omit<CalendarOptions, 'min' | 'max'>>,
    Omit<ComponentPropsWithoutRef<'div'>, keyof FieldProps | 'defaultValue' | 'children' | 'onBlur'> {
  /** `YYYY-MM-DDTHH:mm`, e.g. `2027-01-15T13:00`, or `''` for none. Without a time zone. The form sends the same. */
  value?: string;
  defaultValue?: string;
  /** Both are there, or no longer are: then it is `''`. */
  onValueChange?: (value: string) => void;
  name?: string;
  form?: string;
  /** Minutes between the times in the list, from midnight on. */
  step?: number;
  /** Shown but fixed. */
  readOnly?: boolean;
  /** Height: sm 32px, md 40px, lg 48px, the same as TextField. */
  size?: DateTimePickerSize;
  /** The user has left both controls and what they open. */
  onBlur?: () => void;
  /** Own words in place of the Japanese or English ones. */
  words?: Partial<DateTimePickerWords>;
  /** The input of the date, so that a form can move the focus to it. */
  ref?: Ref<HTMLInputElement>;
}

/** A day, typed or chosen in a calendar, and a time from a list, as one value. Every prop that is not listed goes to the root. */
export function DateTimePicker({
  label, hideLabel = false, description, error, required = false, disabled = false, fullWidth = true, className,
  readOnly = false, size = 'md', value, defaultValue = '', onValueChange, name, form, step = 30,
  min, max, isDateUnavailable, renderDay, locale = 'ja-JP', firstDayOfWeek = 0, today, words: ownWords, onBlur, ref, ...rest
}: DateTimePickerProps) {
  const words = dateTimeWordsOf(locale, ownWords);
  const labelId = useId(), helpId = useId();
  const root = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  const slot = useRef<HTMLSpanElement>(null); // around the hidden input, which knows the form
  const { current: own, setOwn } = useChoiceValue(slot, value, defaultValue);
  const current = joinDateTime(splitDateTime(own)); // never sends what is no day and time
  const canCorrect = !disabled && !readOnly;
  const both = useDateTime({ input, value: current, onChange: (next) => { setOwn(next); onValueChange?.(next); }, locale, words, min, max, canCorrect });
  const { date, time } = both.parts;

  const days = { min: limitOf(min).date, max: limitOf(max).date, isDateUnavailable };
  const field = useDateText({
    input, value: date, locale, words, canCorrect, ...days,
    // An emptied date takes the time with it. One that cannot be read keeps it, for the next try.
    onChange: (next) => both.change({ date: next }),
    onEmpty: () => both.change(NOTHING),
  });

  /** The two and what they open are one field. The focus only arrives elsewhere after the event. */
  const settle = () => setTimeout(() => {
    if (!root.current || root.current.contains(document.activeElement) || root.current.querySelector('[aria-expanded="true"]')) return;
    field.leave();
    both.leave();
    onBlur?.();
  });
  const surface = usePickerSurface({ isInput: (element) => element === input.current, canOpen: canCorrect, onOpen: field.commit, onLeave: settle });

  const found = field.problem ?? both.problem?.message;
  const problem = field.error ? { message: field.error, at: 'date' } : both.problem?.isEarly ? undefined : both.problem;
  const message = problem?.message ?? error;
  // Also for a form that lets the browser check. After the effect of useDateText, which only knows the date.
  useEffect(() => input.current?.setCustomValidity(found ?? ''));

  const title = words.title(label);
  const calendar = (
    <Calendar
      {...{ words, ...days, locale, firstDayOfWeek, today, renderDay }}
      size={surface.isSheet ? 'lg' : 'md'}
      value={date}
      current={surface.day}
      onChoose={(next) => { field.drop(); both.change({ date: next }); surface.setOpen(false); }}
    />
  );
  const times = timesOfDay(step);
  const options = [
    ...(time && !required ? [{ value: '', label: words.noTime }] : []),
    ...(time && !times.includes(time) ? [...times, time].sort() : times).map((at) => ({ value: at, label: timeText(at, locale), disabled: !!outside({ date, time: at }, { min, max }) })),
  ];
  const chosen = toDate(date);
  return (
    <>
      <BaseField.Root
        {...rest}
        ref={root}
        role="group"
        aria-labelledby={labelId}
        disabled={disabled}
        invalid={Boolean(message)}
        className={className ? `${fieldStyles.root} ${className}` : fieldStyles.root}
        data-full-width={fullWidth || undefined}
      >
        <span id={labelId} className={hideLabel ? fieldStyles.visuallyHidden : `${fieldStyles.label} ${styles.label}`} onClick={() => input.current?.focus()}>
          {label}
          {required && <RequiredMark />}
        </span>
        <div className={styles.fields}>
          <div className={styles.date} data-widest={fieldText(toDate('2000-10-20')!, locale)}>
            <div className={`${fieldStyles.box} ${textStyles.box}`} data-size={size} data-shape="rounded" onMouseDown={(event) => focusControl(event, input)}>
              <input
                ref={(element) => {
                  input.current = element;
                  if (typeof ref === 'function') return ref(element);
                  if (ref) ref.current = element;
                }}
                className={`${fieldStyles.control} ${textStyles.control}`}
                autoComplete="off"
                aria-label={words.dateOf(label)}
                aria-describedby={message || description ? helpId : undefined}
                {...invalidProps(problem ? problem.at === 'date' : error)}
                {...{ required, disabled, readOnly, form }}
                placeholder={fieldPattern(locale, words)}
                value={field.text}
                onChange={(event) => field.type(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { field.commit(); field.leave(); both.leave(); } }} // before the form is sent
                onBlur={(event) => { field.commit(); field.leave(); surface.leave(event.relatedTarget); }}
              />
              {!readOnly && (
                <div className={`${textStyles.slot} ${textStyles.after}`}>
                  <PickerPopover
                    {...{ surface, size, disabled, title }}
                    label={chosen ? words.change(fullText(chosen, locale)) : words.open}
                    closeLabel={words.close}
                    anchor={() => input.current?.parentElement ?? null}
                  >
                    {calendar}
                  </PickerPopover>
                </div>
              )}
            </div>
          </div>
          {/* Base UI gives it the text below: it is a field in a field. */}
          <div className={styles.time} data-widest={timeText('20:00', locale)}>
            <Select
              label={words.timeOf(label)}
              hideLabel
              placeholder={words.time}
              {...{ options, size, required, disabled, readOnly, form }}
              value={time}
              onValueChange={(next) => both.change({ time: next })}
              onBlur={settle}
              {...invalidProps(problem ? problem.at === 'time' : error)}
            />
          </div>
        </div>
        {(message || description) && <div id={helpId}><SupportText description={description} error={message} /></div>}
      </BaseField.Root>
      <span ref={slot} hidden><input type="hidden" {...{ name, form, disabled }} value={current} /></span>
      {!readOnly && <PickerSheet {...{ surface, title }} closeLabel={words.close}>{calendar}</PickerSheet>}
    </>
  );
}
