'use client';

import { Field as BaseField } from '@base-ui/react/field';
import { useEffect, useId, useImperativeHandle, useRef, type ClipboardEvent, type ComponentPropsWithoutRef, type Ref } from 'react';
import { useDateParts } from './useDateParts';
import { dateFieldWordsOf, type DateFieldWords } from './words';
import { useChoiceValue } from '../Checkbox/useChoice';
import { orderOf, toDate, type Part } from '../DatePicker/date';
import { focusControl, invalidProps, RequiredMark, SupportText, type FieldProps } from '../TextField/Field';
import type { TextFieldSize } from '../TextField/TextField';
import fieldStyles from '../TextField/Field.module.css';
import textStyles from '../TextField/TextField.module.css';
import styles from './DateField.module.css';

export type DateFieldSize = TextFieldSize;
export type { DateFieldWords };

export interface DateFieldProps
  extends FieldProps,
    Omit<ComponentPropsWithoutRef<'div'>, keyof FieldProps | 'defaultValue' | 'children' | 'onBlur'> {
  /** `YYYY-MM-DD`, or `''` for none. The form sends the same. */
  value?: string;
  defaultValue?: string;
  /** The three boxes are a day that can be entered, or no longer are: then it is `''`. */
  onValueChange?: (value: string) => void;
  name?: string;
  form?: string;
  /** The first and the last day that can be entered, as `YYYY-MM-DD`. */
  min?: string;
  max?: string;
  /** The order of the boxes and the language of the errors. */
  locale?: string;
  /** `bday` only when it asks for the birthday of the user: the browser then fills in the three boxes. */
  autoComplete?: 'bday' | 'off';
  /** Shown but fixed. */
  readOnly?: boolean;
  /** Height: sm 32px, md 40px, lg 48px, the same as TextField. */
  size?: DateFieldSize;
  /** The user has left all three boxes. */
  onBlur?: () => void;
  /** Own words in place of the Japanese or English ones. */
  words?: Partial<DateFieldWords>;
  /** The box to correct, or else the first one, so that a form can move the focus to it. */
  ref?: Ref<HTMLInputElement>;
}

/** What takes the most room in a box: this keeps it whole when only the text is enlarged. */
const WIDEST: Record<Part, string> = { year: '0000', month: '00', day: '00' };

/** A day that the user knows by heart, typed in three boxes, as one value. Every prop that is not listed goes to the root. */
export function DateField({
  label, hideLabel = false, description, error, required = false, disabled = false, fullWidth = true, className,
  readOnly = false, size = 'md', value, defaultValue = '', onValueChange, name, form, min, max, locale = 'ja-JP', autoComplete = 'off',
  words: ownWords, onBlur, ref, ...rest
}: DateFieldProps) {
  const words = dateFieldWordsOf(locale, ownWords), order = orderOf(locale);
  // One letter fits into the box, after the number. A word goes above it.
  const isInside = order.every((part) => [...words[part]].length === 1);
  const id = useId(), labelId = `${id}label`, helpId = `${id}help`;
  const root = useRef<HTMLDivElement>(null);
  const year = useRef<HTMLInputElement>(null), month = useRef<HTMLInputElement>(null), day = useRef<HTMLInputElement>(null);
  const inputs = { year, month, day };
  const slot = useRef<HTMLSpanElement>(null); // around the hidden input, which knows the form
  const { current: own, setOwn } = useChoiceValue(slot, value, defaultValue);
  const current = toDate(own) ? own : ''; // never sends what is no day
  const date = useDateParts({ input: year, value: current, onChange: (next) => { setOwn(next); onValueChange?.(next); }, locale, words, min, max });

  const message = date.shown?.message ?? error;
  const isWrong = (part: Part) => (date.shown ? date.shown.at.includes(part) : Boolean(error));
  const toCorrect = date.problem?.at[0];
  useImperativeHandle(ref, () => inputs[toCorrect ?? order[0]!].current!);
  // Also for a form that lets the browser check: it then goes to this box.
  useEffect(() => { for (const part of order) inputs[part].current!.setCustomValidity(part === toCorrect ? date.problem!.message : ''); });

  const leave = () => { if (!readOnly) date.leave(); }; // nobody can correct it there
  /** The three are one field. The focus only arrives elsewhere after the event. */
  const settle = () => setTimeout(() => {
    if (!root.current || root.current.contains(document.activeElement)) return;
    leave();
    onBlur?.();
  });
  const onPaste = (event: ClipboardEvent) => {
    if (!readOnly && date.paste(event.clipboardData.getData('text'))) event.preventDefault();
  };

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
        <span id={labelId} className={hideLabel ? fieldStyles.visuallyHidden : `${fieldStyles.label} ${styles.label}`} onClick={() => inputs[order[0]!].current?.focus()}>
          {label}
          {required && <RequiredMark />}
        </span>
        <div className={styles.fields}>
          {order.map((part) => (
            <div key={part} className={styles.part} data-part={part} data-widest={WIDEST[part] + (isInside ? words[part] : '')}>
              {!isInside && <label id={id + part} htmlFor={`${id}${part}-input`} className={styles.name}>{words[part]}</label>}
              <div className={`${fieldStyles.box} ${textStyles.box} ${styles.box}`} data-size={size} data-shape="rounded" onMouseDown={(event) => focusControl(event, inputs[part])}>
                <input
                  ref={inputs[part]}
                  id={`${id}${part}-input`}
                  className={`${fieldStyles.control} ${textStyles.control}`}
                  inputMode="numeric"
                  autoComplete={autoComplete === 'bday' ? `bday-${part}` : 'off'}
                  aria-labelledby={`${labelId} ${id}${part}`}
                  aria-describedby={message || description ? helpId : undefined}
                  {...invalidProps(isWrong(part))}
                  {...{ required, disabled, readOnly, form, onPaste }}
                  value={date.parts[part]}
                  onChange={(event) => date.change({ [part]: event.target.value })}
                  onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { date.tidy(part); leave(); } }} // before the form is sent
                  onBlur={() => { date.tidy(part); settle(); }}
                />
                {isInside && <span id={id + part} className={`${textStyles.slot} ${textStyles.after}`}>{words[part]}</span>}
              </div>
            </div>
          ))}
        </div>
        {(message || description) && <div id={helpId}><SupportText description={description} error={message} /></div>}
      </BaseField.Root>
      <span ref={slot} hidden><input type="hidden" {...{ name, form, disabled }} value={current} /></span>
    </>
  );
}
