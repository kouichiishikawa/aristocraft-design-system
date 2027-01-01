'use client';

import { useRef, type ComponentPropsWithRef, type KeyboardEvent } from 'react';
import { Calendar, type CalendarOptions } from './Calendar';
import { fieldPattern, fullText, toDate, type Weekday } from './date';
import { PickerPopover, PickerSheet, usePickerSurface } from './PickerSurface';
import { useDateText } from './useDateText';
import { wordsOf, type DatePickerWords } from './words';
import { useChoiceValue } from '../Checkbox/useChoice';
import type { FieldProps } from '../TextField/Field';
import { TextField, type TextFieldSize } from '../TextField/TextField';

export type DatePickerSize = TextFieldSize;
export type { DatePickerWords, Weekday };

export interface DatePickerProps
  extends FieldProps,
    Partial<CalendarOptions>,
    Omit<ComponentPropsWithRef<'input'>, keyof FieldProps | keyof CalendarOptions | 'size' | 'type' | 'value' | 'defaultValue' | 'children' | 'aria-invalid' | 'onBlur'> {
  /** `YYYY-MM-DD`, e.g. `2027-01-15`, or `''` for none. The form sends the same. */
  value?: string;
  defaultValue?: string;
  /** The user chose a day, or left the field with another one in it. `''` when the field is empty or holds no possible date. */
  onValueChange?: (value: string) => void;
  /** The first and the last day that can be chosen, `YYYY-MM-DD`. */
  min?: string;
  max?: string;
  /** Days between them that cannot be chosen, such as closed or booked ones. */
  isDateUnavailable?: (date: string) => boolean;
  /** Height: sm 32px, md 40px, lg 48px, the same as TextField. */
  size?: DatePickerSize;
  /** The user has left the field and its calendar. */
  onBlur?: () => void;
  /** Own words in place of the Japanese or English ones. */
  words?: Partial<DatePickerWords>;
}

/**
 * One day, typed or chosen in a calendar. `ref` and every prop that is not listed go to the `<input>`; `className` and
 * `style` go to the root.
 */
export function DatePicker({
  label,
  error,
  disabled,
  readOnly,
  size = 'md',
  value,
  defaultValue = '',
  onValueChange,
  min,
  max,
  isDateUnavailable,
  locale = 'ja-JP',
  firstDayOfWeek = 0,
  today,
  renderDay,
  words: ownWords,
  name,
  form,
  placeholder,
  onKeyDown,
  onBlur,
  ref,
  ...rest
}: DatePickerProps) {
  const words = wordsOf(locale, ownWords);
  const slot = useRef<HTMLSpanElement>(null); // around the hidden input, which knows the form
  const input = useRef<HTMLInputElement>(null);
  const { current: own, setOwn } = useChoiceValue(slot, value, defaultValue);
  const current = toDate(own) ? own : ''; // never sends what is no date
  const change = (next: string) => { setOwn(next); onValueChange?.(next); };
  const field = useDateText({ input, value: current, onChange: change, locale, words, min, max, isDateUnavailable, canCorrect: !disabled && !readOnly });

  const surface = usePickerSurface({ isInput: (element) => element === input.current, canOpen: !disabled && !readOnly, onOpen: field.commit, onLeave: () => { field.leave(); onBlur?.(); } });

  const title = words.title(label);
  const calendar = (
    <Calendar
      {...{ words, min, max, isDateUnavailable, locale, firstDayOfWeek, today, renderDay }}
      size={surface.isSheet ? 'lg' : 'md'}
      value={current}
      current={surface.day}
      onChoose={(next) => { field.drop(); if (next !== current) change(next); surface.setOpen(false); }}
    />
  );
  const chosen = toDate(current);
  return (
    <>
      <TextField
        autoComplete="off"
        {...rest}
        {...{ label, disabled, readOnly, size, form }}
        ref={(element) => {
          input.current = element;
          if (typeof ref === 'function') return ref(element);
          if (ref) ref.current = element;
        }}
        error={field.error ?? error}
        placeholder={placeholder ?? fieldPattern(locale, words)}
        value={field.text}
        onValueChange={field.type}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          onKeyDown?.(event);
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) { field.commit(); field.leave(); } // before the form is sent
        }}
        onBlur={(event) => { field.commit(); field.leave(); surface.leave(event.relatedTarget); }}
        after={!readOnly && (
          <PickerPopover
            {...{ surface, size, disabled, title }}
            label={chosen ? words.change(fullText(chosen, locale)) : words.open}
            closeLabel={words.close}
            anchor={() => input.current?.parentElement ?? null}
          >
            {calendar}
          </PickerPopover>
        )}
      />
      <span ref={slot} hidden><input type="hidden" {...{ name, form, disabled }} value={current} /></span>
      {!readOnly && <PickerSheet {...{ surface, title }} closeLabel={words.close}>{calendar}</PickerSheet>}
    </>
  );
}
