'use client';

import { Popover } from '@base-ui/react/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { useRef, useState, type ComponentPropsWithRef, type KeyboardEvent, type Ref } from 'react';
import { Calendar, type CalendarOptions } from './Calendar';
import { fieldPattern, fullText, toDate, type Weekday } from './date';
import { useDateText } from './useDateText';
import { wordsOf, type DatePickerWords } from './words';
import { useChoiceValue } from '../Checkbox/useChoice';
import { Drawer } from '../Drawer/Drawer';
import { IconButton } from '../IconButton/IconButton';
import type { FieldProps } from '../TextField/Field';
import { TextField, type TextFieldSize } from '../TextField/TextField';
import styles from './DatePicker.module.css';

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

/** breakpoint.sm. No CSS variable works in a media query. */
const NARROW = '(width < 480px)';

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
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const day = useRef<HTMLButtonElement>(null);
  const { current: own, setOwn } = useChoiceValue(slot, value, defaultValue);
  const current = toDate(own) ? own : ''; // never sends what is no date
  const change = (next: string) => { setOwn(next); onValueChange?.(next); };
  const field = useDateText({ input, value: current, onChange: change, locale, words, min, max, isDateUnavailable });

  const [wantsOpen, setWantsOpen] = useState(false);
  const [isSheet, setSheet] = useState(false);
  const open = wantsOpen && !disabled && !readOnly;
  /** The size of the screen counts when it opens. It does not change its form in the user's hand. */
  const setOpen = (next: boolean) => {
    if (next) { field.commit(); setSheet(window.matchMedia(NARROW).matches); }
    setWantsOpen(next);
  };

  const isInside = (element: Element | null) => !!element && (element === input.current || element === button.current || !!popup.current?.contains(element));
  const leave = (to: Element | null) => { if (!open && !isInside(to)) onBlur?.(); };

  const title = words.title(label);
  const calendar = (
    <Calendar
      {...{ words, min, max, isDateUnavailable, locale, firstDayOfWeek, today, renderDay }}
      size={isSheet ? 'lg' : 'md'}
      value={current}
      current={day}
      onChoose={(next) => { field.drop(); if (next !== current) change(next); setOpen(false); }}
    />
  );
  const chosen = toDate(current);
  const trigger = (
    <IconButton
      ref={button as Ref<HTMLElement> as Ref<HTMLButtonElement>}
      icon={CalendarIcon}
      label={chosen ? words.change(fullText(chosen, locale)) : words.open}
      size={size === 'lg' ? 'md' : 'sm'}
      tooltip={false} // the focus comes back here after each choice, and the name would cover the label
      className={size === 'sm' ? `${styles.button} ${styles.flush}` : styles.button}
      disabled={disabled}
      // Safari gives a button no focus when it is pressed, so there would be nothing to come back to.
      onMouseDown={(event) => { event.preventDefault(); button.current?.focus(); }}
      onBlur={(event) => leave(event.relatedTarget)}
    />
  );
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
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) field.commit(); // before the form is sent
        }}
        onBlur={(event) => { field.commit(); leave(event.relatedTarget); }}
        after={
          <>
            <span ref={slot} hidden><input type="hidden" {...{ name, form, disabled }} value={current} /></span>
            {!readOnly && (
              <Popover.Root
                open={open && !isSheet}
                onOpenChange={setOpen}
                onOpenChangeComplete={(next) => { if (!next) leave(document.activeElement); }}
              >
                <Popover.Trigger render={trigger} />
                <Popover.Portal>
                  <Popover.Positioner className={styles.positioner} anchor={() => input.current?.parentElement ?? null} align="start" sideOffset={4 /* space.100 */}>
                    <Popover.Popup ref={popup} className={styles.popup} aria-label={title} initialFocus={day} finalFocus={button}>
                      <div className={styles.scroll}>{calendar}</div>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            )}
          </>
        }
      />
      {!readOnly && <Drawer title={title} closeLabel={words.close} open={open && isSheet} onOpenChange={setOpen} initialFocus={day}>{calendar}</Drawer>}
    </>
  );
}
