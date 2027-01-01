'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { useId, useRef, useState, type ComponentPropsWithoutRef, type Ref } from 'react';
import { PickerActions, PickerFooter, PickerSummary } from './PickerFooter';
import { canChoose, cleanRange, countOf, EMPTY, isSameRange, pressDay, type DateRange, type DateRangeCount, type RangeLimits } from './range';
import { useRangeText } from './useRangeText';
import { rangeWordsOf, type DateRangePickerWords } from './words';
import { Button } from '../Button/Button';
import { useChoiceValue } from '../Checkbox/useChoice';
import { Calendar, type CalendarOptions } from '../DatePicker/Calendar';
import { fieldPattern, fieldText, fullText, rangeText, toDate } from '../DatePicker/date';
import { PickerPopover, PickerSheet, usePickerSurface } from '../DatePicker/PickerSurface';
import { focusControl, invalidProps, RequiredMark, SupportText, type FieldProps } from '../TextField/Field';
import type { TextFieldSize } from '../TextField/TextField';
import fieldStyles from '../TextField/Field.module.css';
import textStyles from '../TextField/TextField.module.css';
import styles from './DateRangePicker.module.css';

export type DateRangePickerSize = TextFieldSize;
export type { DateRange, DateRangeCount, DateRangePickerWords };
export interface DateRangePreset { label: string; value: DateRange }

export interface DateRangePickerProps
  extends FieldProps,
    RangeLimits,
    Partial<Omit<CalendarOptions, 'renderDay'>>,
    Omit<ComponentPropsWithoutRef<'div'>, keyof FieldProps | 'defaultValue' | 'children' | 'onBlur'> {
  /** The first and the last day, `{ start: '2027-01-29', end: '2027-02-02' }`. Both `''` for none: never only one of them. */
  value?: DateRange;
  defaultValue?: DateRange;
  /** The user confirmed a range in the calendar, or left the field with another one in it. Both `''` when it holds no possible one. */
  onValueChange?: (value: DateRange) => void;
  /** The names of the two days in the form. */
  startName?: string;
  endName?: string;
  form?: string;
  /** Ranges to choose with one press, such as the past 7 days. */
  presets?: DateRangePreset[];
  /** The length next to the chosen days, e.g. `({ nights }) => `${nights}泊``. Left out, there is none. */
  countLabel?: (count: DateRangeCount) => string;
  /** Shown but fixed. */
  readOnly?: boolean;
  /** Height: sm 32px, md 40px, lg 48px, the same as TextField. */
  size?: DateRangePickerSize;
  /** The user has left the field and its calendar. */
  onBlur?: () => void;
  /** Own words in place of the Japanese or English ones. */
  words?: Partial<DateRangePickerWords>;
  /** The first input, so that a form can move the focus to it. */
  ref?: Ref<HTMLInputElement>;
}

/** Two days and those between them, typed or chosen in a calendar. Every prop that is not listed goes to the root. */
export function DateRangePicker({
  label, hideLabel = false, description, error, required = false, disabled = false, fullWidth = true, className,
  readOnly = false, size = 'md', value, defaultValue = EMPTY, onValueChange, startName, endName, form,
  min, max, isDateUnavailable, allowUnavailableInside = false, presets = [], countLabel,
  locale = 'ja-JP', firstDayOfWeek = 0, today, words: ownWords, onBlur, ref, ...rest
}: DateRangePickerProps) {
  const words = rangeWordsOf(locale, ownWords);
  const labelId = useId(), helpId = useId();
  const slot = useRef<HTMLSpanElement>(null); // around the hidden inputs, which know the form
  const box = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLInputElement>(null), end = useRef<HTMLInputElement>(null);
  const { current: own, setOwn } = useChoiceValue(slot, value, defaultValue);
  const current = cleanRange(own); // never sends what is no range
  const change = (next: DateRange) => { setOwn(next); onValueChange?.(next); };
  const limits = { min, max, isDateUnavailable, allowUnavailableInside };
  const field = useRangeText({ inputs: { start, end }, value: current, onChange: change, locale, words, canCorrect: !disabled && !readOnly, ...limits });

  /** What is chosen in the open calendar, and not yet the value. */
  const [pending, setPending] = useState(EMPTY);
  const [presses, setPresses] = useState(0); // of the presets: each one moves the calendar to its last day
  const surface = usePickerSurface({
    isInput: (element) => element === start.current || element === end.current,
    canOpen: !disabled && !readOnly,
    onOpen: () => { setPending(field.chosen()); setPresses(0); },
    onLeave: () => { field.commit(); field.leave(); onBlur?.(); },
  });

  const [first, last] = [toDate(pending.start), toDate(pending.end)];
  const actions = {
    words,
    canClear: !!first,
    // The limits can change while it is open. Nothing is a choice too, when there was something.
    canConfirm: first ? !!last && (isSameRange(pending, current) || canChoose(pending, limits)) : field.texts.start + field.texts.end !== '',
    onClear: () => setPending(EMPTY),
    onConfirm: () => {
      field.drop();
      if (!isSameRange(pending, current)) change(pending);
      surface.setOpen(false);
    },
  };
  const count = first && last && countLabel?.(countOf(first, last));
  const summary = first && (
    <span>
      <span className={styles.summary}>{rangeText(first, last, locale, words.to)}</span>
      {count && <><wbr /><span className={styles.summary}>{words.count(count)}</span></>}
      {!last && <span className={styles.visuallyHidden}>{words.chooseEnd}</span>}
    </span>
  );
  const title = words.title(label);
  const calendar = (
    <div className={styles.panel}>
      {presets.length > 0 && (
        <div className={styles.presets}>
          {presets.map((preset) => (
            <Button key={preset.label} size="sm" disabled={!canChoose(preset.value, limits)} onClick={() => { setPending(preset.value); setPresses(presses + 1); }}>
              {preset.label}
            </Button>
          ))}
        </div>
      )}
      <Calendar
        key={presses}
        {...{ words, min, max, isDateUnavailable, locale, firstDayOfWeek, today }}
        size={surface.isSheet ? 'lg' : 'md'}
        value={presses ? pending.end : pending.start}
        current={surface.day}
        range={{ start: first, end: last, stopsAtUnavailable: !allowUnavailableInside, words }}
        onChoose={(day) => setPending(pressDay(pending, day))}
      />
      {surface.isSheet && <PickerSummary>{summary}</PickerSummary>}
    </div>
  );

  const message = field.error?.message ?? error;
  const [from, to] = [toDate(current.start), toDate(current.end)];
  const pattern = fieldPattern(locale, words);
  const input = (side: 'start' | 'end') => (
    <span className={styles.date} data-widest={field.texts[side] ? fieldText(toDate('2000-10-20')!, locale) : pattern}>
      <input
        ref={(element) => {
          (side === 'start' ? start : end).current = element;
          if (side === 'end' || !ref) return;
          if (typeof ref === 'function') return ref(element);
          ref.current = element;
        }}
        className={fieldStyles.control}
        autoComplete="off"
        aria-label={(side === 'start' ? words.startOf : words.endOf)(label)}
        aria-describedby={message || description ? helpId : undefined}
        {...invalidProps(field.error ? field.error.at === side : error)}
        {...{ required, disabled, readOnly, form }}
        placeholder={pattern}
        value={field.texts[side]}
        onChange={(event) => field.type(side, event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { field.commit(); field.leave(); } }} // before the form is sent
        onBlur={(event) => surface.leave(event.relatedTarget)}
      />
    </span>
  );
  return (
    <>
      <BaseField.Root
        {...rest}
        role="group"
        aria-labelledby={labelId}
        disabled={disabled}
        invalid={Boolean(message)}
        className={className ? `${fieldStyles.root} ${className}` : fieldStyles.root}
        data-full-width={fullWidth || undefined}
      >
        <span id={labelId} className={hideLabel ? fieldStyles.visuallyHidden : `${fieldStyles.label} ${styles.label}`} onClick={() => start.current?.focus()}>
          {label}
          {required && <RequiredMark />}
        </span>
        <div
          ref={box}
          className={`${fieldStyles.box} ${textStyles.box} ${styles.box}`}
          data-size={size}
          data-shape="rounded"
          onMouseDown={(event) => { if (box.current!.contains(event.target as Element)) focusControl(event, start); }} // not from the calendar
        >
          <div className={styles.dates}>
            {input('start')}
            <span aria-hidden="true">{words.to.trim()}</span>
            {input('end')}
          </div>
          {!readOnly && (
            <div className={`${textStyles.slot} ${textStyles.after}`}>
              <PickerPopover
                {...{ surface, size, disabled, title }}
                label={from && to ? words.change(words.fromTo(fullText(from, locale), fullText(to, locale))) : words.open}
                closeLabel={words.close}
                anchor={() => box.current}
                footer={<PickerFooter {...actions} summary={summary} />}
              >
                {calendar}
              </PickerPopover>
            </div>
          )}
        </div>
        {(message || description) && <div id={helpId}><SupportText description={description} error={message} /></div>}
      </BaseField.Root>
      <span ref={slot} hidden>
        <input type="hidden" name={startName} {...{ form, disabled }} value={current.start} />
        <input type="hidden" name={endName} {...{ form, disabled }} value={current.end} />
      </span>
      {!readOnly && <PickerSheet {...{ surface, title }} closeLabel={words.close} actions={<PickerActions {...actions} />}>{calendar}</PickerSheet>}
    </>
  );
}
